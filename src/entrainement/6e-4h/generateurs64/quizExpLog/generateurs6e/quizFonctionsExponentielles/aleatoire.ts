// Copie 6e (4h) de `src/entrainement/6e-6h/generateurs6e/quizFonctionsExponentielles/aleatoire.ts` (64gen15, « Fonctions exponentielles et logarithmes »).
export function randomInt(min: number, max: number): number {
  return min + Math.floor(Math.random() * (max - min + 1));
}
