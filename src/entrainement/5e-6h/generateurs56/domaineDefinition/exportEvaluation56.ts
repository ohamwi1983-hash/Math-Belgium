import { adaptateurMixte } from "../../commun56/adaptateurMixte";
import { adaptateurEvaluationDomaineDefinition } from "./exportEvaluation";
import { adaptateurIrr, estIrr } from "./irrationnelles56";

/** Adaptateur papier de 56gen51 : celui de la copie de 5gen1 pour ses variantes (tirage libre, indices, `?code=`
 * inchangés), puis les fonctions irrationnelles du manuel en fin de catalogue. */
export const adaptateurEvaluation56gen51 = adaptateurMixte(adaptateurEvaluationDomaineDefinition, adaptateurIrr, estIrr);
