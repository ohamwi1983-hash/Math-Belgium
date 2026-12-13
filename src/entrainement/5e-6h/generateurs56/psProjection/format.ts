import type { AideEcran, Frag, ModeEcran } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { StatutVerification } from "../../../5e-4h/moteur/statutVerification";
import { FIN, flecheL, lireNombreV, nbL, proche, statutExact } from "../communProduitScalaire";
import type { ExercicePP } from "./index";
import { noms } from "./index";

/** Couche C — textes et vérification de `56gen144` (produit scalaire par projection sur un quadrillage). */

type E = ExercicePP;
export type PhasePP = "projection" | "sens" | "produit";
export const phasesPP = (_e: E): PhasePP[] => ["projection", "sens", "produit"];

export const psL = () => `${flecheL("AB")}\\bullet ${flecheL("CD")}`;
const primeL = (n: string) => n.replace("′", "'");
export const projL = (e: E) => {
  const { p1, p2 } = noms(e);
  return `${primeL(p1)}${primeL(p2)}`;
};
const direction = (e: E) => (e.famille === "horizontal" ? "horizontal" : "vertical");

export function consigneGenerale(e: E): Frag[] {
  const { ref, obl } = noms(e);
  return [
    tx("Sur le quadrillage, les mailles carrées ont une unité de côté. Le vecteur "),
    lx(flecheL(ref)),
    tx(` est ${direction(e)}, le vecteur `),
    lx(flecheL(obl)),
    tx(" est oblique. On veut calculer "),
    lx(psL()),
    tx("."),
  ];
}

export function libelle(_e: E, p: PhasePP): string {
  return { projection: "La projection", sens: "Le sens", produit: "Le produit scalaire" }[p];
}

export function consigne(e: E, p: PhasePP): Frag[] {
  const { ref, obl, p1, p2 } = noms(e);
  if (p === "projection")
    return [tx(`Projette ${obl[0]} et ${obl[1]} orthogonalement sur la droite ${ref} : tu obtiens ${p1} et ${p2}. Calcule la longueur `), lx(`|${projL(e)}|`), tx(".")];
  if (p === "sens") return [tx("Les vecteurs "), lx(flecheL(ref)), tx(" et "), lx(`\\overrightarrow{${projL(e)}}`), tx(" sont-ils de même sens ou de sens contraires ?")];
  return [tx("Calcule le produit scalaire "), lx(psL()), tx(".")];
}

export const OPTIONS_SENS = [
  { id: "meme", texte: "De même sens" },
  { id: "contraire", texte: "De sens contraires" },
];

export function mode(e: E, p: PhasePP): ModeEcran {
  if (p === "sens") return { type: "choix", options: OPTIONS_SENS.map((o) => ({ id: o.id, fragments: [tx(o.texte)] })) };
  if (p === "projection") return { type: "champs", champs: [{ label: "Longueur de la projection", labelLatex: `|${projL(e)}|=`, placeholder: "ex : 13" }] };
  return { type: "champs", champs: [{ label: "Produit scalaire", labelLatex: `${psL()}=`, placeholder: "ex : −97" }] };
}
export const estChoix = (_e: E, p: PhasePP) => p === "sens";
export const bonneOption = (e: E, p: PhasePP) => (p === "sens" ? (e.memeSens ? "meme" : "contraire") : "");

export function aide1(e: E, p: PhasePP): AideEcran {
  const { ref, obl } = noms(e);
  if (p === "projection") return { texte: [tx(`Le projeté orthogonal d'un point sur une droite est le pied de la perpendiculaire à cette droite. La droite ${ref} suit une ligne du quadrillage : les perpendiculaires suivent les lignes de l'autre direction.`)] };
  if (p === "sens") return { texte: [tx("Compare les flèches : elles vont dans le même sens, ou en sens contraires, le long de la droite "), lx(ref), tx(".")] };
  return {
    texte: [tx("Propriété : le produit scalaire ne change pas quand on remplace "), lx(flecheL(obl)), tx(" par sa projection. Il vaut le produit des longueurs, avec le signe « − » si les sens sont contraires :")],
    latex: ref === "AB" ? `${psL()}=${flecheL("AB")}\\bullet\\overrightarrow{${projL(e)}}` : `${psL()}=\\overrightarrow{${projL(e)}}\\bullet ${flecheL("CD")}`,
  };
}

export function aide2(e: E, p: PhasePP): AideEcran | null {
  const { obl } = noms(e);
  if (p === "projection") return { texte: [tx(`Compte les carreaux ${e.famille === "horizontal" ? "horizontaux" : "verticaux"} entre ${obl[0]} et ${obl[1]} : c'est la longueur de la projection (l'autre direction ne compte pas).`)] };
  if (p === "sens") return { texte: [tx(`Regarde si ${obl[1]} est ${e.famille === "horizontal" ? "plus à droite ou plus à gauche" : "plus haut ou plus bas"} que ${obl[0]}, et dans quel sens va le vecteur de référence.`)] };
  return { texte: [tx("Longueur du vecteur de référence : compte ses carreaux. Multiplie par la longueur de la projection, puis mets le signe selon le sens.")] };
}

export function messageIllisible(_e: E, p: PhasePP): string {
  if (p === "sens") return "";
  return `Nombre non reconnu : écris un nombre entier, par exemple 12 ou −8.${FIN}`;
}

export function diagnostiquer(e: E, p: PhasePP, v: string[]): StatutVerification[] {
  const t = v[0] ?? "";
  if (p === "sens") return [t === (e.memeSens ? "meme" : "contraire") ? "correct" : "not_equivalent"];
  if (p === "projection") {
    const x = lireNombreV(t);
    if (x === null) return ["parse_error"];
    return [proche(Math.abs(x), e.lProj) && x > 0 ? "correct" : "not_equivalent"];
  }
  return [statutExact(t, e.produit)];
}

export function piege(e: E, p: PhasePP, v: string[]): Frag[] | null {
  if (diagnostiquer(e, p, v).every((x) => x === "correct")) return null;
  const t = v[0] ?? "";
  const { obl } = noms(e);
  const o = e.points[obl[1] as "A"];
  const o0 = e.points[obl[0] as "A"];
  const autre = e.famille === "horizontal" ? Math.abs(o.y - o0.y) : Math.abs(o.x - o0.x);
  const longueurObl = Math.hypot(o.x - o0.x, o.y - o0.y);
  if (p === "sens") return [tx(e.memeSens ? "Les deux flèches vont dans le même sens le long de la droite." : "Les deux flèches vont en sens contraires : le produit scalaire sera négatif.")];
  const x = lireNombreV(t);
  if (x === null) return null;
  if (p === "projection") {
    if (x < 0) return [tx("Une longueur est toujours positive : le sens se règle à l'écran suivant.")];
    if (proche(x, autre)) return [tx("Tu as compté les carreaux dans l'autre direction : seule la direction de la droite de référence compte.")];
    if (proche(x, longueurObl)) return [tx("C'est la longueur du vecteur oblique lui-même, pas celle de sa projection.")];
    if (proche(x, e.lRef)) return [tx("C'est la longueur du vecteur de référence : on projette l'autre vecteur.")];
    return null;
  }
  if (proche(x, -e.produit)) return [tx("Attention au signe : regarde si les deux vecteurs sont de même sens.")];
  if (proche(Math.abs(x), e.lRef * autre)) return [tx("Tu as utilisé l'autre composante du vecteur oblique : utilise sa projection.")];
  if (proche(Math.abs(x), e.lRef * longueurObl)) return [tx("Tu as multiplié les longueurs des deux vecteurs : il faut d'abord projeter le vecteur oblique.")];
  return null;
}

export function reponse(e: E, p: PhasePP): Frag[] {
  const { ref } = noms(e);
  if (p === "projection") return [lx(`|${projL(e)}|=${e.lProj}`)];
  if (p === "sens") return [tx(e.memeSens ? "De même sens." : "De sens contraires."), tx(" ("), lx(flecheL(ref)), tx(" et "), lx(`\\overrightarrow{${projL(e)}}`), tx(")")];
  return [lx(`${psL()}=${nbL(e.produit)}`)];
}
export function recap(e: E, p: PhasePP): Frag[] {
  if (p === "projection") return [lx(`|${projL(e)}|=${e.lProj}`)];
  if (p === "sens") return [tx(e.memeSens ? "même sens" : "sens contraires")];
  return [lx(`${psL()}=${nbL(e.produit)}`)];
}
export const reponseBreve = (e: E): Frag[] => [lx(`${psL()}=${nbL(e.produit)}`)];
