import type { DefinitionEcrans } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { ExerciceAV } from "./index";
import type { PhaseAV } from "./format";
import { aide1, aide2, approchee, consigne, consigneGenerale, diagnostiquer, libelle, messageIllisible, mode, phasesAV, piege, recap, reponse } from "./format";
import { correctionDetailleeAV } from "./corrigeDetaille";

/** `56gen147` : produit scalaire, normes, puis l'angle (arccos). */
export const DEFINITION_AV: DefinitionEcrans<ExerciceAV, PhaseAV> = {
  phases: phasesAV,
  estChoix: () => false,
  mode,
  libelle,
  consigneGenerale,
  consigne,
  aide1,
  aide2,
  diagnostiquer,
  approchee,
  piege,
  messageIllisible,
  reponseAttendue: reponse,
  recap,
  correction: correctionDetailleeAV,
};
