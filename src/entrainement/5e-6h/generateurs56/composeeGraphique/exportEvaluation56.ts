import { adaptateurMixte } from "../../commun56/adaptateurMixte";
import { adaptateurEvaluationComposeeGraphique } from "./exportEvaluation";
import { adaptateurRacineInverse, estRacineInverse } from "./racineInverse56";

/** Adaptateur papier de 56gen55 : celui de la copie de 5gen4 pour ses variantes (tirage libre, indices, `?code=`
 * inchangés), puis « racine et inverse » (exercice 16 du manuel) en fin de catalogue. */
export const adaptateurEvaluation56gen55 = adaptateurMixte(adaptateurEvaluationComposeeGraphique, adaptateurRacineInverse, estRacineInverse);
