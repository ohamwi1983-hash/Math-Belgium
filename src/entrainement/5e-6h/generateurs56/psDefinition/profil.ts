import type { ProfilInstance } from "../../../export/genererFeuilleExercices";
import type { ExercicePD } from "./index";

/** Profil de `56gen143` (module léger, lu par l'appli et par l'adaptateur) : angle droit = cas particulier facultatif
 * (produit nul lisible) ; valeurs exactes des angles remarquables `exacte`, le reste `calculatrice`. La famille
 * Cauchy-Schwarz impossible n'a pas de `calcul` (le verdict se décide sans calculatrice). */
export const profilPsDefinition = (e: ExercicePD): ProfilInstance => ({
  casParticulier: e.famille === "remarquable" && e.theta === 90 ? "angle-droit" : null,
  ...(e.famille === "remarquable" ? { calcul: "exacte" as const } : e.famille === "quelconque" || e.theta !== null ? { calcul: "calculatrice" as const } : {}),
});
