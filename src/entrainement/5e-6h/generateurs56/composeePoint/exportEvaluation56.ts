import { adaptateurMixte } from "../../commun56/adaptateurMixte";
import { adaptateurEvaluationComposeePoint } from "./exportEvaluation";
import { adaptateurContexte, estContexte } from "./contexte56";

/** Adaptateur papier de 56gen53 : celui de la copie de 5gen60 pour ses variantes (tirage libre, indices, `?code=`
 * inchangés), puis les variantes « en contexte » (exploration 2 du manuel) en fin de catalogue. */
export const adaptateurEvaluation56gen53 = adaptateurMixte(adaptateurEvaluationComposeePoint, adaptateurContexte, estContexte);
