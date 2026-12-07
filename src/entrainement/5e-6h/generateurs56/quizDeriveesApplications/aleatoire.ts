// Copie 5e (6h) de `5e-4h/generateurs5e/quizDerivees5e/aleatoire.ts` (56gen101 ← 5gen43, chantier D2 « Dérivées et applications » du 07/12/2026) — copiée pour que les deux années puissent diverger.
export function randomInt(min: number, max: number): number {
  return min + Math.floor(Math.random() * (max - min + 1));
}
