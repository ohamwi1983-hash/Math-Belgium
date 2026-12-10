import type { ProfilInstance } from "../../../export/genererFeuilleExercices";
import type { ExerciceTangentesLog } from "../../core6e/tangentesLogarithmiques.types";

/**
 * Profil de tirage équilibré de `6gen87` « Tangentes aux courbes logarithmiques »
 * (`.claude/rules/feuilles-evaluations.md`, « Tirage équilibré des évaluations »).
 *
 * - Le NOMBRE de tangentes parallèles (une ou deux) est un verdict : il n'entre ni dans `forme` ni
 *   dans un cas particulier et reste tiré à 50/50 dans chaque série.
 * - Cas particulier facultatif `ln-nul` (10/12/2026, audit « exercices bidons ») : variantes `point` et
 *   `origine`, point de contact où le logarithme vaut 0 (argument égal à 1 : x₀ = 1 pour ln x, log_b x,
 *   x ln x, ln(x)/x ; ax + b = 1 pour ln(ax + b)) — f(x₀) et f′(x₀) se lisent presque sans calcul.
 * - `forme` = variante + famille de f (même règle de dérivation, même type de calcul d'une série à
 *   l'autre, nombres différents). Variante fixée par question : chaque forme a une fréquence ≥ 1/5.
 * - Pas de `calcul` : toutes les valeurs sont exactes (fractions, ln, e, √e), faisables sans
 *   calculatrice — le générateur reste disponible calculatrice autorisée comme interdite.
 */
function logNulAuContact(e: ExerciceTangentesLog): boolean {
  if (e.variante === "parallele") return false;
  const c = e.contacts[0];
  if (!c) return false;
  switch (e.fonction.famille) {
    case "lnAffine":
      // ln(bx + c) en x₀ : argument 1 ⟺ aucun terme « ln(…) » dans f(x₀) (voir `pointLnAffine`).
      return !c.fx0.some((t) => t.atome.id.startsWith("ln"));
    case "lnQuad":
      return false;
    default: {
      const x0 = c.x0.reduce((s, t) => s + (t.n / t.d) * t.atome.valeur, 0);
      return Math.abs(x0 - 1) < 1e-12;
    }
  }
}

export function profilTangentesLog(e: ExerciceTangentesLog): ProfilInstance {
  return { casParticulier: logNulAuContact(e) ? "ln-nul" : null, forme: `${e.variante}-${e.fonction.famille}` };
}

export const LIBELLE_CAS_TANGENTES_LOG = "Inclure un cas particulier (point de contact où le logarithme vaut 0)";
