import type { DefinitionEcrans } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { ExerciceTF } from "./index";
import type { PhaseTF } from "./format";
import { aide1, aide2, bonneOption, consigne, consigneGenerale, diagnostiquer, estChoix, libelle, messageIllisible, mode, phasesTF, piege, recap, reponse } from "./format";
import { correctionDetailleeTF } from "./corrigeDetaille";

/** `56gen150` : nature puis travail, poids puis travail, angle puis travail, ou travail puis nature. */
export const DEFINITION_TF: DefinitionEcrans<ExerciceTF, PhaseTF> = {
  phases: phasesTF,
  estChoix,
  mode,
  libelle,
  consigneGenerale,
  consigne,
  figure: (e) => e.svg,
  aide1,
  aide2,
  diagnostiquer,
  piege,
  piegeChoixRevele: true,
  bonneOption,
  messageIllisible,
  reponseAttendue: reponse,
  recap,
  correction: correctionDetailleeTF,
};
