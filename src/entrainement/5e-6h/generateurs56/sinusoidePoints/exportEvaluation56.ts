import type { AdaptateurFeuilleExercices } from "../../../export/genererFeuilleExercices";
import type { ExerciceSinusoidePoints } from "../../../5e-4h/moteur5e/modeleSinusoidePoints";
import { adaptateurEvaluationSinusoidePoints } from "./exportEvaluation";
import { CATALOGUE_VARIANTES_56, construireAvecVariante56 } from "./variantes56";

/** Adaptateur papier de 56gen35 : celui de la copie de 5gen52 (tirage libre et indices d'origine, mêmes
 * `?code=`), catalogue prolongé par « cosinus » et « période en unités » (voie 1 : mêmes écrans, mêmes
 * fonctions papier, sensibles à la variante). */
export const adaptateurEvaluation56gen35: AdaptateurFeuilleExercices<ExerciceSinusoidePoints> = {
  ...adaptateurEvaluationSinusoidePoints,
  catalogueVariantes: CATALOGUE_VARIANTES_56,
  genererInstanceAvecVariante: construireAvecVariante56,
};
