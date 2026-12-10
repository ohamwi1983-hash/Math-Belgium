import type { ProfilInstance } from "../../../../export/genererFeuilleExercices";
import type { ExerciceDomaineParImage } from "../../../../5e-4h/core5e/domaineParImage";

/**
 * Profil d'instance (tirage équilibré, `AdaptateurFeuilleExercices.profilInstance`) sorti de
 * `exportEvaluation.ts` le 10/12/2026 : module LÉGER, importé aussi par l'appli du générateur (tirages neufs
 * sans cas particulier, `export/casParticulierFacultatif.ts`) sans y embarquer l'adaptateur papier.
 */

/** Cas particulier : domaine vide (décision de l'utilisateur). `forme` = famille de g (structure
 * reproduite d'une série à l'autre) ; tout est exact. */
export function profilDomaineParImage(e: ExerciceDomaineParImage): ProfilInstance {
  // Pas de `calcul` (revue des profils, 24/11/2026) : la calculatrice ne donne pas la réponse, tiré
  // que la calculatrice soit interdite ou autorisée.
  return { casParticulier: e.cas === "vide" ? "domaine-vide" : null, forme: e.g.famille };
}
