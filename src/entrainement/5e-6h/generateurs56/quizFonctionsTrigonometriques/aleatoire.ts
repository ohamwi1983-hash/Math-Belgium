// Copie 5e (6h) de `5e-4h/generateurs5e/quizTrigonometrie5e/aleatoire.ts` (56gen42 ← 5gen40, chantier D2 du 02/12/2026) — copiée pour que les deux années puissent diverger.
export function randomInt(min: number, max: number): number {
  return min + Math.floor(Math.random() * (max - min + 1));
}
