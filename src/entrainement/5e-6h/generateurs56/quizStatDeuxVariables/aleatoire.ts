// Copie 5e (6h) de `5e-4h/generateurs5e/quizStatDeuxVariables5e/aleatoire.ts` (56gen118 ← 5gen82, chapitre « Statistique à deux variables » du 08/12/2026) — copiée pour que les deux années puissent diverger.
export function randomInt(min: number, max: number): number {
  return min + Math.floor(Math.random() * (max - min + 1));
}
