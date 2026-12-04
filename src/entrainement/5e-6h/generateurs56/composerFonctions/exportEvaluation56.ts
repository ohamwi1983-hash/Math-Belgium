import { adaptateurMixte } from "../../commun56/adaptateurMixte";
import { adaptateurEvaluationComposerFonctions } from "./exportEvaluation";
import { adaptateurPaires, estPaires } from "./paires56";
import { adaptateurDpi56, estDpi } from "./mixte56";

/** Adaptateur papier de 56gen54 : celui de la copie de 5gen3 pour ses variantes (tirage libre, indices, `?code=`
 * inchangés), puis les paires du manuel, puis « domaine par l'image » (5gen62) en fin de catalogue. */
export const adaptateurEvaluation56gen54 = adaptateurMixte(adaptateurMixte(adaptateurEvaluationComposerFonctions, adaptateurPaires, estPaires), adaptateurDpi56, estDpi);
