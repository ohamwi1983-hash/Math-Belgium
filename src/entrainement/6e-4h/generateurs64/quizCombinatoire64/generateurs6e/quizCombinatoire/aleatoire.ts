// Copie 6e (4h) de `src/entrainement/6e-6h/generateurs6e/quizCombinatoire/aleatoire.ts` (64gen80, « Analyse combinatoire », chantier GÉNÉRATEURS B du 14/12/2026).
export function randomInt(min: number, max: number): number {
  return min + Math.floor(Math.random() * (max - min + 1));
}
