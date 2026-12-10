import type { ProfilInstance } from "../../../export/genererFeuilleExercices";
import type { ExerciceLectureCercle } from "../../core/lectureCercle.types";
import { position } from "../../moteur/modeleLectureCercle";

/**
 * Profil d'instance de gen122 (tirage équilibré, `.claude/rules/feuilles-evaluations.md`).
 *
 * - Cas particuliers : M dans le quadrant I (aucun signe à chercher, θ est l'angle du premier
 *   quadrant — même case que gen14 et gen15) ; M sur l'axe horizontal, θ = 0° ou 180° (décision du
 *   professeur, 10/12/2026 : cos θ = ±1, sin θ = 0, tan θ = 0 se lisent sans rien chercher).
 * - 90° et 270° ne sont PAS un cas particulier : « tan θ n'est pas définie » est un verdict de
 *   l'écran 3, et le filtrer rendrait la réponse « définie » toujours vraie. Depuis le 10/12/2026, les
 *   16 angles sont équiprobables (`tirerAngle`) : un tirage par défaut (11 angles) donne 2/11 ≈ 18 %
 *   de « n'est pas définie ».
 * - `calcul: 'exacte'` : tout est exact — tiré seulement en « calculatrice interdite » (même choix que
 *   gen14–gen18 et gen76, décision de l'utilisateur du 24/11/2026).
 */
export const LIBELLE_CAS_LECTURE_CERCLE =
  "Inclure un cas particulier (angle du premier quadrant : tous les signes positifs ; ou angle de 0° ou 180° : valeurs lues sur l'axe)";

export function profilLectureCercle(e: ExerciceLectureCercle): ProfilInstance {
  const p = position(e);
  return { casParticulier: p === "I" ? "quadrant-I" : p === "axe-horizontal" ? "axe-horizontal" : null, calcul: "exacte" };
}
