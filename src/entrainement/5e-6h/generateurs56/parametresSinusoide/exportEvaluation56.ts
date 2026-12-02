import { adaptateurMixte } from "../../commun56/adaptateurMixte";
import { adaptateurEvaluationParametresSinusoide } from "./exportEvaluation";
import { adaptateurManuel, estManuel } from "./manuel56";

/** Adaptateur papier de 56gen34 : celui de la copie de 5gen8 pour ses formes (tirage libre, indices,
 * `?code=` inchangés), puis « expressions du manuel » en fin de catalogue. */
export const adaptateurEvaluation56gen34 = adaptateurMixte(adaptateurEvaluationParametresSinusoide, adaptateurManuel, estManuel);
