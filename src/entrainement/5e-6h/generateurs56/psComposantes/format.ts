import type { AideEcran, Frag, ModeEcran } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { StatutVerification } from "../../../5e-4h/moteur/statutVerification";
import { fracL } from "../../commun56/lecture56";
import {
  FIN,
  champsComposantes,
  colL,
  composantes,
  estApprochee,
  flecheL,
  lireNombreV,
  moins,
  nbL,
  norme,
  norme2,
  parN,
  pointL,
  proche,
  racine,
  radL,
  scal,
  sommeCarresL,
  sommeProduitsL,
  statutExact,
  statutsComposantes,
  vecColL,
} from "../communProduitScalaire";
import type { ExercicePC } from "./index";

/** Couche C — textes et vérification de `56gen146` (produit scalaire et norme par les composantes). */

type E = ExercicePC;
export type PhasePC = "produit" | "normes" | "compAB" | "compCD" | "produitPoints" | "carre" | "t" | "pointE";
export function phasesPC(e: E): PhasePC[] {
  if (e.famille === "points") return ["compAB", "compCD", "produitPoints"];
  if (e.famille === "pointDroite") return ["carre", "t", "pointE"];
  return ["produit", "normes"];
}

const AB = flecheL("AB");
const CD = flecheL("CD");
const uL = flecheL("u");
const vL = flecheL("v");

export function consigneGenerale(e: E): Frag[] {
  if (e.famille === "plan" || e.famille === "espace")
    return [tx(`Dans un repère orthonormé ${e.dim === 2 ? "du plan" : "de l'espace"}, on donne `), lx(vecColL("u", e.u, e.dim)), tx(" et "), lx(vecColL("v", e.v, e.dim)), tx(".")];
  if (e.famille === "points")
    return [tx("Dans un repère orthonormé de l'espace, on donne les points "), lx(pointL("A", e.A, 3)), tx(", "), lx(pointL("B", e.B, 3)), tx(", "), lx(pointL("C", e.C, 3)), tx(" et "), lx(pointL("D", e.D, 3)), tx(".")];
  return [
    tx("Dans un repère orthonormé de l'espace, on donne les points "),
    lx(pointL("A", e.A, 3)),
    tx(" et "),
    lx(pointL("B", e.B, 3)),
    tx(". On cherche le point E de la droite AB tel que "),
    lx(`{\\overrightarrow{AE}\\bullet ${AB}=${nbL(e.k)}}`),
    tx(" : on écrit "),
    lx(`{\\overrightarrow{AE}=t\\cdot ${AB}}`),
    tx("."),
  ];
}

export function libelle(_e: E, p: PhasePC): string {
  return { produit: "Le produit scalaire", normes: "Les normes", compAB: "Les composantes de AB", compCD: "Les composantes de CD", produitPoints: "Le produit scalaire", carre: "Le carré scalaire", t: "Le réel t", pointE: "Le point E" }[p];
}

export function consigne(_e: E, p: PhasePC): Frag[] {
  switch (p) {
    case "produit":
      return [tx("Calcule le produit scalaire "), lx(`${uL}\\bullet ${vL}`), tx(".")];
    case "normes":
      return [tx("Calcule les normes "), lx(`\\|${uL}\\|`), tx(" et "), lx(`\\|${vL}\\|`), tx(" (valeurs exactes).")];
    case "compAB":
      return [tx("Calcule les composantes du vecteur "), lx(AB), tx(".")];
    case "compCD":
      return [tx("Calcule les composantes du vecteur "), lx(CD), tx(".")];
    case "produitPoints":
      return [tx("Calcule le produit scalaire "), lx(`${AB}\\bullet ${CD}`), tx(".")];
    case "carre":
      return [tx("Calcule "), lx(`${AB}\\bullet ${AB}`), tx(", le carré de la norme de "), lx(AB), tx(".")];
    case "t":
      return [tx("Calcule t (valeur exacte : une fraction si besoin).")];
    case "pointE":
      return [tx("Calcule les coordonnées du point E.")];
  }
}

export function mode(_e: E, p: PhasePC): ModeEcran {
  switch (p) {
    case "produit":
      return { type: "champs", champs: [{ label: "Produit scalaire", labelLatex: `${uL}\\bullet ${vL}=`, placeholder: "ex : −123" }] };
    case "normes":
      return {
        type: "champs",
        champs: [
          { label: "Norme de u", labelLatex: `\\|${uL}\\|=`, placeholder: "ex : 2√7 ou 2sqrt(7)" },
          { label: "Norme de v", labelLatex: `\\|${vL}\\|=`, placeholder: "ex : 2√7 ou 2sqrt(7)" },
        ],
      };
    case "compAB":
      return { type: "champs", champs: champsComposantes("\\overrightarrow{AB}", 3, "ex : −13") };
    case "compCD":
      return { type: "champs", champs: champsComposantes("\\overrightarrow{CD}", 3, "ex : −13") };
    case "produitPoints":
      return { type: "champs", champs: [{ label: "Produit scalaire", labelLatex: `${AB}\\bullet ${CD}=`, placeholder: "ex : −123" }] };
    case "carre":
      return { type: "champs", champs: [{ label: "Carré scalaire", labelLatex: `${AB}\\bullet ${AB}=`, placeholder: "ex : 7" }] };
    case "t":
      return { type: "champs", champs: [{ label: "t", labelLatex: "t=", placeholder: "ex : 5/7" }] };
    case "pointE":
      return { type: "champs", champs: champsComposantes("E", 3, "ex : 11/7", "Coordonnée") };
  }
}

/* ------------------------------------------------------------------------------------------------
 * Aides
 * ---------------------------------------------------------------------------------------------- */

const formule = (dim: 2 | 3) => (dim === 2 ? "x\\cdot x'+y\\cdot y'" : "x\\cdot x'+y\\cdot y'+z\\cdot z'");

export function aide1(e: E, p: PhasePC): AideEcran {
  switch (p) {
    case "produit":
    case "produitPoints":
      return { texte: [tx("Dans un repère orthonormé, on multiplie les composantes de même rang, puis on additionne :")], latex: `\\begin{pmatrix}x\\\\y${e.dim === 3 ? "\\\\z" : ""}\\end{pmatrix}\\bullet\\begin{pmatrix}x'\\\\y'${e.dim === 3 ? "\\\\z'" : ""}\\end{pmatrix}=${formule(e.dim)}` };
    case "normes":
      return { texte: [tx("La norme est la racine carrée du carré scalaire :")], latex: `\\|${uL}\\|=\\sqrt{${uL}\\bullet ${uL}}=\\sqrt{x^{2}+y^{2}${e.dim === 3 ? "+z^{2}" : ""}}` };
    case "compAB":
    case "compCD":
      return { texte: [tx("Composantes d'un vecteur : coordonnées de l'arrivée moins coordonnées du départ.")], latex: `\\overrightarrow{AB}=\\begin{pmatrix}x_B-x_A\\\\y_B-y_A\\\\z_B-z_A\\end{pmatrix}` };
    case "carre":
      return { texte: [tx("Le produit scalaire d'un vecteur par lui-même est la somme des carrés de ses composantes. Commence par les composantes de "), lx(AB), tx(".")] };
    case "t":
      return { texte: [tx("Remplace "), lx("\\overrightarrow{AE}"), tx(" par "), lx(`t\\cdot ${AB}`), tx(" :")], latex: `\\overrightarrow{AE}\\bullet ${AB}=t\\cdot(${AB}\\bullet ${AB})` };
    case "pointE":
      return { texte: [tx("Le point E s'obtient en ajoutant aux coordonnées de A les composantes de "), lx(`t\\cdot ${AB}`), tx(".")] };
  }
}

export function aide2(e: E, p: PhasePC): AideEcran | null {
  switch (p) {
    case "produit":
      return { texte: [tx("Écris les produits :")], latex: `${sommeProduitsL(e.u, e.v, e.dim)}` };
    case "normes":
      return { texte: [tx("Sous la racine de la norme de "), lx(uL), tx(" :")], latex: sommeCarresL(e.u, e.dim) };
    case "compAB":
      return { texte: [tx("Première composante :")], latex: `x_B-x_A=${nbL(e.B.x)}-${parN(e.A.x)}` };
    case "compCD":
      return { texte: [tx("Première composante :")], latex: `x_D-x_C=${nbL(e.D.x)}-${parN(e.C.x)}` };
    case "produitPoints":
      return { texte: [tx("Avec les composantes trouvées, écris les trois produits et additionne-les. N'oublie pas la troisième composante.")] };
    case "carre":
      return { texte: [tx("Les composantes de "), lx(AB), tx(" sont "), lx(colL(e.u, 3)), tx(".")] };
    case "t":
      return { texte: [tx("On obtient "), lx(`${nbL(e.k)}=t\\cdot ${nbL(norme2(e.u))}`), tx(". Isole t.")] };
    case "pointE":
      return { texte: [tx("Première coordonnée :")], latex: `x_E=x_A+t\\cdot x_{\\overrightarrow{AB}}` };
  }
}

export function messageIllisible(_e: E, p: PhasePC): string {
  if (p === "normes") return `Nombre non reconnu : écris une valeur exacte, par exemple 2√7 (ou 2sqrt(7)) ou 5.${FIN}`;
  if (p === "t" || p === "pointE") return `Nombre non reconnu : écris un nombre ou une fraction, par exemple −3, 5/7 ou 2,5.${FIN}`;
  return `Nombre non reconnu : écris un nombre entier, par exemple 12 ou −8.${FIN}`;
}

/* ------------------------------------------------------------------------------------------------
 * Vérification
 * ---------------------------------------------------------------------------------------------- */

const tVal = (e: E) => e.t[0] / e.t[1];

export function diagnostiquer(e: E, p: PhasePC, v: string[]): StatutVerification[] {
  switch (p) {
    case "produit":
    case "produitPoints":
      return [statutExact(v[0], scal(e.u, e.v))];
    case "normes":
      return [statutExact(v[0], norme(e.u)), statutExact(v[1], norme(e.v))];
    case "compAB":
      return statutsComposantes(v, e.u, 3);
    case "compCD":
      return statutsComposantes(v, e.v, 3);
    case "carre":
      return [statutExact(v[0], norme2(e.u))];
    case "t":
      return [statutExact(v[0], tVal(e))];
    case "pointE":
      return statutsComposantes(v, e.E, 3);
  }
}

export function approchee(e: E, p: PhasePC, v: string[]): string | null {
  if (p === "normes" && (estApprochee(v[0] ?? "", norme(e.u)) || estApprochee(v[1] ?? "", norme(e.v)))) return `C'est une valeur approchée : on demande la valeur exacte de la norme (avec une racine, par exemple 2√7).${FIN}`;
  if (p === "t" && estApprochee(v[0] ?? "", tVal(e))) return `C'est une valeur approchée : on demande la valeur exacte de t (une fraction, par exemple 5/7).${FIN}`;
  if (p === "pointE" && composantes(e.E, 3).some((c, i) => estApprochee(v[i] ?? "", c))) return `C'est une valeur approchée : on demande les coordonnées exactes (une fraction si besoin, par exemple 11/7).${FIN}`;
  return null;
}

const deuxPremiers = (a: ExercicePC["u"], b: ExercicePC["u"]) => a.x * b.x + a.y * b.y;

export function piege(e: E, p: PhasePC, v: string[]): Frag[] | null {
  const st = diagnostiquer(e, p, v);
  if (st.every((x) => x === "correct")) return null;
  const x = lireNombreV(v[0] ?? "");
  if (p === "produit" || p === "produitPoints") {
    if (x === null) return null;
    if (e.dim === 3 && proche(x, deuxPremiers(e.u, e.v))) return [tx("Tu as oublié le produit des troisièmes composantes.")];
    const somme = composantes(e.u, e.dim).reduce((s, c, i) => s + c + composantes(e.v, e.dim)[i], 0);
    if (proche(x, somme)) return [tx("On MULTIPLIE les composantes de même rang, puis on additionne les produits.")];
    if (proche(x, -scal(e.u, e.v))) return [tx("Vérifie les signes : le produit de deux nombres négatifs est positif.")];
    return null;
  }
  if (p === "normes") {
    const y = lireNombreV(v[1] ?? "");
    if ((x !== null && proche(x, norme2(e.u))) || (y !== null && proche(y, norme2(e.v)))) return [tx("C'est le carré de la norme : prends la racine carrée.")];
    return null;
  }
  if (p === "compAB" || p === "compCD") {
    const w = p === "compAB" ? e.u : e.v;
    const lus = v.map((t) => lireNombreV(t));
    if (lus.every((c, i) => c !== null && proche(c, -composantes(w, 3)[i]))) return [tx("Tu as calculé départ moins arrivée : c'est l'opposé. Fais arrivée moins départ.")];
    return null;
  }
  if (p === "carre") {
    if (x !== null && proche(x * x, norme2(e.u))) return [tx("On demande le carré scalaire, pas la norme : pas de racine.")];
    return null;
  }
  if (p === "t") {
    if (x !== null && proche(x, norme2(e.u) / e.k)) return [tx("La fraction est à l'envers : t = k divisé par le carré de la norme.")];
    return null;
  }
  const lus = v.map((t) => lireNombreV(t));
  const sansA = moins(e.E, e.A);
  if (lus.every((c, i) => c !== null && proche(c, composantes(sansA, 3)[i]))) return [tx("Ce sont les composantes de "), lx("\\overrightarrow{AE}"), tx(" : ajoute les coordonnées de A.")];
  return null;
}

/* ------------------------------------------------------------------------------------------------
 * Réponses
 * ---------------------------------------------------------------------------------------------- */

const tL = (e: E) => fracL(e.t[0], e.t[1]);
const coordL = (x: number) => {
  // E = A + t·AB : fractions de dénominateur 1, 2 ou 3.
  for (const q of [1, 2, 3]) if (Number.isInteger(Math.round(x * q * 1e9) / 1e9)) return fracL(Math.round(x * q), q);
  return nbL(x, 4);
};
export const pointEL = (e: E) => `E\\left(${coordL(e.E.x)}\\,;\\,${coordL(e.E.y)}\\,;\\,${coordL(e.E.z)}\\right)`;

export function reponse(e: E, p: PhasePC): Frag[] {
  switch (p) {
    case "produit":
      return [lx(`${uL}\\bullet ${vL}=${scal(e.u, e.v)}`)];
    case "normes":
      return [lx(`\\|${uL}\\|=${radL(racine(norme2(e.u)))}`), tx(" et "), lx(`\\|${vL}\\|=${radL(racine(norme2(e.v)))}`)];
    case "compAB":
      return [lx(`${AB}=${colL(e.u, 3)}`)];
    case "compCD":
      return [lx(`${CD}=${colL(e.v, 3)}`)];
    case "produitPoints":
      return [lx(`${AB}\\bullet ${CD}=${scal(e.u, e.v)}`)];
    case "carre":
      return [lx(`${AB}\\bullet ${AB}=${norme2(e.u)}`)];
    case "t":
      return [lx(`t=${tL(e)}`)];
    case "pointE":
      return [lx(pointEL(e))];
  }
}
export const recap = reponse;

export function reponseBreve(e: E): Frag[] {
  if (e.famille === "plan" || e.famille === "espace") return [...reponse(e, "produit"), tx(" ; "), ...reponse(e, "normes")];
  if (e.famille === "points") return reponse(e, "produitPoints");
  return [...reponse(e, "t"), tx(" ; "), lx(pointEL(e))];
}

export { coordL, tL, CD, AB, uL, vL };
export const normeL = (w: ExercicePC["u"]) => radL(racine(norme2(w)));
export { colL };
