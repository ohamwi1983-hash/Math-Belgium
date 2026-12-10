import type { ProfilInstance } from "../../../export/genererFeuilleExercices";
import type { ExerciceLireCourbeExpo } from "../../core6e/lireCourbeExponentielle";

/**
 * Profil d'instance (tirage équilibré, `AdaptateurFeuilleExercices.profilInstance`) sorti de
 * `exportEvaluation.ts` le 10/12/2026 : module LÉGER, importé aussi par l'appli du générateur (tirages neufs
 * sans cas particulier, `export/casParticulierFacultatif.ts`) sans y embarquer l'adaptateur papier.
 */

export function profilLireCourbeExpo(e: ExerciceLireCourbeExpo): ProfilInstance {
  return { casParticulier: e.c === 0 ? "asymptote-axe" : null, forme: e.variante };
}
