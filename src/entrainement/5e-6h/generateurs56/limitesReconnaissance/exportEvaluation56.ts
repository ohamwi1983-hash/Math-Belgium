import { adaptateurMixte } from "../../commun56/adaptateurMixte";
import { adaptateurEvaluationLimites } from "./exportEvaluation";
import { adaptateurLimiteManuel, estLimiteManuel } from "./manuel56";

/** Adaptateur papier de 56gen57 : celui de la copie de 5gen20 pour ses variantes (tirage libre, indices, `?code=`
 * inchangés), puis « fonctions du manuel » en fin de catalogue. */
export const adaptateurEvaluation56gen57 = adaptateurMixte(adaptateurEvaluationLimites, adaptateurLimiteManuel, estLimiteManuel);
