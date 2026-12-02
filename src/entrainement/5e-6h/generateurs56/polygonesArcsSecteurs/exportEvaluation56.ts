import { adaptateurMixte } from "../../commun56/adaptateurMixte";
import { adaptateurEvaluationPolygonesArcsSecteurs } from "./exportEvaluation";
import { adaptateurInscrit, estInscrit } from "./inscrit56";

/** Adaptateur papier de 56gen31 : celui de la copie de 5gen7 pour ses variantes (tirage libre, indices,
 * `?code=` inchangés), puis « polygone inscrit et figure composée » en fin de catalogue. */
export const adaptateurEvaluation56gen31 = adaptateurMixte(adaptateurEvaluationPolygonesArcsSecteurs, adaptateurInscrit, estInscrit);
