import { adaptateurMixte } from "../../commun56/adaptateurMixte";
import { adaptateurEvaluationLectureGraphiqueLimites } from "./exportEvaluation";
import { adaptateurFormes, estFormes } from "./formes56";

/** Adaptateur papier de 56gen56 : celui de la copie de 5gen22 pour ses variantes (tirage libre, indices, `?code=`
 * inchangés), puis les trois « formes du manuel » en fin de catalogue. */
export const adaptateurEvaluation56gen56 = adaptateurMixte(adaptateurEvaluationLectureGraphiqueLimites, adaptateurFormes, estFormes);
