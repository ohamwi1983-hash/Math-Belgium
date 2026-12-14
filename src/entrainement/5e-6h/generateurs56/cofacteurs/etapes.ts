import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { calcul, ligne, piege, resultat, utilise } from "../../../export/corrigeTableau";
import type { EtapeS, Mat } from "../communSystemes";
import { aij, champN, cofacteur, det, detL, l, matriceL, mineur, opt, saisieChoix, saisieNombres, signe, signeCofacteur, sousMatrice, t } from "../communSystemes";
import type { ExerciceCF, Rangee } from "./index";
import { idRangee, termesRangee, toutesRangees } from "./index";

type E = ExerciceCF;
const nomRangee = (r: Rangee) => `${r.ligne ? "ligne" : "colonne"} ${r.k + 1}`;
const C = (i: number, j: number) => `C_{${i + 1}${j + 1}}`;
const Mn = (i: number, j: number) => `M_{${i + 1}${j + 1}}`;
/** Matrice où la ligne i et la colonne j sont « rayées » (\cancel indisponible : gris). */
const rayeeL = (A: Mat, i: number, j: number) => `\\begin{vmatrix}${A.map((r, a) => r.map((x, b) => (a === i || b === j ? `\\color{gray}{${x}}` : `${x}`)).join("&")).join("\\\\")}\\end{vmatrix}`;
/** « 3\cdot 7 - 0\cdot (…) » */
const developpementL = (A: Mat, r: Rangee) =>
  termesRangee(A, r)
    .map(([i, j], m) => {
      const terme = `${signe(A[i][j])}\\cdot ${signe(cofacteur(A, i, j))}`;
      return m === 0 ? terme : `+${terme}`;
    })
    .join("");

export function donnees(e: E): Frag[] {
  return [t("On donne la matrice "), l(`A=${matriceL(e.A)}`), t(".")];
}
export function consignePapier(e: E): Frag[] {
  if (e.famille === "cofacteur") return [t("Calcule le mineur et le cofacteur du terme "), l(aij(e.i, e.j)), t(".")];
  return [t("Calcule "), l("|A|"), t(" en développant selon la rangée la plus pratique.")];
}

function etapeMineur(e: E, i: number, j: number): EtapeS {
  const m = mineur(e.A, i, j);
  const S = sousMatrice(e.A, i, j);
  return {
    id: "mineur",
    libelle: `Mineur de ${aij(i, j)}`,
    consigne: [t("Calcule le mineur "), l(Mn(i, j)), t(" du terme "), l(`${aij(i, j)}=${e.A[i][j]}`), t(".")],
    ...saisieNombres([champN(`${Mn(i, j)}=`, m, "ex : 1037", "mineur", [[mineur(e.A, j, i), `Tu as supprimé la ligne ${j + 1} et la colonne ${i + 1} : pour ${aij(i, j).replace(/[_{}]/g, "")}, on supprime la ligne ${i + 1} et la colonne ${j + 1}.`]])]),
    aide1: { texte: [t("Le mineur d'un terme est le déterminant de la matrice obtenue en supprimant la ligne et la colonne de ce terme.")] },
    aide2: { texte: [t(`Supprime la ligne ${i + 1} et la colonne ${j + 1} (en gris) ; il reste un déterminant d'ordre 2 :`)], latex: rayeeL(e.A, i, j) },
    reponse: [l(`${Mn(i, j)}=${detL(S)}=${m}`)],
    recap: [l(`${Mn(i, j)}=${m}`)],
    corrige: [
      utilise(undefined, [t(`Mineur de ${aij(i, j).replace(/[_{}]/g, "")} : on supprime la ligne ${i + 1} et la colonne ${j + 1}.`)]),
      calcul(undefined, [ligne(`${Mn(i, j)}=${detL(S)}`), ligne(`=${signe(S[0][0])}\\cdot ${signe(S[1][1])}-${signe(S[1][0])}\\cdot ${signe(S[0][1])}`), ligne(`=${m}`)]),
      resultat(undefined, [l(`${Mn(i, j)}=${m}`)]),
    ],
  };
}

export function etapesCF(e: E): EtapeS[] {
  if (e.famille === "cofacteur") {
    const { i, j } = e;
    const m = mineur(e.A, i, j);
    const c = cofacteur(e.A, i, j);
    const s2: EtapeS = {
      id: "cofacteur",
      libelle: `Cofacteur de ${aij(i, j)}`,
      consigne: [t("Déduis-en le cofacteur "), l(C(i, j)), t(" de ce terme.")],
      ...saisieNombres([champN(`${C(i, j)}=`, c, "ex : 1037", "cofacteur", m !== c ? [[m, `Le cofacteur est le mineur multiplié par (−1)^(i+j) : ici ${i + 1} + ${j + 1} = ${i + j + 2} est impair.`]] : [])]),
      aide1: { texte: [t("Cofacteur = "), l("(-1)^{i+j}"), t(" × mineur : même nombre si i + j est pair, opposé si i + j est impair.")] },
      aide2: { texte: [l(`${C(i, j)}=(-1)^{${i + 1}+${j + 1}}\\cdot ${signe(m)}`), t(" ; calcule.")] },
      reponse: [l(`${C(i, j)}=(-1)^{${i + j + 2}}\\cdot ${signe(m)}=${c}`)],
      recap: [l(`${C(i, j)}=${c}`)],
      corrige: [
        utilise(undefined, [t("Cofacteur = "), l("(-1)^{i+j}"), t(" × mineur.")]),
        calcul(undefined, [ligne(`${C(i, j)}=(-1)^{${i + 1}+${j + 1}}\\cdot ${signe(m)}`), ligne(`=${c}`)]),
        resultat(undefined, [l(`${C(i, j)}=${c}`)]),
        piege(undefined, [t(`Ne pas oublier le signe : ${i + j + 2} est ${(i + j) % 2 === 0 ? "pair" : "impair"}.`)]),
      ],
    };
    return [etapeMineur(e, i, j), s2];
  }
  const n = e.A.length;
  const r = e.rangee;
  const rangees = toutesRangees(n);
  const s1: EtapeS = {
    id: "rangee",
    libelle: "Rangée choisie",
    consigne: [t("Selon quelle rangée est-il le plus rapide de développer "), l("|A|"), t(" ?")],
    ...saisieChoix(
      rangees.map((x) => opt(idRangee(x), t(`${x.ligne ? "Ligne" : "Colonne"} ${x.k + 1}`))),
      idRangee(r),
      `La ${nomRangee(r)} a le plus de zéros : un terme nul ne donne aucun calcul.`,
      Object.fromEntries(rangees.filter((x) => idRangee(x) !== idRangee(r)).map((x) => [idRangee(x), "Cette rangée a moins de zéros : chaque terme non nul demande un cofacteur à calculer."])),
    ),
    aide1: { texte: [t("On peut développer selon n'importe quelle ligne ou colonne ; un terme nul n'apporte rien au calcul.")] },
    aide2: { texte: [t("Compte les zéros de chaque ligne et de chaque colonne.")] },
    reponse: [t(`La ${nomRangee(r)}.`)],
    recap: [t(`Développement selon la ${nomRangee(r)}`)],
    corrige: [utilise(undefined, [t("On développe selon la rangée qui a le plus de zéros.")]), resultat(undefined, [t(`La ${nomRangee(r)}.`)])],
  };
  const nonNuls = termesRangee(e.A, r).filter(([i, j]) => e.A[i][j] !== 0);
  const s2: EtapeS = {
    id: "cofacteurs",
    libelle: "Cofacteurs utiles",
    consigne: [t(`Calcule le cofacteur du seul terme non nul de la ${nomRangee(r)}.`)],
    ...saisieNombres(
      nonNuls.map(([i, j]) => champN(`${C(i, j)}=`, cofacteur(e.A, i, j), "ex : 1037", `cofacteur C${i + 1}${j + 1}`, signeCofacteur(i, j) < 0 && mineur(e.A, i, j) !== 0 ? [[mineur(e.A, i, j), `Le cofacteur de ${aij(i, j).replace(/[_{}]/g, "")} porte le signe (−1)^(${i + 1}+${j + 1}) = −1.`]] : [])),
      { enLigne: nonNuls.length > 1 },
    ),
    aide1: { texte: [t("Cofacteur de "), l("a_{ij}"), t(" : "), l("(-1)^{i+j}"), t(" × le déterminant qui reste quand on supprime la ligne i et la colonne j. Damier des signes :")], latex: n === 3 ? "\\begin{pmatrix}+&-&+\\\\-&+&-\\\\+&-&+\\end{pmatrix}" : "\\begin{pmatrix}+&-&+&-\\\\-&+&-&+\\\\+&-&+&-\\\\-&+&-&+\\end{pmatrix}" },
    aide2: { texte: [t(`Pour ${aij(nonNuls[0][0], nonNuls[0][1]).replace(/[_{}]/g, "")}, supprime la ligne ${nonNuls[0][0] + 1} et la colonne ${nonNuls[0][1] + 1} (en gris)${n === 4 ? " : il reste un déterminant d'ordre 3, à calculer par la règle de Sarrus" : ""}.`)], latex: rayeeL(e.A, nonNuls[0][0], nonNuls[0][1]) },
    reponse: [l(nonNuls.map(([i, j]) => `${C(i, j)}=${cofacteur(e.A, i, j)}`).join("\\;;\\;"))],
    recap: [l(nonNuls.map(([i, j]) => `${C(i, j)}=${cofacteur(e.A, i, j)}`).join("\\;;\\;"))],
    corrige: [
      utilise(undefined, [t("Cofacteur = "), l("(-1)^{i+j}"), t(" × mineur.")]),
      calcul(
        undefined,
        nonNuls.map(([i, j]) => ligne(`${C(i, j)}=(-1)^{${i + 1}+${j + 1}}${detL(sousMatrice(e.A, i, j))}=${signeCofacteur(i, j) < 0 ? "-" : ""}${signe(mineur(e.A, i, j))}=${cofacteur(e.A, i, j)}`)),
      ),
    ],
  };
  const d = det(e.A);
  const s3: EtapeS = {
    id: "det",
    libelle: "|A|",
    consigne: [t("Déduis-en "), l("|A|"), t(".")],
    ...saisieNombres([
      champN("|A|=", d, "ex : 1037", "déterminant de A", [
        [nonNuls.reduce((s, [i, j]) => s + e.A[i][j] * mineur(e.A, i, j), 0), "Chaque terme est multiplié par son cofacteur (avec le signe (−1)^(i+j)), pas par son mineur."],
      ]),
    ]),
    aide1: { texte: [t("|A| est la somme des produits de chaque terme de la rangée par son cofacteur.")] },
    aide2: { texte: [l(`|A|=${developpementL(e.A, r)}`), t(" ; calcule.")] },
    reponse: [l(`|A|=${d}`)],
    recap: [l(`|A|=${d}`)],
    corrige: [
      utilise(undefined, [t(`Développement selon la ${nomRangee(r)} : somme des termes × cofacteurs.`)]),
      calcul(undefined, [ligne(`|A|=${developpementL(e.A, r)}`), ligne(`=${d}`)]),
      resultat(undefined, [l(`|A|=${d}`)]),
      piege(undefined, [t(n === 4 ? "La règle de Sarrus ne vaut que pour l'ordre 3 : pour l'ordre 4, on passe par les cofacteurs." : "Multiplier chaque terme par son cofacteur, signe compris.")]),
    ],
  };
  return [s1, s2, s3];
}

export function reponseBreve(e: E): Frag[] {
  const et = etapesCF(e);
  if (e.famille === "cofacteur") return [...et[0].recap, t(" ; "), ...et[1].recap];
  return et[2].reponse;
}
