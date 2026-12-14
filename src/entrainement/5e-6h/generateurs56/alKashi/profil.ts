import type { ProfilInstance } from "../../../export/genererFeuilleExercices";
import type { ExerciceAK } from "./index";

/** Profil de `56gen149` : aucun cas particulier ; valeurs exactes (60°, 120° ; cosinus d'un angle par trois côtés)
 * sans `calcul` (démarche évaluée) ; le reste `calculatrice`. */
export const profilAlKashi = (e: ExerciceAK): ProfilInstance => ({ casParticulier: null, ...(e.famille === "cote" && e.exact ? {} : { calcul: "calculatrice" as const }) });
