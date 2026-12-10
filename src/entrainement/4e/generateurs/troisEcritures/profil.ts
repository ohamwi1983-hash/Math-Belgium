import type { ProfilInstance } from "../../../export/genererFeuilleExercices";
import type { ExerciceTroisEcritures } from "../../core/troisEcritures.types";

/**
 * Profil d'instance de gen126 pour le TIRAGE ÉQUILIBRÉ des évaluations (`.claude/rules/
 * feuilles-evaluations.md`, « Tirage équilibré »).
 * - La VARIANTE fixe l'écriture de départ ; `forme` = la variante seule.
 * - `depuisCanonique` : « deux zéros / aucun zéro » est le VERDICT de l'écran des zéros (tiré
 *   2/3 – 1/3 avant les nombres) — jamais un cas particulier, jamais dans `forme` (sinon la série B
 *   reproduirait le verdict de A). Aucun nom de variante ne donne ce verdict : pas de groupe à verdict.
 *   Niveau et durée sont CONSTANTS dans la variante (`criteresDifficulte`) : la feuille ne le trahit pas.
 * - Cas particulier (décision du professeur, 10/12/2026) : `depuisFactorisee` avec un zéro nul
 *   (f(x) = 2x(x + 6) : « 0 est une solution », développement en une ligne). Pas de `calcul`.
 */
export const LIBELLE_CAS_TROIS_ECRITURES = "Inclure un cas particulier (depuis la forme factorisée : 0 est un zéro)";

export function profilTroisEcritures(e: ExerciceTroisEcritures): ProfilInstance {
  const zeroNul = e.variante === "depuisFactorisee" && e.d !== null && (e.h - e.d === 0 || e.h + e.d === 0);
  return { casParticulier: zeroNul ? "zero-nul" : null, forme: e.variante };
}
