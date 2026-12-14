import { nbL, nbT } from "../../commun56/lecture56";

/** Petites écritures KaTeX partagées par les détectives 56gen177–56gen180. */

export { nbL, nbT };

/** Nombre entre parenthèses s'il est négatif (facteur d'un produit, valeur substituée) : « (-2) ». */
export const parL = (n: number, dec = 4) => (n < 0 ? `(${nbL(n, dec)})` : nbL(n, dec));

/** Polynôme en `v`, coefficients du plus haut degré au terme constant : [1, -3, 2] → « x^2-3x+2 ». */
export function polyL(coeffs: number[], v = "x"): string {
  const deg = coeffs.length - 1;
  let s = "";
  coeffs.forEach((c, i) => {
    const d = deg - i;
    if (c === 0) return;
    const abs = Math.abs(c);
    const signe = c < 0 ? "-" : s === "" ? "" : "+";
    const coef = d === 0 ? nbL(abs, 4) : abs === 1 ? "" : nbL(abs, 4);
    const lettre = d === 0 ? "" : d === 1 ? v : `${v}^${d}`;
    s += `${signe}${coef}${lettre}`;
  });
  return s === "" ? "0" : s;
}

/** Terme signé : « +3 », « -3 », rien si 0. */
export const plusL = (n: number, dec = 4) => (n === 0 ? "" : n > 0 ? `+${nbL(n, dec)}` : nbL(n, dec));

/** Facteur (x − r) : « (x-3) », « (x+2) », « x » si r = 0. */
export const facteurL = (r: number, v = "x") => (r === 0 ? v : `(${v}${plusL(-r)})`);

/** Intervalle fermé [a ; b] et ouvert ]a ; b[ en KaTeX. */
export const fermeL = (a: string, b: string) => `[${a}\\,;${b}]`;
export const ouvertL = (a: string, b: string) => `\\left]${a}\\,;${b}\\right[`;

/** Valeur absolue. */
export const absL = (s: string) => `\\left|${s}\\right|`;
