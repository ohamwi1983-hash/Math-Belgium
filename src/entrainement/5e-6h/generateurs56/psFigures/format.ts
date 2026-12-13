import type { AideEcran, Frag, ModeEcran } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lireNomsDesignation, lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { StatutVerification } from "../../../5e-4h/moteur/statutVerification";
import { fracL } from "../../commun56/lecture56";
import { COS_REMARQUABLE, FIN, estApprochee, flecheL, lireNombreV, proche, rad, radL, radProduit, radValeur, statutExact } from "../communProduitScalaire";
import type { ExercicePF } from "./index";
import { SOLIDES, coefficient, longueur2, ps3, valeur, vecteur } from "./index";

/** Couche C — textes et vérification de `56gen145` (produit scalaire dans un triangle équilatéral, un cube, un tétraèdre). */

type E = ExercicePF;
export type PhasePF = "angle" | "pied" | "valeur";
export const phasesPF = (e: E): PhasePF[] => [e.gabarit.pied ? "pied" : "angle", "valeur"];

const g = (e: E) => e.gabarit;
/** Les deux vecteurs dans l'ordre d'écriture. */
export const ordre = (e: E): [string, string] => (e.inverse ? [g(e).v, g(e).u] : [g(e).u, g(e).v]);
export const psL = (e: E) => {
  const [x, y] = ordre(e);
  return `${flecheL(x)}\\bullet ${flecheL(y)}`;
};
export const valeurL = (e: E) => {
  const [p, q] = coefficient(e.famille, g(e));
  return fracL(p * e.a * e.a, q);
};
/** Longueur exacte d'un vecteur de la figure, avec l'arête donnée. */
export function longueurRad(e: E, n: string) {
  const [p, q] = longueur2(e.famille, n);
  return radProduit(rad(e.a), rad(1, q, p * q));
}
const cote = (e: E) => (e.famille === "triangle" ? "côté" : "arête");

export function consigneGenerale(e: E): Frag[] {
  return [tx(`On considère ${SOLIDES[e.famille].description}. Son ${cote(e)} mesure `), lx(`${e.a}`), tx(".")];
}

export function libelle(_e: E, p: PhasePF): string {
  return { angle: "L'angle", pied: "Le projeté orthogonal", valeur: "Le produit scalaire" }[p];
}

export function consigne(e: E, p: PhasePF): Frag[] {
  const [x, y] = ordre(e);
  if (p === "angle") return [tx("Détermine l'angle θ entre les vecteurs "), lx(flecheL(x)), tx(" et "), lx(flecheL(y)), tx(" (en degrés).")];
  if (p === "pied") return [tx(`Désigne le projeté orthogonal de ${g(e).v[1]} sur la droite ${g(e).u}.`)];
  return [tx("Calcule le produit scalaire "), lx(psL(e)), tx(" (valeur exacte).")];
}

export function mode(e: E, p: PhasePF): ModeEcran {
  if (p === "angle") return { type: "champs", champs: [{ label: "Angle", labelLatex: "\\theta\\ (\\text{en degrés})=", placeholder: "ex : 75" }] };
  if (p === "pied") return { type: "champs", champs: [{ label: "Projeté orthogonal", labelLatex: "\\text{projeté}=", placeholder: `ex : ${e.exemplePied}`, saisie: { type: "sommets", nature: "point", figure: e.touchable } }] };
  return { type: "champs", champs: [{ label: "Produit scalaire", labelLatex: `${psL(e)}=`, placeholder: "ex : 7/3" }] };
}

/* ------------------------------------------------------------------------------------------------
 * Aides
 * ---------------------------------------------------------------------------------------------- */

export function aide1(e: E, p: PhasePF): AideEcran {
  if (p === "angle") return { texte: [tx("L'angle entre deux vecteurs se lit quand ils partent du même point. Sinon, remplace l'un d'eux par un vecteur égal de la figure (même direction, même sens, même longueur).")] };
  if (p === "pied") return { texte: [tx(`Le projeté orthogonal de ${g(e).v[1]} sur la droite ${g(e).u} est le point de cette droite tel que le segment qui le joint à ${g(e).v[1]} est perpendiculaire à la droite.`)] };
  if (g(e).pied) return { texte: [tx("Produit scalaire et projection orthogonale :")], latex: `${flecheL(g(e).u)}\\bullet ${flecheL(g(e).v)}=${flecheL(g(e).u)}\\bullet ${flecheL(g(e).u[0] + g(e).pied)}` };
  return { texte: [tx("Définition :")], latex: `${psL(e)}=\\|${flecheL(ordre(e)[0])}\\|\\cdot\\|${flecheL(ordre(e)[1])}\\|\\cdot\\cos\\theta` };
}

export function aide2(e: E, p: PhasePF): AideEcran | null {
  const G = g(e);
  if (p === "angle") {
    if (G.egal) return { texte: [tx("Dans la figure, "), lx(`${flecheL(G.egal[0])}=${flecheL(G.egal[1])}`), tx(". Lis l'angle entre les deux vecteurs qui partent alors du même point.")] };
    return { texte: [tx(G.indice ?? "Ramène les deux vecteurs à un même point et regarde le sens des flèches.")] };
  }
  if (p === "pied") {
    const z = G.v[1];
    return { texte: [tx(`Cherche, parmi les points nommés de la droite ${G.u}, celui qui forme avec ${z} un segment perpendiculaire à ${G.u} : une arête perpendiculaire à une face, une hauteur d'un triangle équilatéral (elle tombe au milieu du côté), une médiane.`)] };
  }
  const [x, y] = ordre(e);
  if (G.pied) {
    const h = G.u[0] + G.pied;
    return { texte: [tx("Longueurs : "), lx(`|${G.u}|=${radL(longueurRad(e, G.u))}`), tx(" et "), lx(`|${h}|=${radL(longueurRad(e, h))}`), tx(". Le signe dépend du sens des deux vecteurs.")] };
  }
  return { texte: [tx("Longueurs : "), lx(`\\|${flecheL(x)}\\|=${radL(longueurRad(e, x))}`), tx(" et "), lx(`\\|${flecheL(y)}\\|=${radL(longueurRad(e, y))}`), tx(`. Multiplie par le cosinus de ${G.angle}° (valeur exacte).`)] };
}

export function messageIllisible(e: E, p: PhasePF): string {
  if (p === "angle") return `Nombre non reconnu : écris un angle en degrés, par exemple 135 ou 47,5 (le symbole ° est facultatif).${FIN}`;
  if (p === "pied") return `Point non reconnu : touche un point de la figure, ou écris son nom, par exemple ${e.exemplePied}.${FIN}`;
  return `Nombre non reconnu : écris une valeur exacte, par exemple 7/3, −4 ou 2,5.${FIN}`;
}

/* ------------------------------------------------------------------------------------------------
 * Vérification
 * ---------------------------------------------------------------------------------------------- */

function lirePoint(e: E, t: string): string | null {
  const n = lireNomsDesignation(t ?? "");
  if (!n || n.length !== 1 || !SOLIDES[e.famille].points[n[0]]) return null;
  return n[0];
}

export function diagnostiquer(e: E, p: PhasePF, v: string[]): StatutVerification[] {
  const t = v[0] ?? "";
  if (p === "angle") {
    const x = lireNombreV(t);
    if (x === null) return ["parse_error"];
    return [Math.abs(x - g(e).angle!) < 1e-6 ? "correct" : "not_equivalent"];
  }
  if (p === "pied") {
    const n = lirePoint(e, t);
    if (!n) return ["parse_error"];
    return [n === g(e).pied ? "correct" : "not_equivalent"];
  }
  return [statutExact(t, valeur(e))];
}

export function approchee(e: E, p: PhasePF, v: string[]): string | null {
  if (p !== "valeur" || !estApprochee(v[0] ?? "", valeur(e))) return null;
  return `C'est une valeur approchée : on demande la valeur exacte (une fraction, par exemple 7/3).${FIN}`;
}

export function piege(e: E, p: PhasePF, v: string[]): Frag[] | null {
  if (diagnostiquer(e, p, v).every((x) => x === "correct")) return null;
  const G = g(e);
  const t = v[0] ?? "";
  if (p === "angle") {
    const x = lireNombreV(t);
    if (x === null) return null;
    if (Math.abs(x - (180 - G.angle!)) < 1e-6) return [tx("C'est l'angle supplémentaire : regarde le SENS des flèches après les avoir fait partir du même point.")];
    return null;
  }
  if (p === "pied") {
    const n = lirePoint(e, t);
    if (!n) return null;
    const pts = SOLIDES[e.famille].points;
    const X = pts[G.u[0]];
    const d = vecteur(e.famille, G.u);
    const w = { x: pts[n].x - X.x, y: pts[n].y - X.y, z: pts[n].z - X.z };
    const c = { x: d.y * w.z - d.z * w.y, y: d.z * w.x - d.x * w.z, z: d.x * w.y - d.y * w.x };
    if (Math.hypot(c.x, c.y, c.z) > 1e-9) return [tx(`Le point ${n} n'est pas sur la droite ${G.u}.`)];
    if (n === G.v[1]) return [tx("On cherche un point de la droite, pas le point qu'on projette.")];
    return [tx(`Le segment [${G.v[1]}${n}] n'est pas perpendiculaire à la droite ${G.u}.`)];
  }
  const x = lireNombreV(t);
  if (x === null) return null;
  const val = valeur(e);
  if (Math.abs(val) > 1e-9 && proche(x, -val)) return [tx("Attention au signe : regarde si l'angle est obtus, ou si les deux vecteurs sont de sens contraires.")];
  if (Math.abs(val) > 1e-9 && proche(x, val / e.a)) return [tx("Les longueurs se multiplient : l'arête apparaît deux fois (au carré).")];
  if (!G.pied) {
    const [a, b] = ordre(e);
    const nn = radValeur(longueurRad(e, a)) * radValeur(longueurRad(e, b));
    if (G.angle !== 0 && G.angle !== 180 && proche(Math.abs(x), nn)) return [tx("Tu as oublié de multiplier par le cosinus de l'angle.")];
  }
  return null;
}

/* ------------------------------------------------------------------------------------------------
 * Réponses
 * ---------------------------------------------------------------------------------------------- */

export function reponse(e: E, p: PhasePF): Frag[] {
  if (p === "angle") return [lx(`\\theta=${g(e).angle}^\\circ`)];
  if (p === "pied") return [tx(`Le point ${g(e).pied}.`)];
  return [lx(`${psL(e)}=${valeurL(e)}`)];
}
export function recap(e: E, p: PhasePF): Frag[] {
  if (p === "angle") return [lx(`\\theta=${g(e).angle}^\\circ`)];
  if (p === "pied") return [tx(`projeté ${g(e).pied}`)];
  return [lx(`${psL(e)}=${valeurL(e)}`)];
}
export const reponseBreve = (e: E): Frag[] => [lx(`${psL(e)}=${valeurL(e)}`)];

/** cos de l'angle du gabarit (valeur exacte). */
export const cosGabarit = (e: E) => COS_REMARQUABLE[g(e).angle ?? 0];
export const verifPs = (e: E) => ps3(vecteur(e.famille, g(e).u), vecteur(e.famille, g(e).v));
