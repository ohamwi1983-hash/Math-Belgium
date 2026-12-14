import type { V3 } from "../communVectorielle";
import { add, comps, cross, dot, ent, mul, nbL, nbT, parmi, pgcdN, sub, v3 } from "../communVectorielle";

export * from "../communVectorielle";

/**
 * Module commun des générateurs 56gen153–56gen164 (5e (6h), « Géométrie analytique de l'espace », chantier GÉNÉRATEURS A
 * du 14/12/2026 : droites et plans de l'espace, copies 3D des générateurs de 4e « Géométrie analytique plane »).
 *
 * - Un PLAN est donné par un vecteur normal n et un second membre d : π ≡ n·P = d (forme canonique ax + by + cz = d,
 *   manuel synth. 12) ; une DROITE par un point A et un vecteur directeur u.
 * - Écritures KaTeX à la manière du manuel : « π ≡ 2x − 3y + z = 5 », système d'équations paramétriques
 *   « d ≡ { x = 2 + 3λ ; … } », équations cartésiennes « (x − 2)/3 = (y + 1)/2 = (z − 3)/(−1) » (et les cas où une ou
 *   deux composantes du vecteur directeur sont nulles, synth. 3).
 * - Tous les tirages sont construits À REBOURS (point, vecteur, paramètre choisis d'abord) : réponses entières ou
 *   simples, jamais un tirage puis une résolution.
 */

export interface PlanE {
  n: V3;
  d: number;
}
export interface DroiteE {
  A: V3;
  u: V3;
}

/* ------------------------------------------------------------------------------------------------
 * Arithmétique
 * ---------------------------------------------------------------------------------------------- */

/** Vecteur entier réduit (pgcd 1), première composante non nulle positive. */
export function primitif(u: V3): V3 {
  const g = [u.x, u.y, u.z].reduce((a, b) => pgcdN(a, Math.round(b)), 0) || 1;
  let r = v3(u.x / g, u.y / g, u.z / g);
  const premier = comps(r).find((c) => c !== 0) ?? 1;
  if (premier < 0) r = mul(r, -1);
  return v3(r.x + 0, r.y + 0, r.z + 0);
}
export const maxAbs = (u: V3) => Math.max(Math.abs(u.x), Math.abs(u.y), Math.abs(u.z));
export const colineaires = (a: V3, b: V3) => {
  const c = cross(a, b);
  return Math.abs(c.x) + Math.abs(c.y) + Math.abs(c.z) < 1e-9;
};
export const nbZeros = (u: V3) => comps(u).filter((c) => c === 0).length;
/** Vecteur entier non nul dont les composantes sont dans [−m ; m], au plus `zerosMax` nulles. */
export function vecteurEntier(m: number, zerosMax = 0, zerosMin = 0): V3 {
  for (;;) {
    const u = v3(ent(-m, m), ent(-m, m), ent(-m, m));
    const z = nbZeros(u);
    if (z <= zerosMax && z >= zerosMin && z < 3) return u;
  }
}
/** Vecteur normal entier, réduit, orthogonal à u et à v (non colinéaires). */
export const normaleDe = (u: V3, v: V3): V3 => primitif(cross(u, v));
/** Vecteur entier non nul orthogonal à n, petites composantes (combinaison de deux vecteurs orthogonaux simples). */
export function orthogonalA(n: V3, m = 4): V3 {
  for (let essai = 0; essai < 500; essai++) {
    const w = vecteurEntier(3, 1);
    const u = cross(n, w);
    if (maxAbs(u) === 0) continue;
    const r = primitif(u);
    if (maxAbs(r) <= m) return parmi([1, -1]) === 1 ? r : mul(r, -1);
  }
  return primitif(maxAbs(cross(n, v3(1, 0, 0))) > 0 ? cross(n, v3(1, 0, 0)) : cross(n, v3(0, 1, 0)));
}
export const planPar = (A: V3, n: V3): PlanE => ({ n, d: dot(n, A) });
export const surPlan = (p: PlanE, P: V3) => Math.abs(dot(p.n, P) - p.d) < 1e-9;
export const surDroite = (dr: DroiteE, P: V3) => colineaires(sub(P, dr.A), dr.u);
export const pointDroite = (dr: DroiteE, l: number) => add(dr.A, mul(dr.u, l));

/* ------------------------------------------------------------------------------------------------
 * Écritures
 * ---------------------------------------------------------------------------------------------- */

const VARS = ["x", "y", "z"];

/** Combinaison « 2x - 3y + z » (coefficients, noms LaTeX) ; « 0 » si tout est nul. */
export function combinaisonVarL(coefs: number[], noms: string[] = VARS): string {
  let s = "";
  coefs.forEach((c, i) => {
    if (Math.abs(c) < 1e-12) return;
    const a = Math.abs(c);
    const signe = c < 0 ? "-" : s === "" ? "" : "+";
    const k = Math.abs(a - 1) < 1e-12 ? "" : nbL(a);
    s += `${signe}${k}${noms[i]}`;
  });
  return s === "" ? "0" : s;
}
/** « 2x - 3y + z = 5 » (forme canonique du manuel). */
export const eqPlanL = (p: PlanE) => `${combinaisonVarL(comps(p.n))}=${nbL(p.d)}`;
/** Texte simple (placeholder, messages) : « 2x − 3y + z = 5 ». */
export function eqPlanT(p: PlanE): string {
  let s = "";
  comps(p.n).forEach((c, i) => {
    if (c === 0) return;
    const a = Math.abs(c);
    s += `${c < 0 ? (s === "" ? "−" : " − ") : s === "" ? "" : " + "}${a === 1 ? "" : nbT(a)}${VARS[i]}`;
  });
  return `${s} = ${nbT(p.d)}`;
}
/** « a + bλ » (constante d'abord, comme le manuel : « x = 2 + 3λ »). */
export function affineParamL(c: number, b: number, p = "\\lambda"): string {
  if (b === 0) return nbL(c);
  const k = Math.abs(b) === 1 ? "" : nbL(Math.abs(b));
  if (c === 0) return `${b < 0 ? "-" : ""}${k}${p}`;
  return `${nbL(c)}${b < 0 ? "-" : "+"}${k}${p}`;
}
/** « a + bλ + cμ ». */
export function affine2ParamL(c: number, b1: number, b2: number, p1 = "\\lambda", p2 = "\\mu"): string {
  let s = c === 0 ? "" : nbL(c);
  for (const [b, p] of [
    [b1, p1],
    [b2, p2],
  ] as [number, string][]) {
    if (b === 0) continue;
    const k = Math.abs(b) === 1 ? "" : nbL(Math.abs(b));
    s += `${b < 0 ? "-" : s === "" ? "" : "+"}${k}${p}`;
  }
  return s === "" ? "0" : s;
}
/** Système d'équations paramétriques d'une droite. */
export const paramDroiteL = (dr: DroiteE, p = "\\lambda") =>
  `\\begin{cases}x=${affineParamL(dr.A.x, dr.u.x, p)}\\\\y=${affineParamL(dr.A.y, dr.u.y, p)}\\\\z=${affineParamL(dr.A.z, dr.u.z, p)}\\end{cases}`;
/** Système d'équations paramétriques d'un plan (point A, vecteurs directeurs u et v). */
export const paramPlanL = (A: V3, u: V3, v: V3) =>
  `\\begin{cases}x=${affine2ParamL(A.x, u.x, v.x)}\\\\y=${affine2ParamL(A.y, u.y, v.y)}\\\\z=${affine2ParamL(A.z, u.z, v.z)}\\end{cases}`;
/** « x − 2 », « y + 1 », « z ». */
export const ecartL = (v: string, a: number) => (a === 0 ? v : `${v}${a < 0 ? "+" : "-"}${nbL(Math.abs(a))}`);
const fracL = (num: string, den: number) => (den === 1 ? num : `\\dfrac{${num}}{${nbL(den)}}`);
/** Équations cartésiennes d'une droite, comme le manuel (synth. 3) : trois rapports égaux, ou un système quand une ou
 * deux composantes du vecteur directeur sont nulles. */
export function cartDroiteL(dr: DroiteE): string {
  const a = comps(dr.A);
  const u = comps(dr.u);
  const nuls = [0, 1, 2].filter((i) => u[i] === 0);
  const rapports = [0, 1, 2].filter((i) => u[i] !== 0).map((i) => fracL(ecartL(VARS[i], a[i]), u[i]));
  if (nuls.length === 0) return rapports.join("=");
  const fixes = nuls.map((i) => `${VARS[i]}=${nbL(a[i])}`);
  if (nuls.length === 2) return `\\begin{cases}${fixes.join("\\\\")}\\end{cases}`;
  return `\\begin{cases}${fixes[0]}\\\\${rapports.join("=")}\\end{cases}`;
}
/** Deux équations de plans dont la droite est l'intersection (forme « ax + by + cz = d »), tirées des rapports égaux. */
export function deuxPlansDeDroite(dr: DroiteE): [PlanE, PlanE] {
  const u = dr.u;
  const cands: V3[] = [v3(u.y, -u.x, 0), v3(0, u.z, -u.y), v3(u.z, 0, -u.x)].filter((n) => maxAbs(n) > 0).map(primitif);
  const p1 = cands[0];
  const p2 = cands.find((n) => !colineaires(n, p1))!;
  return [planPar(dr.A, p1), planPar(dr.A, p2)];
}
export const systemeL = (lignes: string[]) => `\\begin{cases}${lignes.join("\\\\")}\\end{cases}`;
/** Nom d'un plan ou d'une droite suivi de ≡. */
export const nommeL = (nom: string, corps: string) => `${nom}\\equiv ${corps}`;
