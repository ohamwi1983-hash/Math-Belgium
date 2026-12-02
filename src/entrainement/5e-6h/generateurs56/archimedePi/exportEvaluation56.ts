import { adaptateurMixte } from "../../commun56/adaptateurMixte";
import { adaptateurEvaluationArchimedePi } from "./exportEvaluation";
import { adaptateurTableur, estTableur } from "./tableur56";

/** Adaptateur papier de 56gen29 : celui de la copie de 5gen56 pour ses variantes (tirage libre, indices,
 * `?code=` inchangés), puis « démarche du tableur » en fin de catalogue. */
export const adaptateurEvaluation56gen29 = adaptateurMixte(adaptateurEvaluationArchimedePi, adaptateurTableur, estTableur);
