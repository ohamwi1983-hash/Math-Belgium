import type { DefinitionEcrans } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { ExerciceLagrange } from "./index";
import type { PhaseLagrange } from "./format";
import { aide1, aide2, bonneOption, consigne, consigneGenerale, estChoix, explicationChoix, libelle, messageIllisible, mode, phasesLagrange, recap, reponse } from "./format";
import { approchee, diagnostiquer, piege } from "./verification";
import { correctionDetailleeLagrange } from "./corrigeDetaille";

/** `56gen104` : hypothèses (deux choix + conclusion), trouver c (taux, f′, valeurs), Rolle (images, f′, valeurs), contexte. */
export const DEFINITION_LAGRANGE: DefinitionEcrans<ExerciceLagrange, PhaseLagrange> = {
  phases: phasesLagrange,
  estChoix,
  mode,
  libelle,
  consigneGenerale,
  consigne,
  aide1,
  aide2,
  aidesChoixDeuxNiveaux: true,
  diagnostiquer,
  approchee,
  piege,
  piegeChoixRevele: true,
  bonneOption,
  explicationChoix,
  messageIllisible,
  reponseAttendue: reponse,
  recap,
  correction: correctionDetailleeLagrange,
};
