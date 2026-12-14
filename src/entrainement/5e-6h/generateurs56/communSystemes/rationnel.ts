/**
 * Nombres rationnels EXACTS des générateurs 56gen165–176 (matrices, déterminants, systèmes) : n ⁄ d, d > 0,
 * irréductible. Les tirages restent petits (|n|, |d| < 10⁶) : les `number` suffisent (entiers exacts jusqu'à 2⁵³).
 */
export interface Q {
  n: number;
  d: number;
}

export const pgcd = (a: number, b: number): number => {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a;
};

export function q(n: number, d = 1): Q {
  if (d === 0) throw new Error("division par zéro");
  if (!Number.isInteger(n) || !Number.isInteger(d)) {
    // Décimal fini (« 2,5 » lu) : ramené à une fraction exacte.
    const k = 1e9;
    return q(Math.round(n * k), Math.round(d * k));
  }
  const g = pgcd(n, d) || 1;
  const s = d < 0 ? -1 : 1;
  return { n: (s * n) / g + 0, d: (s * d) / g };
}
export const Q0 = q(0);
export const Q1 = q(1);
export const plus = (a: Q, b: Q) => q(a.n * b.d + b.n * a.d, a.d * b.d);
export const moins = (a: Q, b: Q) => q(a.n * b.d - b.n * a.d, a.d * b.d);
export const fois = (a: Q, b: Q) => q(a.n * b.n, a.d * b.d);
export const divQ = (a: Q, b: Q) => q(a.n * b.d, a.d * b.n);
export const oppose = (a: Q) => q(-a.n, a.d);
export const estNulQ = (a: Q) => a.n === 0;
export const egalQ = (a: Q, b: Q) => a.n === b.n && a.d === b.d;
export const valQ = (a: Q) => a.n / a.d;
export const estEntierQ = (a: Q) => a.d === 1;

/** KaTeX : « -3 », « \dfrac{7}{3} », « -\dfrac{5}{2} ». */
export function qL(a: Q, petit = false): string {
  if (a.d === 1) return `${a.n}`;
  const f = petit ? "\\tfrac" : "\\dfrac";
  return `${a.n < 0 ? "-" : ""}${f}{${Math.abs(a.n)}}{${a.d}}`;
}
/** Texte : « −3 », « 7/3 ». */
export function qT(a: Q): string {
  const s = a.d === 1 ? `${Math.abs(a.n)}` : `${Math.abs(a.n)}/${a.d}`;
  return a.n < 0 ? `−${s}` : s;
}
/** Entre parenthèses s'il est négatif (produit écrit). */
export const qP = (a: Q) => (a.n < 0 ? `\\left(${qL(a)}\\right)` : qL(a));
