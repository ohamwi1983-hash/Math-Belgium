import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { calcul, ligne, piege, resultat, utilise } from "../../../export/corrigeTableau";
import type { EtapeS, Q } from "../communSystemes";
import { aij, champN, egalQ, equationL, l, matriceL, NOMS_COLONNES_3, q, qL, saisieMatrice, saisieNombres, systemeL, t, termeL, VARS3 } from "../communSystemes";
import type { ExerciceLM, TermePlace } from "./index";
import { valeurFormule } from "./index";

type E = ExerciceLM;
const dix = (v: number) => q(v, 10);
const dixL = (v: number) => qL(dix(v)).replace(/\\dfrac\{(\d+)\}\{(\d+)\}/, (_m, a, b) => `${Number(a) / Number(b)}`.replace(".", "{,}"));
const dixT = (v: number) => `${v / 10}`.replace(".", ",").replace("-", "−");
const matL = (e: E) => `A=${matriceL(e.M.map((r) => r.map(dixL)))}`;

export function formuleL(e: E): string {
  const f = e.formule;
  if (f.genre === "produit") return `a_{ij}=i\\cdot j${f.gamma === 0 ? "" : f.gamma > 0 ? `+${f.gamma}` : `${f.gamma}`}`;
  return `a_{ij}=${termeL(f.alpha, "i", true)}${termeL(f.beta, "j", false)}${f.gamma === 0 ? "" : termeL(f.gamma, "", false)}`;
}

/** « a_{12}=2\cdot 1-3\cdot 2+4=0 » : la formule avec i et j remplacés. */
export function substitutionL(e: E, i: number, j: number): string {
  const f = e.formule;
  const v = valeurFormule(f, i + 1, j + 1);
  const g = f.gamma === 0 ? "" : f.gamma > 0 ? `+${f.gamma}` : `${f.gamma}`;
  if (f.genre === "produit") return `${aij(i, j)}=${i + 1}\\cdot ${j + 1}${g}=${v}`;
  const fact = (c: number, x: number, premier: boolean) => `${c < 0 ? "-" : premier ? "" : "+"}${Math.abs(c) === 1 ? "" : `${Math.abs(c)}\\cdot `}${x}`;
  return `${aij(i, j)}=${fact(f.alpha, i + 1, true)}${fact(f.beta, j + 1, false)}${g}=${v}`;
}

/** Un membre d'équation écrit (termes dans l'ordre donné) ; coefficients tels qu'écrits. */
function membreL(e: E, i: number, places: TermePlace[]): string {
  let s = "";
  for (const pl of places) {
    const coef = pl.k < 3 ? (pl.gauche ? e.A[i][pl.k] : -e.A[i][pl.k]) : pl.gauche ? -e.b[i] : e.b[i];
    s += termeL(coef, pl.k < 3 ? VARS3[pl.k] : "", s === "");
  }
  return s === "" ? "0" : s;
}
export const equationEcriteL = (e: E, i: number) => `${membreL(e, i, e.ecriture[i].filter((x) => x.gauche))}=${membreL(e, i, e.ecriture[i].filter((x) => !x.gauche))}`;
export const systemeEcritL = (e: E) => `\\begin{cases}${[0, 1, 2].map((i) => equationEcriteL(e, i)).join("\\\\")}\\end{cases}`;
const matriceSysteme = (e: E) => e.A.map((r, i) => [...r, e.b[i]]);

export function donnees(e: E): Frag[] {
  if (e.famille === "genre") return [t("On donne la matrice "), l(matL(e)), t(".")];
  if (e.famille === "termeGeneral") return [t("La matrice "), l("A=(a_{ij})"), t(` est de genre ${e.M.length} × ${e.M[0].length} et son terme général est `), l(formuleL(e)), t(".")];
  return [t("On donne le système "), l(systemeEcritL(e)), t(" (inconnues x, y et z).")];
}
export function consignePapier(e: E): Frag[] {
  if (e.famille === "genre") return [t("Donne le genre de A, le terme "), l(aij(e.i, e.j)), t(" et la place du nombre "), l(dixL(e.M[e.pi][e.pj])), t(" dans A.")];
  if (e.famille === "termeGeneral") return [t("Écris la matrice A.")];
  return [t("Écris la matrice de ce système.")];
}

export function etapesLM(e: E): EtapeS[] {
  if (e.famille === "genre") {
    const p = e.M.length;
    const n = e.M[0].length;
    const v = e.M[e.pi][e.pj];
    const echange = "Tu as échangé : le genre donne d'abord le nombre de lignes, puis le nombre de colonnes.";
    const s1: EtapeS = {
      id: "genre",
      libelle: "Genre",
      consigne: [t("Quel est le genre "), l("p\\times n"), t(" de la matrice A ?")],
      ...saisieNombres([champN("p=", p, "ex : 7", "nombre p", p !== n ? [[n, echange]] : []), champN("n=", n, "ex : 7", "nombre n", p !== n ? [[p, echange]] : [])], { enLigne: true }),
      aide1: { texte: [t("Une matrice de genre "), l("p\\times n"), t(" a p lignes (horizontales) et n colonnes (verticales).")] },
      aide2: { texte: [t("Compte les lignes de A de haut en bas : c'est p. Compte ensuite les colonnes de gauche à droite : c'est n.")] },
      reponse: [t(`A est de genre ${p} × ${n}.`)],
      recap: [t(`Genre ${p} × ${n}`)],
      corrige: [utilise(undefined, [t("Genre p × n : p lignes, puis n colonnes.")]), resultat(undefined, [t(`A a ${p} lignes et ${n} colonnes : elle est de genre ${p} × ${n}${p === n ? ` (matrice carrée d'ordre ${p})` : ""}.`)]), piege(undefined, [t("Le nombre de lignes vient toujours en premier.")])],
    };
    const val = dix(e.M[e.i][e.j]);
    const s2: EtapeS = {
      id: "terme",
      libelle: `Terme ${aij(e.i, e.j)}`,
      consigne: [t("Quel est le terme "), l(aij(e.i, e.j)), t(" de A ?")],
      ...saisieNombres([champN(`${aij(e.i, e.j)}=`, val, "ex : 1,7", `terme a${e.i + 1}${e.j + 1}`, [[dix(e.M[e.j][e.i]), `Tu as lu le terme de la ligne ${e.j + 1} et de la colonne ${e.i + 1} : le premier indice donne la ligne, le second la colonne.`]])]),
      aide1: { texte: [t("Dans "), l("a_{ij}"), t(", le premier indice i est le numéro de la ligne, le second j celui de la colonne.")] },
      aide2: { texte: [t("Va à la ligne "), l(`${e.i + 1}`), t(", puis avance dans cette ligne jusqu'à la colonne "), l(`${e.j + 1}`), t(".")] },
      reponse: [l(`${aij(e.i, e.j)}=${dixL(e.M[e.i][e.j])}`)],
      recap: [l(`${aij(e.i, e.j)}=${dixL(e.M[e.i][e.j])}`)],
      corrige: [utilise(undefined, [l("a_{ij}"), t(" : terme de la ligne i et de la colonne j.")]), resultat(undefined, [t(`Ligne ${e.i + 1}, colonne ${e.j + 1} : `), l(`${aij(e.i, e.j)}=${dixL(e.M[e.i][e.j])}`), t(".")]), piege(undefined, [t("Ne pas lire "), l(aij(e.j, e.i)), t(" (ligne et colonne échangées).")])],
    };
    const inv = "Tu as échangé i et j : i est le numéro de la LIGNE du nombre, j celui de sa colonne.".replace("LIGNE", "ligne");
    const s3: EtapeS = {
      id: "place",
      libelle: "Place d'un terme",
      consigne: [t("Le nombre "), l(dixL(v)), t(" est le terme "), l("a_{ij}"), t(" de A. Donne i et j.")],
      ...saisieNombres([champN("i=", e.pi + 1, "ex : 7", "indice i", [[e.pj + 1, inv]]), champN("j=", e.pj + 1, "ex : 7", "indice j", [[e.pi + 1, inv]])], { enLigne: true }),
      aide1: { texte: [t("Cherche le nombre "), l(dixL(v)), t(" dans A ; i est le numéro de sa ligne, j celui de sa colonne.")] },
      aide2: { texte: [t("Les lignes se comptent de haut en bas, les colonnes de gauche à droite, en commençant à 1.")] },
      reponse: [l(`${dixL(v)}=${aij(e.pi, e.pj)}`), t(` : i = ${e.pi + 1}, j = ${e.pj + 1}.`)],
      recap: [l(`${dixL(v)}=${aij(e.pi, e.pj)}`)],
      corrige: [resultat(undefined, [t(`Le nombre ${dixT(v)} est à la ligne ${e.pi + 1} et à la colonne ${e.pj + 1} : `), l(`${dixL(v)}=${aij(e.pi, e.pj)}`), t(".")])],
    };
    return [s1, s2, s3];
  }
  if (e.famille === "termeGeneral") {
    const p = e.M.length;
    const n = e.M[0].length;
    const transposee = Array.from({ length: p }, (_, i) => Array.from({ length: n }, (_, j) => valeurFormule(e.formule, j + 1, i + 1)));
    const ex = substitutionL(e, 0, 0);
    const dernier = substitutionL(e, p - 1, n - 1);
    const s: EtapeS = {
      id: "grille",
      libelle: "Matrice A",
      consigne: [t(`Écris la matrice A (${p} lignes, ${n} colonnes) : complète chaque case.`)],
      ...saisieMatrice({
        label: "Matrice A",
        labelLatex: "A=",
        attendu: e.M,
        cible: (g) => (n === p && g.every((r, i) => r.every((x, j) => egalQ(x, q(transposee[i][j])))) ? "Tu as échangé i et j : dans chaque case, i est le numéro de la ligne et j celui de la colonne." : null),
      }),
      aide1: { texte: [t("Pour la case de la ligne i et de la colonne j, remplace i et j par ces numéros dans "), l(formuleL(e)), t(".")] },
      aide2: { texte: [t("Première case (ligne 1, colonne 1) : "), l(`${ex.slice(0, ex.lastIndexOf("="))}=\\ldots`), t(" ; fais de même pour chaque case.")] },
      reponse: [l(`A=${matriceL(e.M)}`)],
      recap: [l(`A=${matriceL(e.M)}`)],
      corrige: [
        utilise(undefined, [t("Case de la ligne i et de la colonne j : on remplace i et j dans "), l(formuleL(e)), t(".")]),
        calcul(undefined, [ligne(ex, "première case"), ligne(dernier, "dernière case")], [t("Par exemple :")]),
        resultat(undefined, [l(`A=${matriceL(e.M)}`)]),
        piege(undefined, [t("i est toujours le numéro de la ligne, j celui de la colonne.")]),
      ],
    };
    return [s];
  }
  const M = matriceSysteme(e);
  // Grille « naïve » : coefficients recopiés tels qu'écrits, sans changer le signe des termes passés de membre.
  const naive = e.A.map((r, i) => {
    const ligneN = [...r, e.b[i]];
    for (const pl of e.ecriture[i]) if (pl.k < 3 ? !pl.gauche : pl.gauche) ligneN[pl.k] = -ligneN[pl.k];
    return ligneN;
  });
  const s: EtapeS = {
    id: "matrice",
    libelle: "Matrice du système",
    consigne: [t("Écris la matrice du système : une ligne par équation, les coefficients de x, y, z, puis le terme indépendant après la barre.")],
    ...saisieMatrice({
      label: "Matrice du système",
      attendu: M,
      barre: 3,
      etiquettesLignes: ["L_1", "L_2", "L_3"],
      nomsColonnes: NOMS_COLONNES_3,
      cible: (g) => {
        for (let i = 0; i < 3; i++) {
          const ok = g[i].every((x, j) => egalQ(x, q(M[i][j])));
          if (ok) continue;
          if (g[i].every((x, j) => egalQ(x, q(naive[i][j])))) return `Ligne ${i + 1} : un terme a changé de membre, son signe change.`;
          const tri = (r: Q[]) => r.slice(0, 3).map((x) => x.n / x.d).sort((a, b) => a - b).join(";");
          if (tri(g[i]) === [...M[i].slice(0, 3)].sort((a, b) => a - b).join(";") && egalQ(g[i][3], q(M[i][3]))) return `Ligne ${i + 1} : les colonnes sont toujours dans l'ordre x, y, z, même si l'équation est écrite dans un autre ordre.`;
          const zero = M[i].slice(0, 3).findIndex((x) => x === 0);
          if (zero >= 0 && !egalQ(g[i][zero], q(0))) return `Ligne ${i + 1} : une inconnue absente de l'équation a le coefficient 0.`;
          return null;
        }
        return null;
      },
    }),
    aide1: { texte: [t("Écris d'abord chaque équation sous la forme "), l("ax+by+cz=d"), t(" : les termes en x, y, z à gauche, dans cet ordre, le nombre seul à droite. Un terme qui change de membre change de signe ; une inconnue absente a le coefficient 0.")] },
    aide2: { texte: [t("Par exemple, l'équation "), l("3y-5=2x"), t(" s'écrit "), l("-2x+3y+0z=5"), t(" : sa ligne serait "), l(matriceL([[-2, 3, 0, 5]], 3)), t(". Fais de même pour chaque équation du système.")] },
    reponse: [l(matriceL(M, 3))],
    recap: [l(matriceL(M, 3))],
    corrige: [
      utilise(undefined, [t("Chaque équation est mise sous la forme "), l("ax+by+cz=d"), t(" ; ses coefficients forment une ligne de la matrice.")]),
      calcul(
        undefined,
        [0, 1, 2].map((i) => ligne(`${equationEcriteL(e, i)}\\iff ${equationL(e.A[i], VARS3, e.b[i])}`, `L${"₁₂₃"[i]}`)),
        [t("Forme "), l("ax+by+cz=d"), t(" :")],
      ),
      resultat(undefined, [l(`${systemeL(e.A, e.b, VARS3)}\\quad ${matriceL(M, 3)}`)]),
      piege(undefined, [t("Changer le signe d'un terme qui passe dans l'autre membre ; écrire 0 pour une inconnue absente.")]),
    ],
  };
  return [s];
}

export function reponseBreve(e: E): Frag[] {
  const et = etapesLM(e);
  if (e.famille === "genre") return [...et[0].reponse, t(" "), ...et[1].reponse, t(" ; "), ...et[2].reponse];
  return et[et.length - 1].reponse;
}
