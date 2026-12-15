// Copie 6e (4h) de `src/entrainement/6e-6h/generateurs6e/loiNormale/index.ts` (64gen90, « Variables aléatoires et lois de probabilités », chantier GÉNÉRATEURS B du 15/12/2026).
import type { ExerciceLoiNormale } from "../../core6e/loiNormale.types";
import { construireFamilleB, construireFamilleD } from "./familles";

export { construireFamilleB, construireFamilleD } from "./familles";

/**
 * `64gen90` « Loi normale » (6e (4h), « Variables aléatoires et lois de probabilités », point « calculer une probabilité
 * avec la loi normale ») — copie ALLÉGÉE de `6gen51`. Familles gardées, d'après les exercices du manuel 4h :
 * - B : X suit N(μ, σ) en contexte, sens direct — P(X ≤ x), P(X ≥ x), P(x₁ ≤ X ≤ x₂) (ex. 20 b, 22, 23 ; effectif
 *   attendu comme à l'ex. 24) : z = (x − μ)/σ, écriture avec Φ, probabilité ;
 * - D : sens inverse en contexte — P(X ≤ a) = p, P(X ≥ a) = p, P(μ ≤ X ≤ a) = p (ex. 20 d 1–3, 31 a b) : égalité de
 *   table, z, puis a = μ + zσ.
 * RETIRÉES (tirage et catalogue ; leurs branches de texte restent inaccessibles) : A (Z seule, sens direct) et C (sens
 * inverse sur Z) — ex. 20 a, 20 c, faits par 64gen91 « Lire la table de Φ » ; E (68,3 ⁄ 95,4 ⁄ 99,7 %) — ex. 24, 25, faits
 * par 64gen92 ; D « intervalle centré sur μ » (aucun exercice du manuel 4h de cette forme). Pas de correction de continuité.
 */

export type IdVarianteLoiNormale = "B_inferieur" | "B_superieur" | "B_intervalle" | "D_cumulee" | "D_symetrique" | "D_superieure";

export const CATALOGUE_VARIANTES: { id: IdVarianteLoiNormale; label: string }[] = [
  { id: "B_inferieur", label: "B — X suit N(μ, σ) : P(X ≤ x)" },
  { id: "B_superieur", label: "B — X suit N(μ, σ) : P(X ≥ x)" },
  { id: "B_intervalle", label: "B — X suit N(μ, σ) : P(x₁ ≤ X ≤ x₂)" },
  { id: "D_cumulee", label: "D — Sens inverse en contexte : P(X ≤ a) = p" },
  { id: "D_symetrique", label: "D — Sens inverse en contexte : P(μ ≤ X ≤ a) = p" },
  { id: "D_superieure", label: "D — Sens inverse en contexte : P(X ≥ a) = p" },
];

export function construireAvecVarianteId(id: IdVarianteLoiNormale | string): ExerciceLoiNormale {
  switch (id) {
    case "B_inferieur":
      return construireFamilleB("inferieur");
    case "B_superieur":
      return construireFamilleB("superieur");
    case "B_intervalle":
      return construireFamilleB("intervalle");
    case "D_cumulee":
      return construireFamilleD("inferieur");
    case "D_symetrique":
      return construireFamilleD("depuisZero");
    case "D_superieure":
      return construireFamilleD("superieur");
    default:
      return genererExerciceLoiNormale();
  }
}

/** Tirage libre : famille B ou D à parts égales, puis sa forme. */
export function genererExerciceLoiNormale(): ExerciceLoiNormale {
  return Math.random() < 0.5 ? construireFamilleB() : construireFamilleD();
}
