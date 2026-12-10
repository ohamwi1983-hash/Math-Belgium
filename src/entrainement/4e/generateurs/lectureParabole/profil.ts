import type { ProfilInstance } from "../../../export/genererFeuilleExercices";
import type { ExerciceLectureParabole } from "../../core/lectureParabole.types";

/**
 * Profil d'instance de gen123 (tirage équilibré, `.claude/rules/feuilles-evaluations.md`).
 * - La VARIANTE (deux zéros, un zéro, aucun zéro) est la réponse de l'écran « zéros » : un verdict,
 *   regroupé dans `groupe_zeros` (panneau d'évaluation) ; `construirePlan` distribue les membres
 *   d'une série à l'autre. `forme` = la variante réelle (c'est elle que le plan porte).
 * - Les signes de a, b et c sont des issues de la lecture, tirées au hasard (jamais dans le profil).
 * - Cas particulier (décision du professeur, 10/12/2026) : sommet sur l'axe des y (xS = 0, donc
 *   b = 0, f(0) = yS, zéros symétriques ; en « un zéro », sommet à l'origine) — la lecture se fait
 *   sans rien chercher. Pas de `calcul` (tout est entier).
 */
export const LIBELLE_CAS_LECTURE_PARABOLE = "Inclure un cas particulier (sommet sur l'axe des y : b = 0)";

export function profilLectureParabole(e: ExerciceLectureParabole): ProfilInstance {
  return { casParticulier: e.xS === 0 ? "sommet-sur-oy" : null, forme: e.variante };
}
