import type { AideEcran, Frag, ModeEcran } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { StatutVerification } from "../../../5e-4h/moteur/statutVerification";
import { fracL } from "../../commun56/lecture56";
import { FIN, arrL, cosDeg, degDeCos, estApprochee, flecheL, lireNombreV, nbL, proche, radL, statutArrondi, statutExact } from "../communProduitScalaire";
import type { ExercicePD } from "./index";

/**
 * Couche C — textes et vérification de `56gen143` (définition du produit scalaire). Notation du manuel : u⃗ • v⃗ (le point
 * épais distingue le produit scalaire du produit par un réel).
 */

type E = ExercicePD;
export type PhasePD = "signe" | "produit" | "cos" | "theta";
export const phasesPD = (e: E): PhasePD[] => (e.famille === "remarquable" || e.famille === "quelconque" ? ["signe", "produit"] : ["cos", "theta"]);

const estAB = (e: E) => e.noms[0] === "AB";
export const uL = (e: E) => flecheL(e.noms[0]);
export const vL = (e: E) => flecheL(e.noms[1]);
export const psL = (e: E) => `${uL(e)}\\bullet ${vL(e)}`;
export const nuL = (e: E) => `\\|${uL(e)}\\|`;
export const nvL = (e: E) => `\\|${vL(e)}\\|`;
/** Nom de l'angle : « θ » ou « \widehat{BAC} ». */
export const angleL = (e: E) => (estAB(e) ? "\\widehat{BAC}" : "\\theta");
export const cosVrai = (e: E) => e.produit / (e.nu * e.nv);

export const VALEUR_IMPOSSIBLE = "nexiste";

/* ------------------------------------------------------------------------------------------------
 * Énoncé
 * ---------------------------------------------------------------------------------------------- */

export function consigneGenerale(e: E): Frag[] {
  const normes = [lx(`{${nuL(e)}=${nbL(e.nu, 1)}}`), tx(", "), lx(`{${nvL(e)}=${nbL(e.nv, 1)}}`)];
  if (e.famille === "remarquable" || e.famille === "quelconque") {
    const angle = estAB(e) ? [tx(" et "), lx(`{\\widehat{BAC}=${e.theta}^\\circ}`), tx(".")] : [tx(" et l'angle entre "), lx(uL(e)), tx(" et "), lx(vL(e)), tx(" vaut "), lx(`{\\theta=${e.theta}^\\circ}`), tx(".")];
    return [tx("On donne "), ...normes, ...angle];
  }
  return [tx("On donne "), ...normes, tx(" et "), lx(`{${psL(e)}=${nbL(e.produit)}}`), tx(estAB(e) ? "." : `. On note θ l'angle entre les deux vecteurs.`)];
}

export function libelle(_e: E, p: PhasePD): string {
  return { signe: "Le signe", produit: "Le produit scalaire", cos: "Le cosinus de l'angle", theta: "L'angle" }[p];
}

export function consigne(e: E, p: PhasePD): Frag[] {
  switch (p) {
    case "signe":
      return [tx("Sans calculer, dis si le produit scalaire "), lx(psL(e)), tx(" est positif, négatif ou nul.")];
    case "produit":
      return [tx("Calcule le produit scalaire "), lx(psL(e)), tx(e.famille === "remarquable" ? " (valeur exacte)." : " (arrondis au centième).")];
    case "cos":
      return [tx("Calcule "), lx(`\\cos ${angleL(e)}`), tx(" (valeur exacte : une fraction).")];
    case "theta":
      return [tx("Calcule l'angle "), lx(angleL(e)), tx(" en degrés, s'il existe (arrondis au dixième).")];
  }
}

export const OPTIONS_SIGNE = [
  { id: "positif", texte: "Positif" },
  { id: "negatif", texte: "Négatif" },
  { id: "nul", texte: "Nul" },
];

export function signeAttendu(e: E): "positif" | "negatif" | "nul" {
  const t = e.theta ?? 0;
  return Math.abs(t - 90) < 1e-9 ? "nul" : t < 90 ? "positif" : "negatif";
}

export function mode(e: E, p: PhasePD): ModeEcran {
  if (p === "signe") return { type: "choix", options: OPTIONS_SIGNE.map((o) => ({ id: o.id, fragments: [tx(o.texte)] })) };
  if (p === "produit")
    return {
      type: "champs",
      champs: [{ label: "Produit scalaire", labelLatex: `${psL(e)}=`, placeholder: e.famille === "remarquable" ? "ex : 7√3/4 ou 7sqrt(3)/4" : "ex : −123,45" }],
    };
  if (p === "cos") return { type: "champs", champs: [{ label: "Cosinus", labelLatex: `\\cos ${angleL(e)}=`, placeholder: "ex : 11/13" }] };
  return {
    type: "champs",
    champs: [{ label: "Angle", labelLatex: `${angleL(e)}\\ (\\text{en degrés})=`, placeholder: "ex : 0,4", saisie: { type: "existence", valeur: VALEUR_IMPOSSIBLE, nExistePas: "L'angle n'existe pas", existe: "L'angle existe" } }],
  };
}

export const estChoix = (_e: E, p: PhasePD) => p === "signe";
export const bonneOption = (e: E, p: PhasePD) => (p === "signe" ? signeAttendu(e) : "");

/* ------------------------------------------------------------------------------------------------
 * Aides
 * ---------------------------------------------------------------------------------------------- */

export function aide1(e: E, p: PhasePD): AideEcran {
  switch (p) {
    case "signe":
      return { texte: [tx("Les normes sont positives : le signe du produit scalaire est celui de "), lx("\\cos\\theta"), tx(". Regarde si l'angle est aigu, droit ou obtus.")] };
    case "produit":
      return { texte: [tx("Utilise la définition :")], latex: `${psL(e)}=${nuL(e)}\\cdot ${nvL(e)}\\cdot\\cos ${angleL(e)}` };
    case "cos":
      return { texte: [tx("Isole le cosinus dans la définition :")], latex: `\\cos ${angleL(e)}=\\dfrac{${psL(e)}}{${nuL(e)}\\cdot ${nvL(e)}}` };
    case "theta":
      return { texte: [tx("Un cosinus est toujours compris entre −1 et 1. Si c'est le cas, l'angle est "), lx(`\\arccos`), tx(" du cosinus trouvé (calculatrice en degrés).")] };
  }
}

export function aide2(e: E, p: PhasePD): AideEcran | null {
  const t = e.theta ?? 0;
  switch (p) {
    case "signe":
      return { texte: [tx(`L'angle vaut ${e.theta}°. Un angle est aigu s'il est plus petit que 90°, obtus s'il est plus grand.`)] };
    case "produit":
      return e.famille === "remarquable"
        ? { texte: [tx("Produit des normes : "), lx(`${nbL(e.nu)}\\cdot ${nbL(e.nv)}=${nbL(e.nu * e.nv)}`), tx(". Cherche ensuite la valeur exacte de "), lx(`\\cos ${t}^\\circ`), tx(" (cercle trigonométrique).")] }
        : { texte: [tx("Produit des normes : "), lx(`${nbL(e.nu, 1)}\\cdot ${nbL(e.nv, 1)}=${nbL(e.nu * e.nv, 2)}`), tx(". Multiplie par "), lx(`\\cos ${t}^\\circ`), tx(" (calculatrice en degrés), puis arrondis.")] };
    case "cos":
      return { texte: [tx("Produit des normes : "), lx(`${nbL(e.nu)}\\cdot ${nbL(e.nv)}=${nbL(e.nu * e.nv)}`), tx(". Écris la fraction et simplifie-la.")] };
    case "theta":
      return { texte: [tx("Compare le cosinus trouvé à −1 et à 1. S'il est dans cet intervalle, la touche cos⁻¹ de la calculatrice (en degrés) donne l'angle entre 0° et 180°.")] };
  }
}

export function messageIllisible(_e: E, p: PhasePD): string {
  if (p === "signe") return "";
  if (p === "produit") return `Nombre non reconnu : écris un nombre, par exemple −3,25, 7/2 ou 5√3/2 (ou 5sqrt(3)/2).${FIN}`;
  if (p === "cos") return `Nombre non reconnu : écris une fraction, par exemple 11/13 ou −2/3.${FIN}`;
  return `Nombre non reconnu : écris un angle en degrés, par exemple 135 ou 47,5 (le symbole ° est facultatif).${FIN}`;
}

/* ------------------------------------------------------------------------------------------------
 * Vérification
 * ---------------------------------------------------------------------------------------------- */

export function diagnostiquer(e: E, p: PhasePD, v: string[]): StatutVerification[] {
  const t = v[0] ?? "";
  switch (p) {
    case "signe":
      return [t === signeAttendu(e) ? "correct" : "not_equivalent"];
    case "produit":
      return [e.famille === "remarquable" ? statutExact(t, e.produit) : statutArrondi(t, e.produit, 2)];
    case "cos":
      return [statutExact(t, cosVrai(e))];
    case "theta":
      if (t === VALEUR_IMPOSSIBLE) return [e.theta === null ? "correct" : "not_equivalent"];
      if (lireNombreV(t) === null) return ["parse_error"];
      return [e.theta === null ? "not_equivalent" : statutArrondi(t, e.theta, 1)];
  }
}

export function approchee(e: E, p: PhasePD, v: string[]): string | null {
  const t = v[0] ?? "";
  if (p === "produit" && e.famille === "remarquable" && estApprochee(t, e.produit)) return `C'est une valeur approchée : on demande la valeur exacte (avec une racine si besoin, par exemple 5√3/2).${FIN}`;
  if (p === "cos" && estApprochee(t, cosVrai(e))) return `C'est une valeur approchée : on demande la valeur exacte du cosinus, une fraction (par exemple 11/13).${FIN}`;
  return null;
}

export function piege(e: E, p: PhasePD, v: string[]): Frag[] | null {
  if (diagnostiquer(e, p, v).every((x) => x === "correct")) return null;
  const t = v[0] ?? "";
  if (p === "signe") {
    const s = signeAttendu(e);
    if (s === "negatif") return [tx("L'angle est obtus : son cosinus est négatif.")];
    if (s === "positif") return [tx("L'angle est aigu : son cosinus est positif.")];
    return [tx("L'angle est droit : son cosinus vaut 0.")];
  }
  if (p === "theta") {
    if (t === VALEUR_IMPOSSIBLE) return [tx("Le cosinus trouvé est compris entre −1 et 1 : l'angle existe.")];
    if (e.theta === null) return [tx("Le cosinus trouvé n'est pas compris entre −1 et 1 : aucun angle n'a ce cosinus.")];
    const x = lireNombreV(t);
    if (x === null) return null;
    const rad = (e.theta * Math.PI) / 180;
    if (Math.abs(x - rad) < 0.06) return [tx("C'est l'angle en radians : règle la calculatrice en degrés.")];
    if (Math.abs(x - (180 - e.theta)) < 0.06) return [tx("Regarde le signe du cosinus : un cosinus négatif donne un angle obtus.")];
    if (Math.abs(x - degDeCos(Math.max(-1, Math.min(1, e.produit)))) < 0.06 && Math.abs(e.produit) <= 1) return [tx("Divise d'abord par le produit des normes.")];
    return null;
  }
  const x = lireNombreV(t);
  if (x === null) return null;
  if (p === "cos") {
    if (proche(x, e.produit)) return [tx("Divise le produit scalaire par le produit des normes.")];
    if (proche(x, (e.nu * e.nv) / e.produit)) return [tx("La fraction est à l'envers : le produit des normes va au dénominateur.")];
    return null;
  }
  const th = e.theta ?? 0;
  const tol = (y: number) => (e.famille === "remarquable" ? proche(x, y) : Math.abs(x - y) <= 0.0051);
  const nn = e.nu * e.nv;
  if (Math.abs(e.produit) > 1e-9 && tol(-e.produit)) return [tx("Attention au signe : regarde si l'angle est aigu ou obtus.")];
  if (tol(nn) && Math.abs(th) > 1e-9) return [tx("Tu as oublié le cosinus de l'angle.")];
  if (tol(nn * Math.sin((th * Math.PI) / 180))) return [tx("Tu as pris le sinus : la définition utilise le cosinus de l'angle.")];
  if (tol(nn * Math.cos(th))) return [tx("Ta calculatrice est en radians : règle-la en degrés.")];
  if (e.famille === "quelconque" && Math.abs(x - e.produit) < 0.06) return [tx("Garde plus de décimales pendant le calcul et arrondis au centième à la fin.")];
  return null;
}

/* ------------------------------------------------------------------------------------------------
 * Réponses
 * ---------------------------------------------------------------------------------------------- */

export const valeurProduitL = (e: E) => (e.famille === "remarquable" ? `${psL(e)}=${radL(e.produitExact!)}` : `${psL(e)}\\approx ${arrL(e.produit, 2)}`);
export const cosL = (e: E) => `\\cos ${angleL(e)}=${fracL(e.produit, e.nu * e.nv)}`;
export const thetaL = (e: E) => `${angleL(e)}\\approx ${arrL(e.theta!, 1)}^\\circ`;

export function reponse(e: E, p: PhasePD): Frag[] {
  switch (p) {
    case "signe": {
      const s = signeAttendu(e);
      return [tx(s === "positif" ? `Positif : l'angle de ${e.theta}° est aigu.` : s === "negatif" ? `Négatif : l'angle de ${e.theta}° est obtus.` : "Nul : l'angle est droit.")];
    }
    case "produit":
      return [lx(valeurProduitL(e))];
    case "cos":
      return [lx(cosL(e))];
    case "theta":
      return e.theta === null ? [tx("L'angle n'existe pas : un cosinus est compris entre −1 et 1, et "), lx(`|${psL(e)}|>${nuL(e)}\\cdot ${nvL(e)}`), tx(".")] : [lx(thetaL(e))];
  }
}

export function recap(e: E, p: PhasePD): Frag[] {
  switch (p) {
    case "signe":
      return [tx({ positif: "positif", negatif: "négatif", nul: "nul" }[signeAttendu(e)])];
    case "produit":
      return [lx(valeurProduitL(e))];
    case "cos":
      return [lx(cosL(e))];
    case "theta":
      return e.theta === null ? [tx("l'angle n'existe pas")] : [lx(thetaL(e))];
  }
}

export function reponseBreve(e: E): Frag[] {
  if (e.famille === "remarquable" || e.famille === "quelconque") return [lx(valeurProduitL(e))];
  return [lx(cosL(e)), tx(" ; "), ...reponse(e, "theta")];
}

export const cosThetaL = (e: E) => `\\cos ${e.theta}^\\circ`;
export const cosApproche = (e: E) => cosDeg(e.theta ?? 0);
