import type { ProfilInstance } from "../../../export/genererFeuilleExercices";
import type { ExerciceDetectiveFonctions } from "../../core5e/detectiveFonctions.types";
import { numeroLigneFausse } from "../../ui5e/formatDetectiveFonctions";

/**
 * Profil d'instance (tirage équilibré, `AdaptateurFeuilleExercices.profilInstance`) sorti de
 * `exportEvaluation.ts` le 10/12/2026 : module LÉGER, importé aussi par l'appli du générateur (tirages neufs
 * sans cas particulier, `export/casParticulierFacultatif.ts`) sans y embarquer l'adaptateur papier.
 */

/** `forme` = scénario | ligne fausse (même copie d'une série à l'autre pour une même variante) ;
 * cas particulier : le domaine vide (« union », b < a), décision de l'utilisateur. */
export function profilDetectiveFonctions(e: ExerciceDetectiveFonctions): ProfilInstance {
  // Pas de `calcul` (revue des profils, 24/11/2026) : la calculatrice ne donne pas la réponse, tiré
  // que la calculatrice soit interdite ou autorisée.
  return { casParticulier: e.scenario === "U" && e.d.a > e.d.b ? "domaine-vide" : null, forme: `${e.scenario}|L${numeroLigneFausse(e)}` };
}
