import type { Poly } from "./polynome";
import { constPoly, differencePoly, produitPoly, sommePoly, varPoly } from "./polynome";
import { divQ, q, Q1 } from "./rationnel";
import type { Mat } from "./matrices";
import { combinaisonL, ligneNulle } from "./matrices";
import { affineL } from "./etapes";

/**
 * Remontée d'une matrice ÉCHELONNÉE (56gen170, 56gen175 : corrigé « comme au tableau » et solution de référence) : les
 * inconnues sans pivot deviennent λ puis μ (dans l'ordre, comme le manuel : x₃ = λ ; x₂ = λ, x₃ = μ), les autres se
 * calculent de la dernière ligne à la première. Rend `null` si une ligne « 0 = k ≠ 0 » rend le système impossible.
 */
export interface Remontee {
  /** Valeur de chaque inconnue (polynôme affine en λ, μ). */
  valeurs: Poly[];
  /** Lignes KaTeX du corrigé (une par inconnue, dans l'ordre du calcul). */
  lignes: string[];
  libres: number[];
}

export function remonter(E: Mat, vars: string[]): Remontee | null {
  const n = vars.length;
  const lignes = E.filter((l) => !ligneNulle(l, n + 1));
  if (lignes.some((l) => ligneNulle(l, n) && l[n] !== 0)) return null;
  const utiles = lignes.filter((l) => !ligneNulle(l, n));
  const pivots = utiles.map((l) => l.findIndex((x) => x !== 0));
  const libres = Array.from({ length: n }, (_, j) => j).filter((j) => !pivots.includes(j));
  const valeurs: (Poly | null)[] = Array.from({ length: n }, () => null);
  const noms = ["λ", "μ"];
  const sorties: string[] = [];
  // Inconnues libres, dans l'ordre : λ puis μ (une seule : x₃ = λ ; deux : x₂ = λ, x₃ = μ, comme le manuel).
  libres.forEach((j, k) => {
    valeurs[j] = varPoly(noms[k]);
    sorties.push(`${vars[j]}=${noms[k] === "λ" ? "\\lambda" : "\\mu"}`);
  });
  for (let r = utiles.length - 1; r >= 0; r--) {
    const l = utiles[r];
    const p = pivots[r];
    let reste: Poly = constPoly(q(l[n]));
    for (let j = p + 1; j < n; j++) if (l[j] !== 0) reste = differencePoly(reste, produitPoly(constPoly(q(l[j])), valeurs[j] as Poly));
    valeurs[p] = produitPoly(constPoly(divQ(Q1, q(l[p]))), reste);
    sorties.push(`${combinaisonL(l.slice(0, n), vars)}=${l[n]}\\;\\Rightarrow\\;${vars[p]}=${affineL(valeurs[p] as Poly)}`);
  }
  return { valeurs: valeurs as Poly[], lignes: sorties, libres };
}

export { sommePoly };
