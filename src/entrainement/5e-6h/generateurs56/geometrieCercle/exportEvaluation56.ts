import { adaptateurMixte } from "../../commun56/adaptateurMixte";
import { adaptateurEvaluationGeometrieCercle } from "./exportEvaluation";
import { adaptateurContextes56, estContexte56 } from "./contextes56";

/** Adaptateur papier de 56gen32 : celui de la copie de 5gen12 pour ses scénarios (tirage libre, indices,
 * `?code=` inchangés), puis « terrain de jeu » et « fragment de plat » en fin de catalogue. */
export const adaptateurEvaluation56gen32 = adaptateurMixte(adaptateurEvaluationGeometrieCercle, adaptateurContextes56, estContexte56);
