import { normaliserSigneMoins } from "../../../../lib/normaliserSaisie";
import { lireLimite } from "../../../5e-4h/moteur5e/lectureLimitesLotG";
import { fr56, latexF, valF } from "../../commun56/fraction56";
import type { Fr56 } from "../../commun56/fraction56";

/**
 * Outils communs des nouveaux générateurs 56gen66–56gen70 (5e (6h), « Limites et asymptotes », chantier E1) :
 * tirages, limites dans ℝ̄ (réel non nul, 0 avec ou sans signe, ±∞), leurs écritures KaTeX et la lecture des
 * saisies (« +∞ », « -inf », « 0⁺ » lu 0, fractions, √ ; `null` = illisible, refusé sans tentative).
 * Rationnels : `commun56/fraction56.ts` (importé, jamais dupliqué).
 */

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
/** Entier non nul de [−m ; m]. */
export function nonNul(m: number): number {
  for (;;) {
    const k = entre(-m, m);
    if (k !== 0) return k;
  }
}

/* --- limites dans ℝ̄ ---------------------------------------------------------------------------- */

/** Limite : réel NON nul, 0 (signe inconnu s = 0, 0⁺ s = 1, 0⁻ s = −1), ou infini de signe s. */
export type Lim = { t: "r"; v: Fr56 } | { t: "0"; s: -1 | 0 | 1 } | { t: "inf"; s: -1 | 1 };

export const reel = (n: number, d = 1): Lim => (n === 0 ? { t: "0", s: 0 } : { t: "r", v: fr56(n, d) });
export const zero = (s: -1 | 0 | 1 = 0): Lim => ({ t: "0", s });
export const infini = (s: -1 | 1): Lim => ({ t: "inf", s });

export function limVal(l: Lim): number {
  return l.t === "r" ? valF(l.v) : l.t === "0" ? 0 : l.s * Infinity;
}
/** Signe (−1, 0, 1) ; un 0 sans signe donne 0. */
export function signeLim(l: Lim): number {
  return l.t === "r" ? Math.sign(l.v.n) : l.s;
}
export function limL(l: Lim): string {
  if (l.t === "r") return latexF(l.v);
  if (l.t === "0") return l.s === 0 ? "0" : l.s > 0 ? "0^{+}" : "0^{-}";
  return l.s > 0 ? "+\\infty" : "-\\infty";
}
/** Écriture entre parenthèses quand elle commence par un signe (dans une somme, un produit). */
export function limLP(l: Lim): string {
  const s = limL(l);
  return /^[-+]/.test(s) ? `\\left(${s}\\right)` : s;
}

/** Lecture d'une limite tapée : « 3 », « −5/2 », « +∞ », « inf », « −∞ », « 0⁺ » / « 0+ » (lu 0) ;
 * préfixe « lim … = » ou « L = » ignoré. `null` = illisible. */
export function lireLim(texte: string): number | null {
  let s = normaliserSigneMoins(texte ?? "").trim();
  const i = Math.max(s.lastIndexOf("="), s.lastIndexOf("≈"));
  if (i >= 0) s = s.slice(i + 1).trim();
  if (/^0\s*(\^?\s*[+-]|⁺|⁻|\^\{[+-]\})$/.test(s)) return 0;
  return lireLimite(s);
}
export function memeValeur(a: number, b: number): boolean {
  if (!Number.isFinite(a) || !Number.isFinite(b)) return a === b;
  return Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b));
}

/** Texte « n'existe pas » (ou « impossible », « non définie », « aucune »). */
export function nExistePas(texte: string): boolean {
  return /n'?\s*existe\s*pas|n’existe pas|impossible|non\s*d[ée]fini|pas\s*d[ée]fini|aucune?\b|∄/i.test(texte ?? "");
}
/** Texte « aucun » / « ∅ » (aucun zéro). */
export function aucun(texte: string): boolean {
  return /^\s*(aucun[es]?|∅|\{\s*\}|pas\s*de\s*z[ée]ro|rien|vide)\s*\.?\s*$/i.test(texte ?? "");
}

export type { Fr56 };
