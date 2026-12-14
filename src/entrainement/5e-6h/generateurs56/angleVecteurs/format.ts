import type { AideEcran, Frag, ModeEcran } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { StatutVerification } from "../../../5e-4h/moteur/statutVerification";
import { FIN, arrL, colL, estApprochee, flecheL, lireNombreV, norme, norme2, pointL, proche, racine, radL, scal, sommeCarresL, sommeProduitsL, statutArrondi, statutExact, vecColL } from "../communProduitScalaire";
import type { ExerciceAV } from "./index";

/** Couche C — textes et vérification de `56gen147` (angle entre deux vecteurs par le produit scalaire). */

type E = ExerciceAV;
export type PhaseAV = "produit" | "normes" | "angle";
export const phasesAV = (_e: E): PhaseAV[] => ["produit", "normes", "angle"];

export const uL = (e: E) => flecheL(e.noms[0]);
export const vL = (e: E) => flecheL(e.noms[1]);
export const psL = (e: E) => `${uL(e)}\\bullet ${vL(e)}`;
export const angleL = (e: E) => (e.famille === "triangle" ? `\\widehat{${e.noms[0][1]}${e.sommet}${e.noms[1][1]}}` : "\\theta");
export const normeL = (w: E["u"]) => radL(racine(norme2(w)));

export function consigneGenerale(e: E): Frag[] {
  if (e.famille === "triangle") {
    const P = e.points!;
    return [tx("Dans un repère orthonormé de l'espace, on donne le triangle de sommets "), lx(pointL("A", P.A, 3)), tx(", "), lx(pointL("B", P.B, 3)), tx(" et "), lx(pointL("C", P.C, 3)), tx(`. On cherche l'angle de ce triangle au sommet ${e.sommet}.`)];
  }
  return [tx(`Dans un repère orthonormé ${e.dim === 2 ? "du plan" : "de l'espace"}, on donne `), lx(vecColL("u", e.u, e.dim)), tx(" et "), lx(vecColL("v", e.v, e.dim)), tx(". On note θ l'angle entre ces deux vecteurs.")];
}

export function libelle(_e: E, p: PhaseAV): string {
  return { produit: "Le produit scalaire", normes: "Les normes", angle: "L'angle" }[p];
}

export function consigne(e: E, p: PhaseAV): Frag[] {
  if (p === "produit") return [tx("Calcule le produit scalaire "), lx(psL(e)), tx(".")];
  if (p === "normes") return [tx("Calcule les normes "), lx(`\\|${uL(e)}\\|`), tx(" et "), lx(`\\|${vL(e)}\\|`), tx(" (valeurs exactes).")];
  return [tx("Calcule l'angle "), lx(angleL(e)), tx(" en degrés (arrondis au dixième).")];
}

export function mode(e: E, p: PhaseAV): ModeEcran {
  if (p === "produit") return { type: "champs", champs: [{ label: "Produit scalaire", labelLatex: `${psL(e)}=`, placeholder: "ex : −213" }] };
  if (p === "normes")
    return {
      type: "champs",
      champs: [
        { label: `Norme de ${e.noms[0]}`, labelLatex: `\\|${uL(e)}\\|=`, placeholder: "ex : 2√7 ou 2sqrt(7)" },
        { label: `Norme de ${e.noms[1]}`, labelLatex: `\\|${vL(e)}\\|=`, placeholder: "ex : 2√7 ou 2sqrt(7)" },
      ],
    };
  return { type: "champs", champs: [{ label: "Angle", labelLatex: `${angleL(e)}\\ (\\text{en degrés})=`, placeholder: "ex : 0,4" }] };
}

export function aide1(e: E, p: PhaseAV): AideEcran {
  if (p === "produit")
    return e.famille === "triangle"
      ? { texte: [tx(`L'angle au sommet ${e.sommet} est l'angle entre les vecteurs qui PARTENT de ${e.sommet} : calcule leurs composantes (arrivée moins départ), puis leur produit scalaire.`)] }
      : { texte: [tx("Dans un repère orthonormé, on multiplie les composantes de même rang, puis on additionne.")] };
  if (p === "normes") return { texte: [tx("La norme est la racine carrée de la somme des carrés des composantes.")] };
  return { texte: [tx("Isole le cosinus dans la définition, puis utilise cos⁻¹ (calculatrice en degrés) :")], latex: `\\cos ${angleL(e)}=\\dfrac{${psL(e)}}{\\|${uL(e)}\\|\\cdot\\|${vL(e)}\\|}` };
}

export function aide2(e: E, p: PhaseAV): AideEcran | null {
  if (p === "produit") {
    if (e.famille === "triangle") return { texte: [tx("Composantes : "), lx(`${uL(e)}=${colL(e.u, 3)}`), tx(" et "), lx(`${vL(e)}=${colL(e.v, 3)}`), tx(".")] };
    return { texte: [tx("Écris les produits :")], latex: sommeProduitsL(e.u, e.v, e.dim) };
  }
  if (p === "normes") return { texte: [tx("Sous la racine de la première norme :")], latex: sommeCarresL(e.u, e.dim) };
  return { texte: [tx("Calcule "), lx(`\\dfrac{${scal(e.u, e.v)}}{${normeL(e.u)}\\cdot ${normeL(e.v)}}`), tx(", puis cos⁻¹ de ce nombre. Le produit scalaire est "), tx(scal(e.u, e.v) < 0 ? "négatif : l'angle est obtus." : "positif : l'angle est aigu.")] };
}

export function messageIllisible(_e: E, p: PhaseAV): string {
  if (p === "produit") return `Nombre non reconnu : écris un nombre entier, par exemple 12 ou −8.${FIN}`;
  if (p === "normes") return `Nombre non reconnu : écris une valeur exacte, par exemple 2√7 (ou 2sqrt(7)) ou 5.${FIN}`;
  return `Nombre non reconnu : écris un angle en degrés, par exemple 135 ou 47,5 (le symbole ° est facultatif).${FIN}`;
}

export function diagnostiquer(e: E, p: PhaseAV, v: string[]): StatutVerification[] {
  if (p === "produit") return [statutExact(v[0], scal(e.u, e.v))];
  if (p === "normes") return [statutExact(v[0], norme(e.u)), statutExact(v[1], norme(e.v))];
  return [statutArrondi(v[0], e.theta, 1)];
}

export function approchee(e: E, p: PhaseAV, v: string[]): string | null {
  if (p === "normes" && (estApprochee(v[0] ?? "", norme(e.u)) || estApprochee(v[1] ?? "", norme(e.v)))) return `C'est une valeur approchée : on demande la valeur exacte de la norme (avec une racine, par exemple 2√7).${FIN}`;
  return null;
}

export function piege(e: E, p: PhaseAV, v: string[]): Frag[] | null {
  if (diagnostiquer(e, p, v).every((x) => x === "correct")) return null;
  const x = lireNombreV(v[0] ?? "");
  if (x === null) return null;
  const ps = scal(e.u, e.v);
  if (p === "produit") {
    if (e.dim === 3 && proche(x, e.u.x * e.v.x + e.u.y * e.v.y)) return [tx("Tu as oublié le produit des troisièmes composantes.")];
    if (proche(x, -ps)) return [tx(e.famille === "triangle" ? "Un des deux vecteurs est à l'envers : les deux vecteurs doivent PARTIR du sommet de l'angle." : "Vérifie les signes des produits.")];
    return null;
  }
  if (p === "normes") {
    const y = lireNombreV(v[1] ?? "");
    if (proche(x, norme2(e.u)) || (y !== null && proche(y, norme2(e.v)))) return [tx("C'est le carré de la norme : prends la racine carrée.")];
    return null;
  }
  const rad = (e.theta * Math.PI) / 180;
  if (Math.abs(x - rad) < 0.06) return [tx("C'est l'angle en radians : règle la calculatrice en degrés.")];
  if (Math.abs(x - (180 - e.theta)) < 0.06) return [tx("Regarde le signe du produit scalaire : il donne un angle aigu ou obtus.")];
  return null;
}

export function reponse(e: E, p: PhaseAV): Frag[] {
  if (p === "produit") return [lx(`${psL(e)}=${scal(e.u, e.v)}`)];
  if (p === "normes") return [lx(`\\|${uL(e)}\\|=${normeL(e.u)}`), tx(" et "), lx(`\\|${vL(e)}\\|=${normeL(e.v)}`)];
  return [lx(`${angleL(e)}\\approx ${arrL(e.theta, 1)}^\\circ`)];
}
export const recap = reponse;
export const reponseBreve = (e: E): Frag[] => reponse(e, "angle");
