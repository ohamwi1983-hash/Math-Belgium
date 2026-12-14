import type { ProfilInstance } from "../../../export/genererFeuilleExercices";
import type { ExerciceOP } from "./index";

/** Profil de `64gen40` (copie de celui de `56gen148`) : les verdicts (orthogonaux, rectangle, nombre de solutions) ne sont jamais des cas particuliers ;
 * `forme` = famille (avec « points » pour le paramètre dans un point). Aucun `calcul` (démarche évaluée). */
export const profilOrthogonaliteParametres64 = (e: ExerciceOP): ProfilInstance => ({ casParticulier: null, forme: e.points ? "points" : e.famille });
