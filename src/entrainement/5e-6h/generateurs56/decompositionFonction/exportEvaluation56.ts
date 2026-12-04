import { adaptateurMixte } from "../../commun56/adaptateurMixte";
import { adaptateurEvaluationDecompositionFonction } from "./exportEvaluation";
import { adaptateurTrigoDecomp, estTrigoDecomp } from "./trigo56";

/** Adaptateur papier de 56gen52 : celui de la copie de 5gen2 pour ses variantes (tirage libre, indices, `?code=`
 * inchangés), puis « étages du manuel » en fin de catalogue. */
export const adaptateurEvaluation56gen52 = adaptateurMixte(adaptateurEvaluationDecompositionFonction, adaptateurTrigoDecomp, estTrigoDecomp);
