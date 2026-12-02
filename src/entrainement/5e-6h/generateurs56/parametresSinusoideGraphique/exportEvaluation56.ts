import type { AdaptateurFeuilleExercices } from "../../../export/genererFeuilleExercices";
import type { ExerciceParametresSinusoideGraphique } from "../../../5e-4h/core5e/parametresSinusoideGraphique.types";
import { adaptateurMixte } from "../../commun56/adaptateurMixte";
import { adaptateurEvaluationParametresSinusoideGraphique } from "./exportEvaluation";
import { CATALOGUE_COURTES, adaptateurOscillo, estOscillo, genererPeriodesCourtes } from "./variantes56";

/** Copie de 5gen9 (qui n'avait pas de catalogue) : tirage libre inchangé, mêmes `?code=` libres ; variante
 * « périodes courtes » (voie 1 : mêmes écrans, mêmes fonctions papier). */
const adaptateurCourtes: AdaptateurFeuilleExercices<ExerciceParametresSinusoideGraphique> = {
  ...adaptateurEvaluationParametresSinusoideGraphique,
  catalogueVariantes: CATALOGUE_COURTES,
  genererInstanceAvecVariante: () => genererPeriodesCourtes(),
};

/** Adaptateur papier de 56gen36 : « périodes courtes » puis « oscillogramme » (socle d'écrans) en fin de catalogue. */
export const adaptateurEvaluation56gen36 = adaptateurMixte(adaptateurCourtes, adaptateurOscillo, estOscillo);
