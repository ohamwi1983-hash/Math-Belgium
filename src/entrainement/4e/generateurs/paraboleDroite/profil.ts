import type { ProfilInstance } from "../../../export/genererFeuilleExercices";
import type { ExerciceParaboleDroite } from "../../core/paraboleDroite.types";
import { LIBELLE_CAS_SECOND_DEGRE } from "../profilsEvaluation4eCh2Ch3";

/**
 * Profil d'instance de gen118 pour le TIRAGE ÉQUILIBRÉ des évaluations.
 * - La VARIANTE fixe le type de droite (oblique, horizontale) ; `forme` = la variante (même
 *   démarche dans toutes les instances).
 * - Le nombre de points communs (2, 1 ou 0) est un VERDICT (ce que l'élève doit découvrir) : jamais
 *   dans le profil, il reste tiré au hasard dans chaque série (70 / 15 / 15 %).
 * - Cas particulier (décision du professeur, 10/12/2026 ; même libellé que gen1) : f(x) = g(x) donne
 *   une équation INCOMPLÈTE (b = 0 ou c = 0) alors qu'il y a des points communs — Δ remplacé par une
 *   mise en évidence (souvent x = 0) ou une racine carrée. « Aucun point commun » reste un verdict,
 *   jamais filtré. Pas de `calcul` (racines et coordonnées entières).
 */
export const LIBELLE_CAS_PARABOLE_DROITE = LIBELLE_CAS_SECOND_DEGRE;

export function profilParaboleDroite(e: ExerciceParaboleDroite): ProfilInstance {
  const incomplete = (e.h[1] === 0 || e.h[2] === 0) && e.communs.length > 0;
  return { casParticulier: incomplete ? "equation-incomplete" : null, forme: e.variante };
}
