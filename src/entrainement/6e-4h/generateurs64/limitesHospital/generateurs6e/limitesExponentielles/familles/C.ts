// Copie 6e (4h) de `src/entrainement/6e-6h/generateurs6e/limitesExponentielles/familles/C.ts` (64gen9, « Fonctions exponentielles et logarithmes »).
import type { ExerciceLimiteC } from "../../../../../../6e-6h/core6e/limitesExponentielles.types";
import { tirerParmi } from "../aleatoire";

/**
 * Famille C — produit, FI ∞·0, 2 écrans (facteurs, globale). f(x) = x^r · e^(−x^s), x→+∞.
 * r∈{1,2}, s∈{2,3} — tous deux positifs, donc les 3 limites sont STRUCTURELLEMENT FIXES quel que
 * soit le tirage (aucune "cible d'abord" nécessaire, contrairement aux autres familles) :
 * `x^r→+∞` (r>0), `e^(−x^s)→0` (s>0, x→+∞ ⟹ −x^s→−∞), et le produit → 0 (dominance de la
 * décroissance exponentielle sur la croissance polynomiale, quel que soit r/s).
 */
export function construireC(): ExerciceLimiteC {
  const r = tirerParmi([1, 2] as const);
  const s = tirerParmi([2, 3] as const);
  const quotient = Math.random() < 0.5;
  return { famille: "C", r, s, quotient, limiteFacteur1: { type: "plus_infini" }, limiteFacteur2: quotient ? { type: "plus_infini" } : { type: "zero" }, limiteGlobale: 0 };
}
