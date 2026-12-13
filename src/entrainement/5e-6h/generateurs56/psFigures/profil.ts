import type { ProfilInstance } from "../../../export/genererFeuilleExercices";
import type { ExercicePF } from "./index";

/** Profil de `56gen145` : aucun cas particulier (l'angle droit est à lire dans la figure : c'est le raisonnement) ;
 * `forme` = méthode (angle ⁄ projeté) ; aucun `calcul` (la calculatrice ne donne pas l'angle d'une figure). */
export const profilPsFigures = (e: ExercicePF): ProfilInstance => ({ casParticulier: null, forme: e.gabarit.pied ? "projete" : "angle" });
