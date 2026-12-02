import { adaptateurMixte } from "../../commun56/adaptateurMixte";
import { adaptateurEvaluationArcSecteur } from "./exportEvaluation";
import { adaptateurDegres, estDegres } from "./degres56";

/** Adaptateur papier de 56gen30 : celui de la copie de 5gen6 pour ses variantes (tirage libre, indices,
 * `?code=` inchangés), puis « en degrés » et « cercle partagé en n arcs » en fin de catalogue. */
export const adaptateurEvaluation56gen30 = adaptateurMixte(adaptateurEvaluationArcSecteur, adaptateurDegres, estDegres);
