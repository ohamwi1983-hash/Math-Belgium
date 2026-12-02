import { normaliserSigneMoins } from "../../../../lib/normaliserSaisie";
import { lireValeur } from "../../../5e-4h/moteur5e/lectureValeurTrigo";
import { pgcd, q, qVal } from "../../../5e-4h/ui5e/nombresTrigo";
import type { Q } from "../../../5e-4h/ui5e/nombresTrigo";

/**
 * Outils communs des nouveaux générateurs 56gen43–56gen46 (5e (6h), « Fonctions trigonométriques »,
 * chantier E1) : tirages, lecture des saisies (mesures en radians avec π, en degrés, décimales),
 * écritures KaTeX des multiples de π et des familles « … + kπ ». Rationnels et écritures en π :
 * `5e-4h/ui5e/nombresTrigo.ts` (importés, jamais dupliqués).
 */

export { pgcd, q, qVal };
export type { Q };

export function parmi<T>(t: readonly T[]): T {
  return t[Math.floor(Math.random() * t.length)];
}
export function entre(a: number, b: number): number {
  return a + Math.floor(Math.random() * (b - a + 1));
}
export function melanger<T>(t: readonly T[]): T[] {
  const r = [...t];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}

/** Retire un préfixe recopié (« x = », « α ≈ », « k = ») : tout ce qui précède le dernier « = » / « ≈ ». */
export function sansPrefixe(texte: string): string {
  const t = texte.trim();
  const i = Math.max(t.lastIndexOf("="), t.lastIndexOf("≈"));
  return i >= 0 ? t.slice(i + 1).trim() : t;
}

/** Mesure en radians (π, fractions, √, décimales ; « rad » final ignoré) — `null` si illisible. */
export function lireRadians(texte: string): number | null {
  const t = sansPrefixe(texte);
  if (t === "" || /°/.test(t)) return null;
  return lireValeur(t);
}

/** Mesure en degrés (« 576 », « 576° », « −153 degrés ») — `null` si illisible. */
export function lireDegres(texte: string): number | null {
  const t = sansPrefixe(texte)
    .replace(/°|degrés?|deg/gi, "")
    .trim();
  if (t === "" || /π|pi/i.test(t)) return null;
  return lireValeur(t);
}

/** Nombre quelconque (fraction, décimal, √, π) après un préfixe éventuel. */
export function lireNombre(texte: string): number | null {
  const t = sansPrefixe(texte);
  if (t === "") return null;
  return lireValeur(t);
}

/** Entier relatif écrit tel quel (« 3 », « −2 », « k = −1 ») — `null` sinon. */
export function lireEntier(texte: string): number | null {
  const t = normaliserSigneMoins(sansPrefixe(texte)).replace(/\s+/g, "");
  if (!/^[+-]?\d+$/.test(t)) return null;
  return Number(t);
}

/**
 * Forme « fraction de π » de la saisie (« 43π/36 », « −π/4 », « 5/6π », « (5/6)π », « 2pi », « π »),
 * NON réduite : sert à demander de simplifier une fraction juste en valeur. `null` si la saisie
 * n'a pas cette forme (elle peut quand même être lisible par `lireRadians`).
 */
export function formeFractionPi(texte: string): { n: number; d: number } | null {
  const t = normaliserSigneMoins(sansPrefixe(texte))
    .toLowerCase()
    .replace(/\s+/g, "")
    .replace(/rad(ians?)?$/, "")
    .replace(/pi/g, "π")
    .replace(/[()]/g, "")
    .replace(/[×·*]/g, "");
  if (t === "0") return { n: 0, d: 1 };
  let m = /^([+-]?)(\d*)π(?:\/(\d+))?$/.exec(t);
  if (m) return { n: (m[1] === "-" ? -1 : 1) * (m[2] === "" ? 1 : Number(m[2])), d: m[3] ? Number(m[3]) : 1 };
  m = /^([+-]?)(\d+)\/(\d+)π$/.exec(t);
  if (m) return { n: (m[1] === "-" ? -1 : 1) * Number(m[2]), d: Number(m[3]) };
  return null;
}

/** La saisie contient-elle une virgule ou un point décimal (« 0,75π ») ? */
export const aDesDecimales = (texte: string): boolean => /\d[.,]\d/.test(texte);
export const contientPi = (texte: string): boolean => /π|pi/i.test(texte);

/** Nombre de décimales écrites dans la saisie. */
export function decimalesEcrites(texte: string): number {
  const m = /[.,](\d+)/.exec(sansPrefixe(texte));
  return m ? m[1].length : 0;
}

/* ---------------------------------------------------------------------------------------------
 * Écritures
 * ------------------------------------------------------------------------------------------- */

/** Nombre en LaTeX : virgule `{,}`, « - » ; `dec` décimales au plus (zéros retirés sauf `fixe`). */
export function nbL(x: number, dec = 2, fixe = false): string {
  const f = 10 ** dec;
  const r = Math.round(x * f) / f;
  let s = Math.abs(r).toFixed(dec);
  if (!fixe && s.includes(".")) s = s.replace(/\.?0+$/, "");
  const neg = r < 0 && Number(s) !== 0;
  return (neg ? "-" : "") + s.replace(".", "{,}");
}

/** « = 1,5 » si exact à `dec` décimales, sinon « \approx 1,53 ». */
export function egalOuEnvironL(x: number, dec: number): string {
  const f = 10 ** dec;
  const exact = Math.abs(x * f - Math.round(x * f)) < 1e-7;
  return `${exact ? "=" : "\\approx"} ${nbL(x, dec, !exact)}`;
}

/** Multiple rationnel de π : « \dfrac{5\pi}{6} », « -\dfrac{\pi}{4} », « 2\pi », « 0 ». */
export function piL(a: Q): string {
  if (a.n === 0) return "0";
  const signe = a.n < 0 ? "-" : "";
  const num = Math.abs(a.n) === 1 ? "\\pi" : `${Math.abs(a.n)}\\pi`;
  return a.d === 1 ? `${signe}${num}` : `${signe}\\dfrac{${num}}{${a.d}}`;
}
/** Écriture NON réduite « \dfrac{n\pi}{d} » (énoncés à dénominateur commun, comme le manuel). */
export function piBrutL(n: number, d: number): string {
  if (n === 0) return "0";
  const signe = n < 0 ? "-" : "";
  const num = Math.abs(n) === 1 ? "\\pi" : `${Math.abs(n)}\\pi`;
  return d === 1 ? `${signe}${num}` : `${signe}\\dfrac{${num}}{${d}}`;
}

/** Rationnel en LaTeX : « \dfrac{4}{3} », « -\dfrac{1}{2} », « 5 ». */
export function qL(a: Q): string {
  if (a.d === 1) return `${a.n}`;
  return `${a.n < 0 ? "-" : ""}\\dfrac{${Math.abs(a.n)}}{${a.d}}`;
}

/** Facteur entre parenthèses quand il commence par « − » (substitution). */
export const parL = (s: string): string => (s.startsWith("-") ? `\\left(${s}\\right)` : s);

/**
 * Nombre de la forme c·πᵉ (e = 0 ou 1) : périodes, racines et asymptotes de 56gen46 (ω = 2, 1/2,
 * π, π/2…).
 */
export interface NombrePi {
  c: Q;
  pi: 0 | 1;
}
export const npVal = (x: NombrePi): number => qVal(x.c) * (x.pi ? Math.PI : 1);
export function npL(x: NombrePi): string {
  return x.pi ? piL(x.c) : qL(x.c);
}
/** Terme « k·pas » d'une famille : « k\pi », « \dfrac{k\pi}{2} », « 2k », « \dfrac{k}{2} ». */
export function termeKL(pas: NombrePi): string {
  const n = Math.abs(pas.c.n);
  const coef = n === 1 ? "" : `${n}`;
  const num = `${coef}k${pas.pi ? "\\pi" : ""}`;
  return pas.c.d === 1 ? num : `\\dfrac{${num}}{${pas.c.d}}`;
}
/** Famille « depart + k·pas (k ∈ ℤ) », `depart` nul : « x = k·pas ». */
export function familleL(depart: NombrePi | null, pas: NombrePi, variable = "x"): string {
  const k = termeKL(pas);
  const corps = depart && depart.c.n !== 0 ? `${npL(depart)}+${k}` : k;
  return `${variable}=${corps}\\ (k\\in\\mathbb{Z})`;
}
