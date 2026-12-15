// Copie 6e (4h) de `6e-6h/generateurs6e/loiUniformeContinue/index.ts` (64gen89 ← 6gen115, « Variables aléatoires et lois de probabilités », chantier GÉNÉRATEURS A du chapitre 7, 15/12/2026) — copiée pour que les deux années puissent diverger.
import type { Exercice115, Variante115 } from "./core/loiUniformeContinue";
import { tirer115 } from "./core/loiUniformeContinue";

/**
 * Couche A — générateur de `64gen89` « Loi uniforme continue » (copie 6e (4h) de `6gen115`). `Math.random()` seul (le
 * `?code=` rejoue le tirage). Décomposition gardée pour le manuel 4h (synthèse 7, 7.17–7.18 ; ex. 6, 32 b) : X uniforme sur
 * [a ; b] → densité 1/(b − a) → une probabilité comme aire d'un rectangle (intervalle intérieur, « au moins c », « au plus c »,
 * ou intervalle qui déborde de [a ; b] : la densité y est nulle, on garde l'intersection) → E(X) = (a + b)/2 → V(X) = (b − a)²/12
 * et σ(X). Variante RETIRÉE : `inverse` (retrouver a et b à partir de E et V — aucun exercice du manuel 4h) : retirée du
 * catalogue et du tirage (son code reste, jamais appelé). `direct` garde son rang 0 : à graine égale, même instance que 6gen115.
 */

export const CATALOGUE_115: { id: Variante115; label: string }[] = [{ id: "direct", label: "Densité, probabilité (intervalle qui peut déborder), E, V, σ" }];

export function construireAvecVariante115(_id: string): Exercice115 {
  return tirer115("direct");
}

export function genererExercice115(): Exercice115 {
  return tirer115("direct");
}
