import { normaliserSigneMoins } from "../../../../lib/normaliserSaisie";
import { estApprochee, lireLimite, memeLimite } from "../../../5e-4h/moteur5e/lectureLimitesLotG";
import { evaluerExpressionGenerale } from "../../../5e-4h/moteur/expressionGenerale";
import type { StatutVerification } from "../../../5e-4h/moteur/statutVerification";
import type { Fr56 } from "../../commun56/fraction56";
import { addF, fr56, latexF, valF } from "../../commun56/fraction56";

/**
 * Outils communs aux générateurs 56gen71–56gen74 (5e (6h), « Limites et asymptotes », chantier E2) :
 * tirages (`Math.random()` seul, pour `?code=`), valeurs de limites (nombre exact, ±∞ ou « pas de limite »)
 * avec leur écriture KaTeX, lecture des saisies (jamais de blocage de frappe : on LIT ce qui est tapé),
 * polynômes écrits en KaTeX, sinus et cosinus exacts des angles remarquables.
 */

export function parmi<T>(t: readonly T[]): T {
  return t[Math.floor(Math.random() * t.length)];
}
export function entre(a: number, b: number): number {
  return a + Math.floor(Math.random() * (b - a + 1));
}
export const pileOuFace = () => Math.random() < 0.5;
/** Mélange (Fisher–Yates) : l'ordre des options d'un choix est tiré une fois, avec l'exercice. */
export function melanger<T>(t: readonly T[]): T[] {
  const r = [...t];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}

/* ------------------------------------------------------------------------------------------------
 * Valeurs : un nombre (exact), +∞, −∞ ou « pas de limite » (v = NaN), avec leur écriture KaTeX.
 * ---------------------------------------------------------------------------------------------- */

export interface Valeur {
  v: number;
  l: string;
}
export const PLUS_INF: Valeur = { v: Infinity, l: "+\\infty" };
export const MOINS_INF: Valeur = { v: -Infinity, l: "-\\infty" };
export const PAS_DE_LIMITE: Valeur = { v: NaN, l: "\\text{pas de limite}" };
export const infini = (signe: number): Valeur => (signe > 0 ? PLUS_INF : MOINS_INF);
export const valFr = (f: Fr56): Valeur => ({ v: valF(f), l: latexF(f) });
export const valEnt = (n: number): Valeur => ({ v: n, l: `${n}` });
export const estInfini = (x: Valeur) => !Number.isFinite(x.v) && !Number.isNaN(x.v);

/** « n'existe pas », « pas de limite », « aucune », « ∄ », « impossible ». */
export function pasDeLimiteTape(brut: string): boolean {
  return /n['’`]?\s*existe\s+pas|pas\s+de\s+limite|^\s*aucune?\s*$|∄|impossible/i.test(normaliserSigneMoins(brut));
}

/** Lecture d'une limite tapée : nombre exact (fraction, racine, π), infini, ou « pas de limite » (NaN). */
export function lireValeurLimite(brut: string): number | null {
  if (pasDeLimiteTape(brut)) return NaN;
  const s = brut.replace(/[⁺⁻]/g, "").replace(/\b0\s*[+-]$/, "0");
  return lireLimite(s);
}

export function memeValeur(a: number, b: number): boolean {
  if (Number.isNaN(a) || Number.isNaN(b)) return Number.isNaN(a) && Number.isNaN(b);
  return memeLimite(a, b);
}

/** Statut d'une limite tapée face à la valeur attendue (illisible → `parse_error`, sans tentative). */
export function statutValeur(brut: string, attendu: Valeur): StatutVerification {
  const x = lireValeurLimite(brut);
  if (x === null) return "parse_error";
  return memeValeur(x, attendu.v) ? "correct" : "not_equivalent";
}

/** Écriture décimale proche d'une valeur exacte non décimale (la valeur exacte est demandée). */
export function approcheeValeur(brut: string, attendu: Valeur): boolean {
  if (!Number.isFinite(attendu.v) || pasDeLimiteTape(brut)) return false;
  return estApprochee(brut, attendu.v);
}

/** Lecture d'une expression en r (« −2/r », « 3/(2r) », « -2r^-1 ») : fonction de r, ou `null` si illisible. */
export function lireExpressionR(brut: string): ((r: number) => number) | null {
  let s = normaliserSigneMoins(brut).trim();
  s = s.replace(/^.*=/, "").trim().replace(/,/g, ".").replace(/[×·]/g, "*");
  if (s === "" || /[∞]|inf/i.test(s)) return null;
  try {
    for (const r of [1.7, -2.3, 0.6]) evaluerExpressionGenerale(s, 0, { r });
    return (r: number) => evaluerExpressionGenerale(s, 0, { r });
  } catch {
    return null;
  }
}

/** Même fonction de r aux points donnés (≥ 3 points où l'attendue existe). */
export function memesFonctionsR(f: (r: number) => number, g: (r: number) => number, points: number[]): boolean {
  let n = 0;
  for (const r of points) {
    const b = g(r);
    if (!Number.isFinite(b)) continue;
    let a: number;
    try {
      a = f(r);
    } catch {
      return false;
    }
    if (!Number.isFinite(a) || Math.abs(a - b) > 1e-7 * Math.max(1, Math.abs(b))) return false;
    n++;
  }
  return n >= 3;
}

/* ------------------------------------------------------------------------------------------------
 * Écritures KaTeX
 * ---------------------------------------------------------------------------------------------- */

/** Polynôme (coefficients du plus haut degré au terme constant) : « 2x^2-3x+1 ». */
export function polyL(coefs: number[], v = "x"): string {
  const deg = coefs.length - 1;
  let s = "";
  coefs.forEach((c, i) => {
    if (c === 0) return;
    const k = deg - i;
    const abs = Math.abs(c);
    const signe = c < 0 ? "-" : s === "" ? "" : "+";
    const coef = k > 0 && abs === 1 ? "" : `${abs}`;
    const lettre = k === 0 ? "" : k === 1 ? v : `${v}^{${k}}`;
    s += `${signe}${coef}${lettre}`;
  });
  return s === "" ? "0" : s;
}
export function polyVal(coefs: number[], x: number): number {
  return coefs.reduce((acc, c) => acc * x + c, 0);
}
/** « x-3 », « x+2 », « x » : facteur (x − a). */
export const facteurL = (a: number, v = "x") => (a === 0 ? v : a > 0 ? `${v}-${a}` : `${v}+${-a}`);
/** « +3 », « -2 », « » : terme constant en fin d'expression. */
export const termeL = (b: number) => (b === 0 ? "" : b > 0 ? `+${b}` : `-${-b}`);
/** « 2 », « -3 », « \dfrac{1}{2} » : coefficient seul ; « » pour 1, « - » pour −1 devant une lettre. */
export const coefDevantL = (c: number) => (c === 1 ? "" : c === -1 ? "-" : `${c}`);
/** Valeur de x en limite : « 3 », « -2 », « +\infty », avec un côté « ^- », « ^+ ». */
export function pointL(a: number | "+inf" | "-inf", cote: "" | "-" | "+" = ""): string {
  if (a === "+inf") return "+\\infty";
  if (a === "-inf") return "-\\infty";
  return `${a}${cote ? `^{${cote}}` : ""}`;
}
/** Indice d'une limite : fractions en `\\tfrac` (un `\\dfrac` sous « lim » est démesuré). */
export const sousL = (s: string) => s.replace(/\\dfrac/g, "\\tfrac");
export const limL = (pt: string, expr: string) => `\\lim\\limits_{x\\to ${sousL(pt)}}${expr}`;
/** Fraction réduite p/q en KaTeX. */
export const fracL = (p: number, q: number) => latexF(fr56(p, q));

/* ------------------------------------------------------------------------------------------------
 * Angles remarquables (multiples de π/6 et π/4 dans [0 ; π]) : sinus et cosinus exacts.
 * ---------------------------------------------------------------------------------------------- */

export interface Angle {
  /** θ = (n/d)·π. */
  n: number;
  d: number;
}
export const valAngle = (a: Angle) => (a.n / a.d) * Math.PI;
export function angleL(a: Angle): string {
  if (a.n === 0) return "0";
  const num = Math.abs(a.n) === 1 ? "\\pi" : `${Math.abs(a.n)}\\pi`;
  const s = a.n < 0 ? "-" : "";
  return a.d === 1 ? `${s}${num}` : `${s}\\dfrac{${num}}{${a.d}}`;
}
/** Valeur exacte (KaTeX) d'un réel parmi 0, ±1/2, ±√2/2, ±√3/2, ±1. */
export function exactTrigL(x: number): string {
  const t: [number, string][] = [
    [0, "0"],
    [0.5, "\\dfrac{1}{2}"],
    [Math.SQRT2 / 2, "\\dfrac{\\sqrt{2}}{2}"],
    [Math.sqrt(3) / 2, "\\dfrac{\\sqrt{3}}{2}"],
    [1, "1"],
  ];
  for (const [v, l] of t) {
    if (Math.abs(Math.abs(x) - v) < 1e-9) return v === 0 ? "0" : `${x < 0 ? "-" : ""}${l}`;
  }
  throw new Error(`valeur trigonométrique non remarquable : ${x}`);
}
export const sinExact = (a: Angle): Valeur => {
  const v = Math.sin(valAngle(a));
  const r = Math.abs(v) < 1e-12 ? 0 : v;
  return { v: r, l: exactTrigL(r) };
};
export const cosExact = (a: Angle): Valeur => {
  const v = Math.cos(valAngle(a));
  const r = Math.abs(v) < 1e-12 ? 0 : v;
  return { v: r, l: exactTrigL(r) };
};

export { addF, fr56, latexF, valF };
export type { Fr56 };
