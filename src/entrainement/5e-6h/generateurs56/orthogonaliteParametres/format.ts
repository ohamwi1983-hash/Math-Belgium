import type { AideEcran, Frag, ModeEcran } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { StatutVerification } from "../../../5e-4h/moteur/statutVerification";
import { fracL } from "../../commun56/lecture56";
import { FIN, flecheL, lireExpression, lireNombreV, nbL, pointL, polyL, polyValeur, proche, statutExact } from "../communProduitScalaire";
import type { ExerciceOP, Poly } from "./index";
import { produitPoly, produitsTriangle } from "./index";

/** Couche C — textes et vérification de `56gen148` (vecteurs orthogonaux et paramètres ; recopie 3D de gen25). */

type E = ExerciceOP;
export type PhaseOP = "produit" | "verdict" | "expression" | "solution" | "valeurs" | "produits" | "verdictTriangle";
export function phasesOP(e: E): PhaseOP[] {
  if (e.famille === "test") return ["produit", "verdict"];
  if (e.famille === "parametre1") return ["expression", "solution"];
  if (e.famille === "parametre2") return ["expression", "valeurs"];
  return ["produits", "verdictTriangle"];
}

const L = (e: E) => e.lettre;
export const uL = (e: E) => flecheL(e.noms[0]);
export const vL = (e: E) => flecheL(e.noms[1]);
export const psL = (e: E) => `${uL(e)}\\bullet ${vL(e)}`;
export const colPolyL = (c: Poly[], lettre: string) => `\\begin{pmatrix}${c.map((p) => polyL(p, lettre)).join("\\\\")}\\end{pmatrix}`;
const coordPoly = (nom: string, c: Poly[], lettre: string) => `${nom}(${c.map((p) => polyL(p, lettre)).join("\\,;\\,")})`;
export const produitL = (e: E) => polyL(e.produit, L(e));
export const solL = (s: [number, number]) => fracL(s[0], s[1]);
const SOMMETS = ["A", "B", "C"] as const;
const angleProduitL = (n: "A" | "B" | "C") => {
  const [x, y] = SOMMETS.filter((m) => m !== n);
  return `\\overrightarrow{${n}${x}}\\bullet\\overrightarrow{${n}${y}}`;
};

export function consigneGenerale(e: E): Frag[] {
  if (e.famille === "test") return [tx("Dans un repère orthonormé de l'espace, on donne "), lx(`${uL(e)}${colPolyL(e.u, "k")}`), tx(" et "), lx(`${vL(e)}${colPolyL(e.v, "k")}`), tx(".")];
  if (e.famille === "triangle") {
    const T = e.triangle!;
    return [tx("Dans un repère orthonormé de l'espace, on donne les points "), lx(pointL("A", T.A, 3)), tx(", "), lx(pointL("B", T.B, 3)), tx(" et "), lx(pointL("C", T.C, 3)), tx(".")];
  }
  if (e.points) {
    const P = e.points;
    return [tx("Soit "), lx(L(e)), tx(" un nombre réel. Dans un repère orthonormé de l'espace, on donne les points "), lx(coordPoly("A", P.A, L(e))), tx(", "), lx(coordPoly("B", P.B, L(e))), tx(", "), lx(pointL("C", P.C, 3)), tx(" et "), lx(pointL("D", P.D, 3)), tx(".")];
  }
  return [tx("Soit "), lx(L(e)), tx(" un nombre réel. Dans un repère orthonormé de l'espace, on donne "), lx(`${uL(e)}${colPolyL(e.u, L(e))}`), tx(" et "), lx(`${vL(e)}${colPolyL(e.v, L(e))}`), tx(".")];
}

export function libelle(_e: E, p: PhaseOP): string {
  return { produit: "Le produit scalaire", verdict: "Orthogonaux ?", expression: "Le produit scalaire", solution: "La valeur du paramètre", valeurs: "Les valeurs du paramètre", produits: "Les trois produits scalaires", verdictTriangle: "Triangle rectangle ?" }[p];
}

export function consigne(e: E, p: PhaseOP): Frag[] {
  switch (p) {
    case "produit":
      return [tx("Calcule le produit scalaire "), lx(psL(e)), tx(".")];
    case "verdict":
      return [tx("Les vecteurs "), lx(uL(e)), tx(" et "), lx(vL(e)), tx(" sont-ils orthogonaux ?")];
    case "expression":
      return [tx("Exprime le produit scalaire "), lx(psL(e)), tx(" en fonction de "), lx(L(e)), tx(" (développe et réduis).")];
    case "solution":
      return [tx("Détermine la valeur de "), lx(L(e)), tx(" pour laquelle "), lx(uL(e)), tx(" et "), lx(vL(e)), tx(" sont orthogonaux (valeur exacte).")];
    case "valeurs":
      return [tx("Détermine toutes les valeurs de "), lx(L(e)), tx(" pour lesquelles "), lx(uL(e)), tx(" et "), lx(vL(e)), tx(" sont orthogonaux.")];
    case "produits":
      return [tx("Calcule le produit scalaire des deux vecteurs qui partent de chaque sommet.")];
    case "verdictTriangle":
      return [tx("Le triangle ABC est-il rectangle ? Si oui, en quel sommet ?")];
  }
}

export function mode(e: E, p: PhaseOP): ModeEcran {
  switch (p) {
    case "produit":
      return { type: "champs", champs: [{ label: "Produit scalaire", labelLatex: `${psL(e)}=`, placeholder: "ex : −123" }] };
    case "verdict":
      return {
        type: "choix",
        options: [
          { id: "oui", fragments: [tx("Orthogonaux")] },
          { id: "non", fragments: [tx("Pas orthogonaux")] },
        ],
      };
    case "expression":
      return { type: "champs", champs: [{ label: "Produit scalaire", labelLatex: `${psL(e)}=`, placeholder: e.famille === "parametre1" ? `ex : 31${L(e)} − 47` : "ex : 7k^2 − 11k + 13", apercu: true }] };
    case "solution":
      return { type: "champs", champs: [{ label: L(e), labelLatex: `${L(e)}=`, placeholder: "ex : 13/7" }] };
    case "valeurs":
      return {
        type: "champs",
        champs: [
          {
            label: "valeurs de k",
            labelLatex: "k=",
            placeholder: "ex : 7/9",
            saisie: {
              type: "liste",
              ajouter: "+ Ajouter une valeur",
              etiquette: (i, n) => (n === 1 ? "k=" : `k_{${i + 1}}=`),
              aucune: { libelle: "Aucune valeur", auMoinsUne: "Au moins une valeur", valeur: "aucune" },
            },
          },
        ],
      };
    case "produits":
      return { type: "champs", champs: SOMMETS.map((n) => ({ label: `Produit scalaire en ${n}`, labelLatex: `${angleProduitL(n)}=`, placeholder: "ex : −123" })) };
    case "verdictTriangle":
      return {
        type: "choix",
        options: [
          { id: "A", fragments: [tx("Rectangle en A")] },
          { id: "B", fragments: [tx("Rectangle en B")] },
          { id: "C", fragments: [tx("Rectangle en C")] },
          { id: "non", fragments: [tx("Pas rectangle")] },
        ],
      };
  }
}
export const estChoix = (_e: E, p: PhaseOP) => p === "verdict" || p === "verdictTriangle";
export const bonneOption = (e: E, p: PhaseOP) => (p === "verdict" ? (e.produit[0] === 0 ? "oui" : "non") : p === "verdictTriangle" ? (e.droit ?? "non") : "");

/* ------------------------------------------------------------------------------------------------
 * Aides
 * ---------------------------------------------------------------------------------------------- */

const CRITERE = "Deux vecteurs sont orthogonaux si et seulement si leur produit scalaire est nul : x·x′ + y·y′ + z·z′ = 0.";

function produitsEcritsL(e: E): string {
  return e.u.map((c, i) => `(${polyL(c, L(e))})(${polyL(e.v[i], L(e))})`).join("+");
}

export function aide1(_e: E, p: PhaseOP): AideEcran {
  switch (p) {
    case "produit":
    case "expression":
      return { texte: [tx("Dans un repère orthonormé, multiplie les composantes de même rang, puis additionne les trois produits.")] };
    case "verdict":
    case "solution":
    case "valeurs":
      return { texte: [tx(CRITERE)] };
    case "produits":
      return { texte: [tx("En chaque sommet, prends les deux vecteurs qui PARTENT de ce sommet (arrivée moins départ), puis calcule leur produit scalaire.")] };
    case "verdictTriangle":
      return { texte: [tx("Le triangle est rectangle en un sommet si les deux côtés issus de ce sommet sont orthogonaux : produit scalaire nul.")] };
  }
}

export function aide2(e: E, p: PhaseOP): AideEcran | null {
  switch (p) {
    case "produit":
    case "expression":
      return { texte: [tx("Écris les trois produits :")], latex: produitsEcritsL(e) };
    case "verdict":
      return { texte: [tx("Regarde si le produit scalaire trouvé vaut 0.")] };
    case "solution":
      return { texte: [tx("Résous l'équation du premier degré "), lx(`${produitL(e)}=0`), tx(".")] };
    case "valeurs":
      return { texte: [tx("Résous l'équation du second degré "), lx(`${produitL(e)}=0`), tx(" : calcule son discriminant Δ.")] };
    case "produits": {
      const T = e.triangle!;
      return { texte: [tx("Par exemple, en A : "), lx(`\\overrightarrow{AB}=\\begin{pmatrix}${T.B.x - T.A.x}\\\\${T.B.y - T.A.y}\\\\${T.B.z - T.A.z}\\end{pmatrix}`), tx(" et "), lx(`\\overrightarrow{AC}=\\begin{pmatrix}${T.C.x - T.A.x}\\\\${T.C.y - T.A.y}\\\\${T.C.z - T.A.z}\\end{pmatrix}`), tx(".")] };
    }
    case "verdictTriangle":
      return { texte: [tx("Regarde lequel des trois produits scalaires est nul (s'il y en a un).")] };
  }
}

export function messageIllisible(e: E, p: PhaseOP): string {
  if (p === "verdict" || p === "verdictTriangle") return "";
  if (p === "expression") return `Expression non reconnue : écris une expression en ${L(e)}, par exemple ${e.famille === "parametre1" ? `31${L(e)} − 47` : "7k^2 − 11k + 13"} (^ pour une puissance).${FIN}`;
  if (p === "solution" || p === "valeurs") return `Nombre non reconnu : écris un nombre ou une fraction, par exemple −3 ou 13/7.${FIN}`;
  return `Nombre non reconnu : écris un nombre entier, par exemple 12 ou −8.${FIN}`;
}

/* ------------------------------------------------------------------------------------------------
 * Vérification
 * ---------------------------------------------------------------------------------------------- */

const POINTS_TEST = [1.3, 2.7, -0.6];

function lireListe(t: string): number[] | null {
  if (t.trim() === "aucune") return [];
  const m = t.split(";").map((x) => x.trim()).filter((x) => x !== "");
  if (m.length === 0) return null;
  const v = m.map((x) => lireNombreV(x));
  return v.some((x) => x === null) ? null : (v as number[]);
}

export function diagnostiquer(e: E, p: PhaseOP, v: string[]): StatutVerification[] {
  const t = v[0] ?? "";
  switch (p) {
    case "produit":
      return [statutExact(t, e.produit[0])];
    case "verdict":
    case "verdictTriangle":
      return [t === bonneOption(e, p) ? "correct" : "not_equivalent"];
    case "expression": {
      const lu = lireExpression(t, L(e), POINTS_TEST);
      if (!lu) return ["parse_error"];
      return [lu.every((x, i) => proche(x, polyValeur(e.produit, POINTS_TEST[i]), 1e-7)) ? "correct" : "not_equivalent"];
    }
    case "solution":
      return [statutExact(t, e.solutions[0][0] / e.solutions[0][1])];
    case "valeurs": {
      const lu = lireListe(t);
      if (!lu) return ["parse_error"];
      const att = e.solutions.map((s) => s[0] / s[1]);
      if (lu.length !== att.length) return ["not_equivalent"];
      const reste = [...att];
      for (const x of lu) {
        const k = reste.findIndex((y) => proche(x, y));
        if (k < 0) return ["not_equivalent"];
        reste.splice(k, 1);
      }
      return ["correct"];
    }
    case "produits":
      return produitsTriangle(e).map((x, i) => statutExact(v[i] ?? "", x));
  }
}

export function piege(e: E, p: PhaseOP, v: string[]): Frag[] | null {
  if (diagnostiquer(e, p, v).every((x) => x === "correct")) return null;
  const t = v[0] ?? "";
  switch (p) {
    case "produit": {
      const x = lireNombreV(t);
      if (x !== null && proche(x, e.u[0][0] * e.v[0][0] + e.u[1][0] * e.v[1][0])) return [tx("Tu as oublié le produit des troisièmes composantes.")];
      return null;
    }
    case "verdict":
      return [tx(e.produit[0] === 0 ? "Le produit scalaire est nul : les vecteurs sont orthogonaux (même si leurs composantes ne sont pas proportionnelles)." : "Le produit scalaire n'est pas nul : les vecteurs ne sont pas orthogonaux.")];
    case "expression": {
      const lu = lireExpression(t, L(e), POINTS_TEST);
      if (!lu) return null;
      const deux = produitPoly(e.u.slice(0, 2), e.v.slice(0, 2));
      const trois = [produitPoly([e.u[0], e.u[2]], [e.v[0], e.v[2]]), produitPoly(e.u.slice(1), e.v.slice(1))];
      if ([deux, ...trois].some((q) => lu.every((x, i) => proche(x, polyValeur(q, POINTS_TEST[i]), 1e-7)))) return [tx("Il manque un des trois produits de composantes.")];
      return [tx("Développe chaque produit de composantes avec soin (attention aux signes), puis additionne et réduis.")];
    }
    case "solution": {
      const x = lireNombreV(t);
      const s = e.solutions[0][0] / e.solutions[0][1];
      if (x !== null && proche(x, -s)) return [tx("Attention au signe en isolant "), lx(L(e)), tx(".")];
      if (x !== null && Math.abs(s) > 1e-9 && proche(x, 1 / s)) return [tx("La fraction est à l'envers.")];
      return null;
    }
    case "valeurs": {
      const lu = lireListe(t);
      if (!lu) return null;
      if (e.solutions.length === 0) return [tx("Calcule le discriminant Δ : s'il est négatif, l'équation n'a pas de solution.")];
      if (lu.length === 0) return [tx("Calcule le discriminant Δ : il n'est pas négatif.")];
      if (lu.length < e.solutions.length) return [tx("Une équation du second degré peut avoir deux solutions : vérifie avec Δ.")];
      return [tx("Remplace chaque valeur dans l'expression du produit scalaire : elle doit donner 0.")];
    }
    case "produits":
      return [tx("En chaque sommet, les deux vecteurs PARTENT de ce sommet ; n'oublie pas la troisième composante.")];
    case "verdictTriangle": {
      if (t === "non") return [tx(`Un des produits scalaires est nul : le triangle est rectangle en ${e.droit}.`)];
      if (e.droit === null) return [tx("Aucun des trois produits scalaires n'est nul : le triangle n'est pas rectangle.")];
      return [tx(`Le produit scalaire en ${t} n'est pas nul.`)];
    }
  }
}

/* ------------------------------------------------------------------------------------------------
 * Réponses
 * ---------------------------------------------------------------------------------------------- */

export function reponse(e: E, p: PhaseOP): Frag[] {
  switch (p) {
    case "produit":
      return [lx(`${psL(e)}=${nbL(e.produit[0])}`)];
    case "verdict":
      return [tx(e.produit[0] === 0 ? "Orthogonaux : leur produit scalaire est nul." : "Pas orthogonaux : leur produit scalaire n'est pas nul.")];
    case "expression":
      return [lx(`${psL(e)}=${produitL(e)}`)];
    case "solution":
      return [lx(`${L(e)}=${solL(e.solutions[0])}`)];
    case "valeurs":
      return e.solutions.length === 0 ? [tx("Aucune valeur : l'équation "), lx(`${produitL(e)}=0`), tx(" n'a pas de solution.")] : [lx(`k\\in\\left\\{${e.solutions.map(solL).join("\\,;\\,")}\\right\\}`)];
    case "produits":
      return [lx(SOMMETS.map((n, i) => `${angleProduitL(n)}=${produitsTriangle(e)[i]}`).join(",\\quad "))];
    case "verdictTriangle":
      return [tx(e.droit ? `Rectangle en ${e.droit}.` : "Pas rectangle : aucun des trois produits scalaires n'est nul.")];
  }
}
export function recap(e: E, p: PhaseOP): Frag[] {
  if (p === "verdict") return [tx(e.produit[0] === 0 ? "orthogonaux" : "pas orthogonaux")];
  if (p === "verdictTriangle") return [tx(e.droit ? `rectangle en ${e.droit}` : "pas rectangle")];
  if (p === "valeurs" && e.solutions.length === 0) return [tx("aucune valeur")];
  return reponse(e, p);
}
export function reponseBreve(e: E): Frag[] {
  const ph = phasesOP(e);
  return reponse(e, ph[ph.length - 1]);
}
export { angleProduitL, produitsEcritsL };
