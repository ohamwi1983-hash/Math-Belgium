import type { Fr56 } from "./index";
import { arcsinRemarquable, arctanRemarquable, decL, divF, fr56, negF, piL, subF, valF } from "./index";

/**
 * Équations élémentaires trig(kx) = v (k entier ⩾ 1) et leurs séries de solutions, pour les corrigés et les réponses de
 * 56gen123 : valeurs remarquables → séries exactes (multiples de π), sinon arrondies au centième.
 */

export type Fn = "sin" | "cos" | "tan";

export interface Valeur {
  v: number;
  l: string;
}
export interface Elementaire {
  fn: Fn;
  k: number;
  val: Valeur;
}
export interface SerieSol {
  c: number;
  p: number;
  cL: string;
  pL: string;
  exacte: boolean;
}

export const argKL = (k: number) => (k === 1 ? "x" : `${k}x`);
export const elementaireL = (el: Elementaire) => `\\${el.fn} ${argKL(el.k)}=${el.val.l}`;

const PI = Math.PI;

function serieExacte(c: Fr56, p: Fr56): SerieSol {
  return { c: valF(c) * PI, p: valF(p) * PI, cL: piL(c), pL: piL(p), exacte: true };
}
function serieApprochee(c: number, p: Fr56): SerieSol {
  return { c, p: valF(p) * PI, cL: decL(c, 2), pL: piL(p), exacte: false };
}

/** Séries de x pour trig(kx) = v ; `[]` si aucune solution. */
export function resoudreElementaire(el: Elementaire): SerieSol[] {
  const { fn, k } = el;
  const v = el.val.v;
  const kq = fr56(k);
  const per2 = divF(fr56(2), kq);
  const per1 = divF(fr56(1), kq);
  if (fn === "tan") {
    const t = arctanRemarquable(v);
    return t ? [serieExacte(divF(t, kq), per1)] : [serieApprochee(Math.atan(v) / k, per1)];
  }
  if (Math.abs(v) > 1 + 1e-12) return [];
  if (fn === "sin") {
    if (Math.abs(v) < 1e-12) return [serieExacte(fr56(0), per1)];
    const a = arcsinRemarquable(v);
    if (a) {
      if (Math.abs(Math.abs(v) - 1) < 1e-12) return [serieExacte(divF(a, kq), per2)];
      return [serieExacte(divF(a, kq), per2), serieExacte(divF(subF(fr56(1), a), kq), per2)];
    }
    const av = Math.asin(v);
    return [serieApprochee(av / k, per2), serieApprochee((PI - av) / k, per2)];
  }
  // cos
  if (Math.abs(v) < 1e-12) return [serieExacte(divF(fr56(1, 2), kq), per1)];
  if (Math.abs(v - 1) < 1e-12) return [serieExacte(fr56(0), per2)];
  if (Math.abs(v + 1) < 1e-12) return [serieExacte(per1, per2)];
  const a = arcsinRemarquable(v);
  if (a) {
    const b = subF(fr56(1, 2), a);
    return [serieExacte(divF(b, kq), per2), serieExacte(divF(negF(b), kq), per2)];
  }
  const bv = Math.acos(v);
  return [serieApprochee(bv / k, per2), serieApprochee(-bv / k, per2)];
}

/** Écriture « x = … » d'une équation élémentaire : séries jointes par « ou » (ou « aucune solution »). */
export function seriesL(series: SerieSol[]): string {
  return series.map((s) => serieL2(s)).join("\\quad\\text{ou}\\quad x=");
}
function serieL2(s: SerieSol): string {
  const k = s.pL === "\\pi" ? "k\\pi" : s.pL.startsWith("\\dfrac{") ? s.pL.replace(/^\\dfrac\{(\d*)\\pi\}\{(\d+)\}$/, (_m, n: string, d: string) => `\\dfrac{${n}k\\pi}{${d}}`) : `${s.pL.replace("\\pi", "")}k\\pi`;
  return s.cL === "0" ? k : `${s.cL}+${k}`;
}
export { serieL2 as serieSolL };

/** Valeurs remarquables usuelles (sinus, cosinus). */
export const VALEURS: Record<string, Valeur> = {
  "0": { v: 0, l: "0" },
  "1/2": { v: 0.5, l: "\\dfrac{1}{2}" },
  "-1/2": { v: -0.5, l: "-\\dfrac{1}{2}" },
  "r2/2": { v: Math.SQRT2 / 2, l: "\\dfrac{\\sqrt{2}}{2}" },
  "-r2/2": { v: -Math.SQRT2 / 2, l: "-\\dfrac{\\sqrt{2}}{2}" },
  "r3/2": { v: Math.sqrt(3) / 2, l: "\\dfrac{\\sqrt{3}}{2}" },
  "-r3/2": { v: -Math.sqrt(3) / 2, l: "-\\dfrac{\\sqrt{3}}{2}" },
  "1": { v: 1, l: "1" },
  "-1": { v: -1, l: "-1" },
};

/** Fraction en valeur (rationnel exact). */
export function valeurFr(q: Fr56): Valeur {
  const l = q.d === 1 ? `${q.n}` : `${q.n < 0 ? "-" : ""}\\dfrac{${Math.abs(q.n)}}{${q.d}}`;
  return { v: valF(q), l };
}
