/**
 * Écritures KaTeX communes des générateurs 56gen66–56gen70 (chantier E1) : polynômes, binômes x − a,
 * termes signés. Aucune notation clavier : tout ce qui sort d'ici va dans un fragment `lx(...)`.
 */

/** Polynôme en `v` de coefficients `c` (du plus haut degré au terme constant) : « 2x^2-3x+1 ». */
export function polyL(c: number[], v = "x"): string {
  const n = c.length - 1;
  let s = "";
  c.forEach((k, i) => {
    if (k === 0) return;
    const deg = n - i;
    const abs = Math.abs(k);
    const coef = deg === 0 ? `${abs}` : abs === 1 ? "" : `${abs}`;
    const mon = deg === 0 ? "" : deg === 1 ? v : `${v}^{${deg}}`;
    s += k < 0 ? `-${coef}${mon}` : `${s === "" ? "" : "+"}${coef}${mon}`;
  });
  return s === "" ? "0" : s;
}

/** Monôme k·vⁿ (k entier non nul) : « 3x^4 », « -x^2 ». */
export function monomeL(k: number, n: number, v = "x"): string {
  const c = Array(n + 1).fill(0);
  c[0] = k;
  return polyL(c, v);
}

/** « x-3 », « x+2 », « x » (binôme x − a). */
export function moinsL(a: number, v = "x"): string {
  return a === 0 ? v : a > 0 ? `${v}-${a}` : `${v}+${-a}`;
}
/** « x+3 », « x-2 » (binôme x + c). */
export const plusL = (c: number, v = "x"): string => moinsL(-c, v);

/** Terme signé dans une somme : « +5 », « -5 », « +\dfrac{3}{x} »… (`corps` = écriture de |k|). */
export function signeTermeL(k: number, corps: string): string {
  return `${k < 0 ? "-" : "+"}${corps}`;
}

/** Nombre entier dans un produit : entre parenthèses s'il est négatif. */
export const parN = (k: number): string => (k < 0 ? `(${k})` : `${k}`);

/** Le point de la limite en LaTeX : « 2 », « -3 », « +\infty », « -\infty ». */
export function pointL(a: number, sens: 0 | 1 | -1): string {
  return sens === 1 ? "+\\infty" : sens === -1 ? "-\\infty" : `${a}`;
}
