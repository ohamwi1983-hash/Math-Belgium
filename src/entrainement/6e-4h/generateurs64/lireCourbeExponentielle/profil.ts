// Copie 6e (4h) de `6e-6h/generateurs6e/lireCourbeExponentielle/profil.ts` (64gen3 ← 6gen148, chantier GÉNÉRATEURS A du 14/12/2026) — copiée pour que les deux années puissent diverger.
import type { ProfilInstance } from "../../../export/genererFeuilleExercices";
import type { ExerciceLireCourbeExpo } from "./core/lireCourbeExponentielle";

/**
 * Profil d'instance (tirage équilibré, `AdaptateurFeuilleExercices.profilInstance`) sorti de
 * `exportEvaluation.ts` le 10/12/2026 : module LÉGER, importé aussi par l'appli du générateur (tirages neufs
 * sans cas particulier, `export/casParticulierFacultatif.ts`) sans y embarquer l'adaptateur papier.
 */

export function profilLireCourbeExpo(e: ExerciceLireCourbeExpo): ProfilInstance {
  return { casParticulier: e.c === 0 ? "asymptote-axe" : null, forme: e.variante };
}
