import type { AdaptateurFeuilleExercices } from "../../../export/genererFeuilleExercices";
import { adaptateurMixte } from "../../commun56/adaptateurMixte";
import { adaptateurEvaluationModelisationSinusoide } from "./exportEvaluation";
import { adaptateur56gen39Ecrans, estModelisation56 } from "./variantes56";
import type { ExerciceModelisation56 } from "./variantes56";
import type { ExerciceModelisationSinusoide } from "../../../5e-4h/core5e/modelisationSinusoide.types";
import { CATALOGUE_56GEN39, genererExercice56gen39Libre, variante56gen39 } from "./mixte56";

/** Adaptateur papier de 56gen39 : celui de la copie de 5gen13 pour B1 et B3 (sans phase 2), celui du socle d'écrans
 * pour B2, « donnée » et « roue foraine » ; catalogue dans l'ordre de 5gen13 (indices 0–3 gardés), roue foraine en fin. */
const base = adaptateurMixte(adaptateurEvaluationModelisationSinusoide, adaptateur56gen39Ecrans, estModelisation56);

export const adaptateurEvaluation56gen39: AdaptateurFeuilleExercices<ExerciceModelisationSinusoide | ExerciceModelisation56> = {
  ...base,
  genererInstance: genererExercice56gen39Libre,
  catalogueVariantes: CATALOGUE_56GEN39,
  genererInstanceAvecVariante: variante56gen39,
  // Aucune variante de 56gen39 n'a de 2e partie (B1, B3 sans phase 2 ; B2, « donnée », roue foraine du
  // socle) : le cas particulier de 5gen13 (2e partie sans solution, inéquation toujours vraie / fausse)
  // n'y est jamais tiré — plus de case sans effet (audit « exercices bidons », 10/12/2026).
  libelleCasParticulier: undefined,
};
