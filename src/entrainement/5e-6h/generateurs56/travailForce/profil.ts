import type { ProfilInstance } from "../../../export/genererFeuilleExercices";
import type { ExerciceTF } from "./index";

/** Profil de `56gen150` : la nature est un verdict (jamais un cas particulier, même nulle) ; angles non remarquables et
 * pentes `calculatrice`, le reste sans `calcul`. */
export const profilTravailForce = (e: ExerciceTF): ProfilInstance => ({
  casParticulier: null,
  ...((e.famille === "angle" && ![0, 90, 180].includes(e.theta)) || e.famille === "pente" ? { calcul: "calculatrice" as const } : {}),
});
