// Copie 6e (4h) de `src/entrainement/6e-6h/generateurs6e/quizVariablesAleatoires/aleatoire.ts` (64gen97, « Variables aléatoires et lois de probabilités », chantier GÉNÉRATEURS B du 15/12/2026).
export function randomInt(min: number, max: number): number {
  return min + Math.floor(Math.random() * (max - min + 1));
}
