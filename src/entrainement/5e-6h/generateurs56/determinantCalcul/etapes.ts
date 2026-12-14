import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { calcul, ligne, piege, resultat, utilise } from "../../../export/corrigeTableau";
import type { EtapeS, Mat } from "../communSystemes";
import { champN, det, detL, l, matriceL, produit, sarrus, saisieExistence, saisieNombres, signe, t } from "../communSystemes";
import type { ExerciceDC } from "./index";

type E = ExerciceDC;

/** « 3\cdot(-2)\cdot 4 » */
export const produitL = (f: number[]) => f.map((x, i) => (i === 0 ? `${x}` : signe(x))).join("\\cdot ");
/** Somme de produits « 3\cdot 2+\left(-1\right)\cdot 4 » (premier facteur négatif entre parenthèses après « + »). */
export const sommeProduitsL = (t: number[][]) => t.map((f, i) => (i === 0 ? produitL(f) : `+${f[0] < 0 ? `\\left(${f[0]}\\right)` : f[0]}\\cdot ${f.slice(1).map(signe).join("\\cdot ")}`)).join("");
const sommeL = (v: number[]) => v.map((x, i) => (i === 0 ? `${x}` : x < 0 ? `+\\left(${x}\\right)` : `+${x}`)).join("");
/** Matrice de Sarrus : les deux premières colonnes recopiées à droite. */
export const sarrusL = (A: Mat) => `\\left|\\begin{array}{rrr}${A.map((r) => r.join("&")).join("\\\\")}\\end{array}\\right|\\begin{array}{rr}${A.map((r) => `${r[0]}&${r[1]}`).join("\\\\")}\\end{array}`;

export function donnees(e: E): Frag[] {
  if (e.famille === "sens") return [t("On donne les matrices "), l(`A=${matriceL(e.A)}`), t(" et "), l(`B=${matriceL(e.B)}`), t(".")];
  return [t("On donne la matrice "), l(`A=${matriceL(e.A)}`), t(".")];
}
export function consignePapier(e: E): Frag[] {
  if (e.famille === "sens") return [t("Calcule le déterminant de A et celui de B, si cela a un sens.")];
  if (e.famille === "sarrus") return [t("Calcule le déterminant de A par la règle de Sarrus.")];
  return [t("Calcule le déterminant de A.")];
}

function etapeOrdre2(A: Mat, nom: string, id: string): EtapeS {
  const [[a, b], [c, d]] = A;
  const v = det(A);
  return {
    id,
    libelle: `|${nom}|`,
    consigne: [t("Calcule "), l(`|${nom}|`), t(".")],
    ...saisieNombres([
      champN(`|${nom}|=`, v, "ex : 1037", `déterminant de ${nom}`, [
        [a * d + c * b, "On soustrait le produit de la diagonale montante : ad − cb."],
        [a * b - c * d, "On multiplie les termes des diagonales (en croix), pas ceux d'une même ligne."],
      ]),
    ]),
    aide1: { texte: [t("Déterminant d'ordre 2 : produit de la diagonale descendante moins produit de la diagonale montante.")], latex: "\\begin{vmatrix}a&b\\\\c&d\\end{vmatrix}=ad-cb" },
    aide2: { texte: [t("Ici : "), l(`${detL(A)}=${produitL([a, d])}-${c < 0 || b < 0 ? `\\left(${produitL([c, b])}\\right)` : produitL([c, b])}`), t(" ; calcule.")] },
    reponse: [l(`|${nom}|=${v}`)],
    recap: [l(`|${nom}|=${v}`)],
    corrige: [
      utilise(undefined, [l("\\begin{vmatrix}a&b\\\\c&d\\end{vmatrix}=ad-cb")]),
      calcul(undefined, [ligne(`|${nom}|=${produitL([a, d])}-${c < 0 || b < 0 ? `\\left(${produitL([c, b])}\\right)` : produitL([c, b])}`), ligne(`=${a * d}-${signe(c * b)}`), ligne(`=${v}`)]),
      resultat(undefined, [l(`|${nom}|=${v}`)]),
      piege(undefined, [t("C'est une différence : le produit de la diagonale montante est soustrait.")]),
    ],
  };
}

export function etapesDC(e: E): EtapeS[] {
  if (e.famille === "ordre2") return [etapeOrdre2(e.A, "A", "det")];
  if (e.famille === "sens") {
    return (["A", "B"] as const).map((nom) => {
      const M = nom === "A" ? e.A : e.B;
      const carree = M.length === M[0].length;
      const v = carree ? det(M) : null;
      const s: EtapeS = {
        id: nom,
        libelle: `|${nom}|`,
        consigne: [t("Calcule "), l(`|${nom}|`), t(", si cela a un sens.")],
        ...saisieExistence(
          { label: `déterminant de ${nom}`, labelLatex: `|${nom}|=`, placeholder: "ex : 1037", attendu: v },
          "Cette matrice est carrée : son déterminant existe.",
          `${nom} n'a pas autant de lignes que de colonnes : un déterminant n'est défini que pour une matrice carrée.`,
        ),
        aide1: { texte: [t("Un déterminant n'existe que pour une matrice carrée (autant de lignes que de colonnes).")] },
        aide2: { texte: [t(`${nom} a ${M.length} lignes et ${M[0].length} colonnes.`), ...(carree ? [t(" Pour l'ordre 2 : ad − cb ; pour l'ordre 3 : règle de Sarrus.")] : [])] },
        reponse: carree ? [l(`|${nom}|=${v}`)] : [t(`|${nom}| n'existe pas (${nom} est de genre ${M.length} × ${M[0].length}).`)],
        recap: carree ? [l(`|${nom}|=${v}`)] : [t(`|${nom}| n'existe pas`)],
        corrige: carree
          ? [
              utilise(undefined, [t(`${nom} est carrée d'ordre ${M.length} : son déterminant existe.`)]),
              calcul(undefined, M.length === 2 ? [ligne(`|${nom}|=${produitL([M[0][0], M[1][1]])}-${produitL([M[1][0], M[0][1]])}=${v}`)] : lignesSarrus(M, nom)),
              resultat(undefined, [l(`|${nom}|=${v}`)]),
            ]
          : [utilise(undefined, [t("Un déterminant n'est défini que pour une matrice carrée.")]), resultat(undefined, [t(`${nom} est de genre ${M.length} × ${M[0].length} : |${nom}| n'a pas de sens.`)])],
      };
      return s;
    });
  }
  const A = e.A;
  const s = sarrus(A);
  const D = s.desc.map(produit);
  const M = s.mont.map(produit);
  const sD = D.reduce((a, b) => a + b, 0);
  const sM = M.reduce((a, b) => a + b, 0);
  const v = sD - sM;
  const e1: EtapeS = {
    id: "desc",
    libelle: "Produits descendants",
    consigne: [t("Règle de Sarrus : calcule la somme des trois produits « descendants ».")],
    ...saisieNombres([champN("\\text{somme descendante}=", sD, "ex : 1037", "somme des produits descendants", [[D[0], "Il y a trois diagonales descendantes : recopie les deux premières colonnes à droite de la matrice."]])]),
    aide1: { texte: [t("Recopie les deux premières colonnes à droite du déterminant ; les trois diagonales qui descendent vers la droite donnent trois produits.")], latex: sarrusL(A) },
    aide2: { texte: [t("Les trois produits : "), l(s.desc.map(produitL).join("\\;;\\;")), t(" ; additionne-les.")] },
    reponse: [l(`${sommeProduitsL(s.desc)}=${sD}`)],
    recap: [t("Somme descendante : "), l(`${sD}`)],
    corrige: [utilise(undefined, [t("Règle de Sarrus : on recopie les deux premières colonnes à droite.")]), calcul(undefined, [ligne(sommeProduitsL(s.desc), "produits descendants"), ligne(`=${sommeL(D)}`), ligne(`=${sD}`)])],
  };
  const e2: EtapeS = {
    id: "mont",
    libelle: "Produits montants",
    consigne: [t("Calcule la somme des trois produits « montants ».")],
    ...saisieNombres([champN("\\text{somme montante}=", sM, "ex : 1037", "somme des produits montants", [[M[0], "Il y a trois diagonales montantes : pense aux deux colonnes recopiées."]])]),
    aide1: { texte: [t("Les diagonales « montantes » partent d'un terme de la dernière ligne et remontent vers la droite.")], latex: sarrusL(A) },
    aide2: { texte: [t("Les trois produits : "), l(s.mont.map(produitL).join("\\;;\\;")), t(" ; additionne-les.")] },
    reponse: [l(`${sommeProduitsL(s.mont)}=${sM}`)],
    recap: [t("Somme montante : "), l(`${sM}`)],
    corrige: [calcul(undefined, [ligne(sommeProduitsL(s.mont), "produits montants"), ligne(`=${sommeL(M)}`), ligne(`=${sM}`)])],
  };
  const e3: EtapeS = {
    id: "det",
    libelle: "|A|",
    consigne: [t("Déduis-en "), l("|A|"), t(".")],
    ...saisieNombres([champN("|A|=", v, "ex : 1037", "déterminant de A", [[sD + sM, "Les produits montants sont soustraits : |A| = somme descendante − somme montante."]])]),
    aide1: { texte: [t("Règle de Sarrus : on soustrait la somme des produits montants de la somme des produits descendants.")] },
    aide2: { texte: [l(`|A|=${sD}-${signe(sM)}`), t(" ; calcule.")] },
    reponse: [l(`|A|=${sD}-${signe(sM)}=${v}`)],
    recap: [l(`|A|=${v}`)],
    corrige: [calcul(undefined, [ligne(`|A|=${sD}-${signe(sM)}`, "descendants − montants"), ligne(`=${v}`)]), resultat(undefined, [l(`|A|=${v}`)]), piege(undefined, [t("La somme des produits montants est soustraite, pas ajoutée.")])],
  };
  return [e1, e2, e3];
}

function lignesSarrus(A: Mat, nom: string) {
  const s = sarrus(A);
  const sD = s.desc.map(produit).reduce((a, b) => a + b, 0);
  const sM = s.mont.map(produit).reduce((a, b) => a + b, 0);
  // Produits descendants, puis montants, chacun sur sa ligne : « |A| = (descendants) − (montants) » d'un seul tenant sortait de
  // la page.
  // Produits sur toute la largeur, leur somme sur la ligne suivante ; justifications courtes (la colonne de droite prenait la
  // place des produits).
  return [ligne(sommeProduitsL(s.desc), "descendants"), ligne(`=${sD}`), ligne(sommeProduitsL(s.mont), "montants"), ligne(`=${sM}`), ligne(`|${nom}|=${sD}-${signe(sM)}`, "Sarrus"), ligne(`=${sD - sM}`)];
}

export function reponseBreve(e: E): Frag[] {
  const et = etapesDC(e);
  if (e.famille === "sens") return [...et[0].reponse, t(" ; "), ...et[1].reponse];
  return et[et.length - 1].reponse;
}
