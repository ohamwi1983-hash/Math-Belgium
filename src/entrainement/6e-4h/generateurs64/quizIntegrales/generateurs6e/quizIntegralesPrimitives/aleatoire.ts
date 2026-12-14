// Copie 6e (4h) de `src/entrainement/6e-6h/generateurs6e/quizIntegralesPrimitives/aleatoire.ts` (64gen27, « Intégrales et primitives »).
export function randomInt(min: number, max: number): number {
  return min + Math.floor(Math.random() * (max - min + 1));
}
