// Copie 6e (4h) de `6e-6h/generateurs6e/denombrementFondamental/familleB.ts` (64gen70 ← 6gen43, « Analyse combinatoire », chantier GÉNÉRATEURS A du chapitre 6, 14/12/2026) — copiée pour que les deux années puissent diverger.
import type { ExerciceDenombrementB } from "./core/denombrementFondamental.types";
import { tirerEntier } from "./aleatoire";

/** Famille B de `6gen43` — diagonales d'un polygone convexe, D(n) = n(n − 3)/2. 6e (4h) : directe seulement (ex. 8) ;
 * « trouver n » (équation du second degré) retirée. */

export function calculerDiagonales(n: number): number {
  return (n * (n - 3)) / 2;
}

export function construireDirect(n: number = tirerEntier(5, 20)): ExerciceDenombrementB {
  const diagonales = calculerDiagonales(n);
  return { famille: "B", sousType: "direct", n, diagonales };
}
