// Copie 6e (4h) de `src/entrainement/6e-6h/generateurs6e/limitesExponentielles/index.ts` (64gen9, « Fonctions exponentielles et logarithmes »).
/**
 * 64gen9 « Limites et règle de l'Hospital » — copie 6e (4h) de 6gen6 (« Calcul de limites, fonctions exponentielles »),
 * TROIS familles sur neuf.
 *
 * Décomposition (familles gardées, écrans) — exercices du manuel 4h :
 * - A « limite directe » (2 écrans : limite de l'exposant, puis limite de la puissance) — sous-cas « puissance »
 *   k^{g(x)} en ±∞ avec g affine ou ±x² (ex. 27, série 1 a–h : 4ˣ, 2^{−x}, (0,35)^{1−x}, 7^{2x+3}, (0,5)^{−x²}) ;
 *   sous-cas « fraction » e^{N(x)/x^s} en 0⁺ / 0⁻ (même méthode : limite de l'exposant d'abord ; ex. 27, série 2 d) ;
 * - C « puissance de x et exponentielle, produit ou quotient » (2 écrans : limites des deux facteurs, forme
 *   indéterminée ∞/∞ ou 0·∞, puis limite) — x·e^{−x²}, x/eˣ, x²/e^{x³}… (ex. 12 b, 27 série 1 i–l, série 2 a, b) ;
 * - H « règle de l'Hospital, forme 0/0 » (4 écrans : forme, dérivée du numérateur, dérivée du dénominateur, limite) —
 *   (a^{k(x−x₀)} − 1)/(m(x − x₀)) et son inverse (la règle de l'Hospital, avec ses exemples 0/0, et la dérivée
 *   (a^{u})′ = u′·aᵘ·ln a de la synthèse).
 * Petit ajustement (C, aide de la limite) : la règle de l'Hospital est citée comme méthode — le manuel 4h ne présente
 * pas les « croissances comparées » comme une règle.
 * Retirées : B (somme exponentielle + polynôme, ∞ − ∞ levé par dominance), I (sinus), J (arcfonction), K (deux
 * applications 0/0 successives), L (limites qui mènent au nombre e), N (puissance d'une puissance, ∞⁰) — aucun
 * exercice du manuel 4h.
 * Limites de logarithmes (ex. 27, série 2 e–i ; ex. 12 c 2) : non couvertes (6gen17 les lève par la « hiérarchie des
 * croissances », que le manuel 4h remplace par la règle de l'Hospital).
 */
import type { ExerciceLimiteExponentielle, FamilleLimiteExponentielle } from "../../../../../6e-6h/core6e/limitesExponentielles.types";
import { construireA } from "./familles/A";
import { construireC } from "./familles/C";
import { construireH } from "./familles/H";

export type FamilleLimites64 = Extract<FamilleLimiteExponentielle, "A" | "C" | "H">;

/** `retiree` gardé dans le type (l'appli copiée filtre encore les entrées retirées) ; aucune ici. */
export const CATALOGUE_FAMILLES: { id: FamilleLimites64; label: string; retiree?: boolean }[] = [
  { id: "A", label: "A — Limite directe" },
  { id: "C", label: "C — Puissance de x et exponentielle (produit ou quotient)" },
  { id: "H", label: "H — Règle de l'Hospital, exponentielle et affine" },
];

const CONSTRUCTEURS: Record<FamilleLimites64, () => ExerciceLimiteExponentielle> = {
  A: construireA,
  C: construireC,
  H: construireH,
};

export function construireAvecFamilleId(familleId: FamilleLimites64): ExerciceLimiteExponentielle {
  return CONSTRUCTEURS[familleId]();
}

/** Tirage équiprobable des trois familles gardées. */
export function tirerFamillePonderee(): FamilleLimites64 {
  return CATALOGUE_FAMILLES[Math.floor(Math.random() * CATALOGUE_FAMILLES.length)].id;
}

export function genererExerciceLimiteExponentielle(): ExerciceLimiteExponentielle {
  return construireAvecFamilleId(tirerFamillePonderee());
}
