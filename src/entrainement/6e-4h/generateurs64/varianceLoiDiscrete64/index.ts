// Copie 6e (4h) de `6e-6h/generateurs6e/varianceLoiDiscrete/index.ts` (64gen84 ← 6gen110, « Variables aléatoires et lois de probabilités », chantier GÉNÉRATEURS A du chapitre 7, 15/12/2026) — copiée pour que les deux années puissent diverger.
import type { Exercice110, Variante110 } from "./core/varianceLoiDiscrete";
import { tirer110 } from "./core/varianceLoiDiscrete";

/**
 * Couche A — générateur de `64gen84` « Variance et écart-type d'une loi discrète » (copie 6e (4h) de `6gen110`).
 * `Math.random()` seul (le `?code=` rejoue le tirage). Décomposition gardée pour le manuel 4h (synthèse 2, 7.4–7.5 ;
 * ex. 2 c, 3 b) : une loi discrète donnée en tableau → E(X) (somme pondérée) → E(X²) → V(X) = E(X²) − [E(X)]² → σ(X)
 * = √V(X) (décimal exact). Variante RETIRÉE : `risque` (deux jeux de même espérance, lequel est le plus risqué ? —
 * aucun exercice du manuel 4h) : retirée du catalogue et du tirage (son code reste, jamais appelé). `calcul` garde son
 * rang 0 : à graine égale, même instance que 6gen110.
 */

export const CATALOGUE_110: { id: Variante110; label: string }[] = [{ id: "calcul", label: "Calcul : E(X), E(X²), V(X) = E(X²) − [E(X)]², σ(X)" }];

export function construireAvecVariante110(_id: string): Exercice110 {
  return tirer110("calcul");
}

export function genererExercice110(): Exercice110 {
  return tirer110("calcul");
}
