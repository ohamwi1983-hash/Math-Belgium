import { adaptateurMixte } from "../../commun56/adaptateurMixte";
import { adaptateurEvaluationAnglesRadians } from "./exportEvaluation";
import { adaptateurPrincipale, estPrincipale } from "./principale56";

/** Adaptateur papier de 56gen33 : celui de la copie de 5gen51 pour ses variantes (tirage libre, indices,
 * `?code=` inchangés), puis « mesure principale » en fin de catalogue. */
export const adaptateurEvaluation56gen33 = adaptateurMixte(adaptateurEvaluationAnglesRadians, adaptateurPrincipale, estPrincipale);
