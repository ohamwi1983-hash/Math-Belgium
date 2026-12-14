import type { AdaptateurFeuilleExercices } from "../../../export/genererFeuilleExercices";
import { adaptateurMixte } from "../../../5e-6h/commun56/adaptateurMixte";
import { adaptateurEvaluationInequationsExponentielles } from "../inequationsExponentielles/exportEvaluation";
import { adaptateurEvaluationInequationsLogarithmiques } from "../inequationsLogarithmiques/exportEvaluation";
import type { ExerciceInequation64 } from "./index";
import { CATALOGUE_INEQUATIONS_64, estInequationLog, genererInequation64 } from "./index";

/**
 * Adaptateur papier de `64gen6` (inéquations exponentielles ET logarithmiques) : les adaptateurs des deux copies, tels
 * quels, aiguillés par instance (`5e-6h/commun56/adaptateurMixte.ts` : catalogue concaténé, profils, groupes à verdict
 * de la partie exponentielle) ; tirage libre = celui de l'appli (`genererInequation64`, même `?code=`).
 */
const mixte = adaptateurMixte(adaptateurEvaluationInequationsExponentielles, adaptateurEvaluationInequationsLogarithmiques, estInequationLog);

export const adaptateurEvaluationInequations64: AdaptateurFeuilleExercices<ExerciceInequation64> = {
  ...mixte,
  titreDocument: "Résoudre une inéquation exponentielle ou logarithmique — Évaluation",
  nomFichierBase: "inequations-exponentielles-logarithmiques",
  genererInstance: genererInequation64,
  // Mêmes ids et même ordre que le catalogue concaténé ; libellés préfixés « Exponentielle — » / « Logarithmique — ».
  catalogueVariantes: CATALOGUE_INEQUATIONS_64,
  libelleCasParticulier: "Inclure un cas particulier (second membre égal à 1 ou nul, exposant sans constante)",
};
