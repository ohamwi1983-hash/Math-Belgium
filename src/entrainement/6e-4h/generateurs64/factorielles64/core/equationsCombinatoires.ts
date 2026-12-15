// Copie 6e (4h) de `6e-6h/core6e/equationsCombinatoires.ts` (64gen72 ← 6gen101, « Analyse combinatoire », chantier GÉNÉRATEURS A du chapitre 6, 14/12/2026) — copiée pour que les deux années puissent diverger.
/**
 * Couche A — modèle de `64gen72` « Factorielles : simplifier, puis calculer » (6e (4h), « Analyse combinatoire »,
 * point `permutations`), copie AJUSTÉE de `6gen101` « Factorielles et équations combinatoires ».
 *
 * Décomposition (manuel 4h, ex. 1) : le membre (n + s)!/(n + s − 2)!, Aₙ² ou Cₙ² se réécrit en polynôme α(n² + βn + γ)
 * (écran 1 de 6gen101, inchangé — ex. 1 b 2–3 : Aₙᵖ = n!/(n − p)!, (n + 1)!/(n − 1)! = n² + n) ; puis ce polynôme donne la
 * VALEUR d'un quotient de factorielles numérique, sans calculer de factorielle (ex. 1 a 5–7 : 70!/69!, 9!/6!, 15!/11!).
 * Ajustement de la copie : 6gen101 résolvait l'équation « membre = V » (second degré, racine négative rejetée) ; le
 * manuel 4h ne fait pas d'équation combinatoire (brief : « PAS les équations combinatoires ») — on garde les MÊMES
 * tirages (m, s, V = P(m)) mais l'écran 2 demande la valeur V au lieu de résoudre P(n) = V. Variantes « Cₙ² + n » et
 * « symétrie Cₙᵖ = Cₙ^q » (équations, symétrie du complément « triangle de Pascal ») retirées.
 */

export type Variante101 = "quotient" | "arrangement" | "combinaison";
export type Phase101 = "polynome" | "valeur";

export interface Exercice101 {
  variante: Variante101;
  /** Valeur de n à laquelle on calcule le membre (le « m » tiré). */
  sol: number;
  /** Valeur du membre en n = sol (réponse de l'écran 2). */
  V: number;
  /** Décalage du quotient (n+s)!/(n+s−2)! (variante « quotient ») ; 0 sinon. */
  s: number;
}

export function phases101(_e: Exercice101): Phase101[] {
  return ["polynome", "valeur"];
}

/** Coefficients du membre de gauche : α(n² + βn + γ). */
export function coefficients(e: Exercice101): { alpha: number; beta: number; gamma: number } {
  switch (e.variante) {
    case "quotient":
      return { alpha: 1, beta: 2 * e.s - 1, gamma: e.s * e.s - e.s };
    case "arrangement":
      return { alpha: 1, beta: -1, gamma: 0 };
    case "combinaison":
      return { alpha: 0.5, beta: -1, gamma: 0 };
  }
}

/** Polynôme du membre de gauche (fonction). */
export function polynome(e: Exercice101): (n: number) => number {
  const { alpha, beta, gamma } = coefficients(e);
  return (n) => alpha * (n * n + beta * n + gamma);
}

/** Plus petit n pour lequel le membre de gauche est défini. */
export function nMin(e: Exercice101): number {
  return e.variante === "quotient" ? 2 - e.s : 2;
}

/** Nombre écrit en haut du quotient numérique (n + s pour n = sol) ; m pour Aₘ², Cₘ². */
export const haut = (e: Exercice101): number => e.sol + e.s;
