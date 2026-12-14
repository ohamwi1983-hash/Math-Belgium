import type { AideEcran, Frag, ModeEcran } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { StatutVerification } from "../../../5e-4h/moteur/statutVerification";
import { fracL } from "../../commun56/lecture56";
import { FIN, arrL, cosDeg, estApprochee, lireNombreV, nbL, pointL, proche, racine, radL, statutArrondi, statutExact } from "../communProduitScalaire";
import type { ExerciceAK } from "./index";
import { cotesDe, segmentDe } from "./index";

/** Couche C — textes et vérification de `56gen149` (théorème d'Al Kashi ; résultante de deux forces). */

type E = ExerciceAK;
export type PhaseAK = "carre" | "cote" | "cos" | "angle" | "longueurs" | "produit" | "resultante";
export function phasesAK(e: E): PhaseAK[] {
  if (e.famille === "cote") return ["carre", "cote"];
  if (e.famille === "angle") return ["cos", "angle"];
  if (e.famille === "coordonnees") return ["longueurs", "angle"];
  return ["produit", "resultante"];
}

const C = (e: E) => ({ a: e.a, b: e.b, c: e.c });
/** Longueurs adjacentes et opposée au sommet. */
const adj = (e: E) => {
  const [k1, k2, k3] = cotesDe(e.sommet);
  return { k1, k2, k3, x: C(e)[k1], y: C(e)[k2], z: C(e)[k3] };
};
export const angleL = (e: E) => `\\widehat{${e.sommet}}`;
const segL = (l: "a" | "b" | "c") => `|${segmentDe(l)}|`;
export const carreVrai = (e: E) => adj(e).z ** 2;
export const cosVrai = (e: E) => {
  const { x, y, z } = adj(e);
  return (x * x + y * y - z * z) / (2 * x * y);
};
export const produitForces = (e: E) => e.f1 * e.f2 * cosDeg(e.angle);
const F1 = "\\vec{F_1}";
const F2 = "\\vec{F_2}";
export const resultanteL = `\\|${F1}+${F2}\\|`;

/** Valeur exacte du carré (angle de 60° ou 120°) et du côté. */
export const carreExact = (e: E) => Math.round(carreVrai(e));
export const coteExactL = (e: E) => radL(racine(carreExact(e)));

export function consigneGenerale(e: E): Frag[] {
  if (e.famille === "cote") {
    const { k1, k2, x, y } = adj(e);
    return [tx("Dans un triangle ABC, on donne "), lx(`{${segL(k1)}=${x}\\text{ cm}}`), tx(", "), lx(`{${segL(k2)}=${y}\\text{ cm}}`), tx(" et "), lx(`{${angleL(e)}=${e.angle}^\\circ}`), tx(".")];
  }
  if (e.famille === "angle")
    return [tx("Dans un triangle ABC, on donne "), lx(`{|BC|=${e.a}\\text{ cm}}`), tx(", "), lx(`{|CA|=${e.b}\\text{ cm}}`), tx(" et "), lx(`{|AB|=${e.c}\\text{ cm}}`), tx(".")];
  if (e.famille === "coordonnees") {
    const P = e.points!;
    return [tx("Dans un repère orthonormé de l'espace, on donne les points "), lx(pointL("A", P.A, 3)), tx(", "), lx(pointL("B", P.B, 3)), tx(" et "), lx(pointL("C", P.C, 3)), tx(".")];
  }
  return [tx("Deux forces "), lx(F1), tx(" et "), lx(F2), tx(", d'intensités "), lx(`${e.f1}\\text{ N}`), tx(" et "), lx(`${e.f2}\\text{ N}`), tx(", s'exercent sur un même point. L'angle entre elles vaut "), lx(`${e.angle}^\\circ`), tx(".")];
}

export function libelle(_e: E, p: PhaseAK): string {
  return { carre: "Le carré du côté", cote: "Le côté", cos: "Le cosinus de l'angle", angle: "L'angle", longueurs: "Les longueurs des côtés", produit: "Le produit scalaire", resultante: "L'intensité de la résultante" }[p];
}

export function consigne(e: E, p: PhaseAK): Frag[] {
  const { k3 } = adj(e);
  switch (p) {
    case "carre":
      return [tx("Calcule "), lx(`${segL(k3)}^{2}`), tx(e.exact ? " (valeur exacte)." : " (arrondis au centième).")];
    case "cote":
      return [tx("Calcule "), lx(segL(k3)), tx(e.exact ? " (valeur exacte)." : " en cm (arrondis au centième).")];
    case "cos":
      return [tx("Calcule "), lx(`\\cos ${angleL(e)}`), tx(" (valeur exacte : une fraction).")];
    case "angle":
      return [tx("Calcule l'angle "), lx(angleL(e)), tx(" du triangle ABC en degrés (arrondis au dixième).")];
    case "longueurs":
      return [tx("Calcule les longueurs des trois côtés du triangle (valeurs exactes).")];
    case "produit":
      return [tx("Calcule le produit scalaire "), lx(`${F1}\\bullet ${F2}`), tx(" (arrondis au centième).")];
    case "resultante":
      return [tx("Calcule l'intensité de la résultante "), lx(`${F1}+${F2}`), tx(" en newtons (arrondis au dixième).")];
  }
}

export function mode(e: E, p: PhaseAK): ModeEcran {
  const { k3 } = adj(e);
  switch (p) {
    case "carre":
      return { type: "champs", champs: [{ label: "Carré du côté", labelLatex: `${segL(k3)}^{2}=`, placeholder: "ex : 1234,56" }] };
    case "cote":
      return { type: "champs", champs: [{ label: "Côté", labelLatex: `${segL(k3)}=`, placeholder: e.exact ? "ex : 4√35 ou 4sqrt(35)" : "ex : 31,25" }] };
    case "cos":
      return { type: "champs", champs: [{ label: "Cosinus", labelLatex: `\\cos ${angleL(e)}=`, placeholder: "ex : 11/13" }] };
    case "angle":
      return { type: "champs", champs: [{ label: "Angle", labelLatex: `${angleL(e)}\\ (\\text{en degrés})=`, placeholder: "ex : 0,4" }] };
    case "longueurs":
      return {
        type: "champs",
        champs: (["AB", "AC", "BC"] as const).map((s) => ({ label: `Longueur ${s}`, labelLatex: `|${s}|=`, placeholder: "ex : 2√7 ou 2sqrt(7)" })),
      };
    case "produit":
      return { type: "champs", champs: [{ label: "Produit scalaire", labelLatex: `${F1}\\bullet ${F2}=`, placeholder: "ex : 12345,67" }] };
    case "resultante":
      return { type: "champs", champs: [{ label: "Intensité", labelLatex: `${resultanteL}\\ (\\text{en N})=`, placeholder: "ex : 234,5" }] };
  }
}

/* ------------------------------------------------------------------------------------------------
 * Aides
 * ---------------------------------------------------------------------------------------------- */

const formuleL = (e: E) => {
  const { k1, k2, k3 } = adj(e);
  return `${segL(k3)}^{2}=${segL(k1)}^{2}+${segL(k2)}^{2}-2\\cdot${segL(k1)}\\cdot${segL(k2)}\\cdot\\cos ${angleL(e)}`;
};

export function aide1(e: E, p: PhaseAK): AideEcran {
  switch (p) {
    case "carre":
    case "cos":
      return { texte: [tx("Théorème d'Al Kashi : le côté OPPOSÉ à l'angle est à gauche.")], latex: formuleL(e) };
    case "cote":
      return { texte: [tx("Le côté est la racine carrée du carré trouvé (une longueur est positive).")] };
    case "angle":
      return e.famille === "coordonnees"
        ? { texte: [tx("Théorème d'Al Kashi avec les longueurs trouvées : isole le cosinus de l'angle, puis cos⁻¹ (calculatrice en degrés).")], latex: formuleL(e) }
        : { texte: [tx("Utilise cos⁻¹ (touche de la calculatrice réglée en degrés) sur le cosinus trouvé.")] };
    case "longueurs":
      return { texte: [tx("La longueur d'un côté est la norme du vecteur qui le porte :")], latex: "|AB|=\\sqrt{(x_B-x_A)^{2}+(y_B-y_A)^{2}+(z_B-z_A)^{2}}" };
    case "produit":
      return { texte: [tx("Définition du produit scalaire :")], latex: `${F1}\\bullet ${F2}=\\|${F1}\\|\\cdot\\|${F2}\\|\\cdot\\cos\\theta` };
    case "resultante":
      return { texte: [tx("Développe le carré scalaire de la somme :")], latex: `${resultanteL}^{2}=\\|${F1}\\|^{2}+\\|${F2}\\|^{2}+2\\,${F1}\\bullet ${F2}` };
  }
}

export function aide2(e: E, p: PhaseAK): AideEcran | null {
  const { k1, k2, k3, x, y } = adj(e);
  switch (p) {
    case "carre":
      return { texte: [tx("Remplace : "), lx(`${segL(k1)}=${x}`), tx(", "), lx(`${segL(k2)}=${y}`), tx(" et "), lx(`${angleL(e)}=${e.angle}^\\circ`), tx(e.exact ? ". Le cosinus de cet angle est remarquable : garde la valeur exacte." : ". Calculatrice en degrés.")] };
    case "cote":
      return { texte: [tx("Prends la racine carrée de la valeur de l'écran précédent" + (e.exact ? " et simplifie-la si c'est possible." : ", puis arrondis au centième."))] };
    case "cos":
      return { texte: [tx("Le côté opposé à "), lx(angleL(e)), tx(" est "), lx(`[${segmentDe(k3)}]`), tx(". Isole le cosinus :")], latex: `\\cos ${angleL(e)}=\\dfrac{${segL(k1)}^{2}+${segL(k2)}^{2}-${segL(k3)}^{2}}{2\\cdot${segL(k1)}\\cdot${segL(k2)}}` };
    case "angle":
      return { texte: [tx("Le côté opposé à "), lx(angleL(e)), tx(" est "), lx(`[${segmentDe(k3)}]`), tx(". Un cosinus négatif donne un angle obtus.")] };
    case "longueurs":
      return { texte: [tx("Commence par les composantes de "), lx("\\overrightarrow{AB}"), tx(", "), lx("\\overrightarrow{AC}"), tx(" et "), lx("\\overrightarrow{BC}"), tx(" (arrivée moins départ).")] };
    case "produit":
      return { texte: [tx("Multiplie "), lx(`${e.f1}\\cdot ${e.f2}`), tx(" par "), lx(`\\cos ${e.angle}^\\circ`), tx(" (calculatrice en degrés).")] };
    case "resultante":
      return { texte: [tx("Calcule "), lx(`${e.f1}^{2}+${e.f2}^{2}+2\\cdot(${F1}\\bullet ${F2})`), tx(", puis la racine carrée.")] };
  }
}

export function messageIllisible(e: E, p: PhaseAK): string {
  if (p === "angle") return `Nombre non reconnu : écris un angle en degrés, par exemple 135 ou 47,5 (le symbole ° est facultatif).${FIN}`;
  if (p === "cos") return `Nombre non reconnu : écris une fraction, par exemple 11/13 ou −2/3.${FIN}`;
  if (p === "longueurs" || (p === "cote" && e.exact)) return `Nombre non reconnu : écris une valeur exacte, par exemple 2√7 (ou 2sqrt(7)) ou 5.${FIN}`;
  return `Nombre non reconnu : écris un nombre, par exemple 31,25 ou 1234,56.${FIN}`;
}

/* ------------------------------------------------------------------------------------------------
 * Vérification
 * ---------------------------------------------------------------------------------------------- */

export const resultante = (e: E) => e.a;

export function diagnostiquer(e: E, p: PhaseAK, v: string[]): StatutVerification[] {
  const t = v[0] ?? "";
  switch (p) {
    case "carre":
      return [e.exact ? statutExact(t, carreVrai(e)) : statutArrondi(t, carreVrai(e), 2)];
    case "cote":
      return [e.exact ? statutExact(t, adj(e).z) : statutArrondi(t, adj(e).z, 2)];
    case "cos":
      return [statutExact(t, cosVrai(e))];
    case "angle":
      return [statutArrondi(t, e.angle, 1)];
    case "longueurs":
      return [statutExact(v[0], e.c), statutExact(v[1], e.b), statutExact(v[2], e.a)];
    case "produit":
      return [statutArrondi(t, produitForces(e), 2)];
    case "resultante":
      return [statutArrondi(t, resultante(e), 1)];
  }
}

export function approchee(e: E, p: PhaseAK, v: string[]): string | null {
  if (p === "cote" && e.exact && estApprochee(v[0] ?? "", adj(e).z)) return `C'est une valeur approchée : on demande la valeur exacte du côté (avec une racine, par exemple 4√35).${FIN}`;
  if (p === "cos" && estApprochee(v[0] ?? "", cosVrai(e))) return `C'est une valeur approchée : on demande la valeur exacte du cosinus, une fraction (par exemple 11/13).${FIN}`;
  if (p === "longueurs" && [e.c, e.b, e.a].some((x, i) => estApprochee(v[i] ?? "", x))) return `C'est une valeur approchée : on demande les longueurs exactes (avec une racine, par exemple 2√7).${FIN}`;
  return null;
}

export function piege(e: E, p: PhaseAK, v: string[]): Frag[] | null {
  if (diagnostiquer(e, p, v).every((x) => x === "correct")) return null;
  const x = lireNombreV(v[0] ?? "");
  if (x === null) return null;
  const { x: X, y: Y, z: Z } = adj(e);
  const tol = (a: number, b: number, d: number) => Math.abs(a - b) <= 0.5 * 10 ** -d + 1e-9;
  switch (p) {
    case "carre":
      if (tol(x, X * X + Y * Y + 2 * X * Y * cosDeg(e.angle), e.exact ? 9 : 2)) return [tx("Le signe est « − » devant 2bc·cos dans le théorème d'Al Kashi.")];
      if (tol(x, X * X + Y * Y - X * Y * cosDeg(e.angle), e.exact ? 9 : 2) && !e.exact) return [tx("N'oublie pas le facteur 2 devant le produit des côtés.")];
      if (tol(x, Z, 2)) return [tx("On demande le CARRÉ du côté à cet écran.")];
      return null;
    case "cote":
      if (tol(x, Z * Z, e.exact ? 9 : 2)) return [tx("C'est le carré du côté : prends la racine carrée.")];
      return null;
    case "cos": {
      const autres = (["A", "B", "C"] as const).filter((s) => s !== e.sommet).map((s) => {
        const [k1, k2, k3] = cotesDe(s);
        const c = { a: e.a, b: e.b, c: e.c };
        return (c[k1] ** 2 + c[k2] ** 2 - c[k3] ** 2) / (2 * c[k1] * c[k2]);
      });
      if (autres.some((c) => proche(x, c))) return [tx("C'est le cosinus d'un autre angle : le côté opposé à l'angle cherché est celui qu'on retranche.")];
      return null;
    }
    case "angle": {
      const rad = (e.angle * Math.PI) / 180;
      if (Math.abs(x - rad) < 0.06) return [tx("C'est l'angle en radians : règle la calculatrice en degrés.")];
      return null;
    }
    case "longueurs": {
      const lus = v.map((t) => lireNombreV(t));
      if (lus.some((l, i) => l !== null && proche(l, [e.c, e.b, e.a][i] ** 2))) return [tx("C'est le carré d'une longueur : prends la racine carrée.")];
      return null;
    }
    case "produit":
      if (tol(x, e.f1 * e.f2, 2)) return [tx("Tu as oublié le cosinus de l'angle.")];
      if (tol(x, e.f1 * e.f2 * Math.cos(e.angle), 2)) return [tx("Ta calculatrice est en radians : règle-la en degrés.")];
      return null;
    case "resultante": {
      const moinsR = Math.sqrt(Math.max(0, e.f1 ** 2 + e.f2 ** 2 - 2 * produitForces(e)));
      if (tol(x, moinsR, 1)) return [tx("Le signe est « + » : le carré scalaire d'une somme donne + 2·F⃗₁ • F⃗₂ (l'angle donné est celui ENTRE les forces).")];
      if (tol(x, e.f1 + e.f2, 1)) return [tx("Les intensités ne s'additionnent que si les forces ont même direction et même sens.")];
      return null;
    }
  }
}

/* ------------------------------------------------------------------------------------------------
 * Réponses
 * ---------------------------------------------------------------------------------------------- */

export function cosExactL(e: E): string {
  const { x, y, z } = adj(e);
  return fracL(Math.round(x * x + y * y - z * z), Math.round(2 * x * y));
}

export function reponse(e: E, p: PhaseAK): Frag[] {
  const { k3 } = adj(e);
  switch (p) {
    case "carre":
      return [lx(e.exact ? `${segL(k3)}^{2}=${carreExact(e)}` : `${segL(k3)}^{2}\\approx ${arrL(carreVrai(e), 2)}`)];
    case "cote":
      return [lx(e.exact ? `${segL(k3)}=${coteExactL(e)}\\text{ cm}` : `${segL(k3)}\\approx ${arrL(adj(e).z, 2)}\\text{ cm}`)];
    case "cos":
      return [lx(`\\cos ${angleL(e)}=${cosExactL(e)}`)];
    case "angle":
      return [lx(`${angleL(e)}\\approx ${arrL(e.angle, 1)}^\\circ`)];
    case "longueurs":
      return [lx(`|AB|=${radL(racine(Math.round(e.c ** 2)))},\\quad |AC|=${radL(racine(Math.round(e.b ** 2)))},\\quad |BC|=${radL(racine(Math.round(e.a ** 2)))}`)];
    case "produit":
      return [lx(`${F1}\\bullet ${F2}\\approx ${arrL(produitForces(e), 2)}`)];
    case "resultante":
      return [lx(`${resultanteL}\\approx ${arrL(resultante(e), 1)}\\text{ N}`)];
  }
}
export const recap = reponse;
export const reponseBreve = (e: E): Frag[] => {
  const ph = phasesAK(e);
  return reponse(e, ph[ph.length - 1]);
};
export { adj, formuleL, segL, F1, F2, nbL };
