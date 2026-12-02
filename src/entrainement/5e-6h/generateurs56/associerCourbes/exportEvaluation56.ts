import { adaptateurMixte } from "../../commun56/adaptateurMixte";
import { adaptateurEvaluationAssocierCourbes } from "./exportEvaluation";
import { adaptateurEquiv, estEquiv } from "./equivalentes56";

/** Adaptateur papier de 56gen37 : celui de la copie de 5gen53 pour ses variantes (tirage libre, indices,
 * `?code=` inchangés), puis « expressions équivalentes » en fin de catalogue. */
export const adaptateurEvaluation56gen37 = adaptateurMixte(adaptateurEvaluationAssocierCourbes, adaptateurEquiv, estEquiv);
