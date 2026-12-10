import type { ProfilInstance } from "../../../export/genererFeuilleExercices";
import type { ExerciceInequationTrigo } from "../../core5e/inequationsTrigo";

/**
 * Profil d'instance (tirage équilibré, `AdaptateurFeuilleExercices.profilInstance`) sorti de
 * `exportEvaluation.ts` le 10/12/2026 : module LÉGER, importé aussi par l'appli du générateur (tirages neufs
 * sans cas particulier, `export/casParticulierFacultatif.ts`) sans y embarquer l'adaptateur papier.
 */

/** Cas particulier (décision de l'utilisateur) : inéquation toujours vraie / toujours fausse.
 * `forme` = fonction et sens après isolement inversé ou non (structure reproduite d'une série à
 * l'autre) ; toujours des valeurs exactes. */
export function profilInequationTrigo(e: ExerciceInequationTrigo): ProfilInstance {
  // Pas de `calcul` (revue des profils, 24/11/2026) : la calculatrice ne donne pas la réponse, tiré
  // que la calculatrice soit interdite ou autorisée.
  return { casParticulier: e.cas ? "toujours" : null, forme: `${e.fonction}|${e.inversion ? "inverse" : "direct"}` };
}
