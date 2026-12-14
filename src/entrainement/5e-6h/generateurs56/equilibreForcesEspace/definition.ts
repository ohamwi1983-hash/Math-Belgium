import type { DefinitionEcrans } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { ExerciceEF } from "./index";
import type { PhaseEF } from "./format";
import { aide1, aide2, consigne, consigneGenerale, diagnostiquer, libelle, messageIllisible, mode, phasesEF, piege, recap, reponse } from "./format";
import { correctionDetailleeEF } from "./corrigeDetaille";

/** `56gen151` : composantes de la troisième force (équilibre), puis son intensité. */
export const DEFINITION_EF: DefinitionEcrans<ExerciceEF, PhaseEF> = {
  phases: phasesEF,
  estChoix: () => false,
  mode,
  libelle,
  consigneGenerale,
  consigne,
  aide1,
  aide2,
  diagnostiquer,
  piege,
  messageIllisible,
  reponseAttendue: reponse,
  recap,
  correction: correctionDetailleeEF,
};
