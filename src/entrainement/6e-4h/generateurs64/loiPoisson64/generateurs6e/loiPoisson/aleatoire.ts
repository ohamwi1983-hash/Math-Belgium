// Copie 6e (4h) de `src/entrainement/6e-6h/generateurs6e/loiPoisson/aleatoire.ts` (64gen95, « Variables aléatoires et lois de probabilités », chantier GÉNÉRATEURS B du 15/12/2026).
/**
 * Couche A (6e) — petits utilitaires de tirage aléatoire PROPRES à `6gen53` (`familleA.ts`/
 * `familleB.ts` de ce dossier uniquement) — mirroir `generateurs6e/loiBinomiale/aleatoire.ts`
 * (6gen50), duplication assumée (voir CLAUDE.md).
 */

export function tirerEntier(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function tirerParmi<T>(candidats: readonly T[]): T {
  return candidats[Math.floor(Math.random() * candidats.length)];
}
