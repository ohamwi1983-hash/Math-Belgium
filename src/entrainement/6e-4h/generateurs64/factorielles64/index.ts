// Copie 6e (4h) de `6e-6h/generateurs6e/equationsCombinatoires/index.ts` (64gen72 ← 6gen101, « Analyse combinatoire », chantier GÉNÉRATEURS A du chapitre 6, 14/12/2026) — copiée pour que les deux années puissent diverger.
import type { Exercice101, Variante101 } from "./core/equationsCombinatoires";

/**
 * Couche A — générateur de `64gen72` (copie ajustée de `6gen101`). `Math.random()` seul (le `?code=` rejoue le tirage).
 * MÊMES tirages que 6gen101 pour les variantes gardées : m d'abord, puis V = P(m) ; l'écran 2 demande V.
 * Retirées (6e (4h)) : « Cₙ² + n = nombre » et « symétrie » (voir `core/equationsCombinatoires.ts`).
 */

const parmi = <T,>(t: readonly T[]): T => t[Math.floor(Math.random() * t.length)]!;
const entier = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1));

function tirer(variante: Variante101): Exercice101 {
  switch (variante) {
    case "quotient": {
      const s = parmi([-1, 0, 1, 2]);
      const m = entier(4, 12);
      // (n+s)(n+s−1) = V avec n + s = m.
      return { variante, s, sol: m - s, V: m * (m - 1) };
    }
    case "arrangement": {
      const m = entier(5, 16);
      return { variante, s: 0, sol: m, V: m * (m - 1) };
    }
    case "combinaison": {
      const m = entier(5, 20);
      return { variante, s: 0, sol: m, V: (m * (m - 1)) / 2 };
    }
  }
}

export const CATALOGUE_101: { id: Variante101; label: string }[] = [
  { id: "quotient", label: "Quotient de factorielles : simplifier, puis calculer" },
  { id: "arrangement", label: "Arrangement Aₙ² : polynôme, puis valeur" },
  { id: "combinaison", label: "Combinaison Cₙ² : polynôme, puis valeur" },
];

export function construireAvecVariante101(id: string): Exercice101 {
  const v = CATALOGUE_101.find((x) => x.id === id);
  return tirer(v ? v.id : parmi(CATALOGUE_101).id);
}

export function genererExercice101(): Exercice101 {
  return tirer(parmi(CATALOGUE_101).id);
}
