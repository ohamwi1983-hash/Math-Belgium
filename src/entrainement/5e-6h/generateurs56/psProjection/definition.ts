import type { DefinitionEcrans } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { ExercicePP } from "./index";
import type { PhasePP } from "./format";
import { aide1, aide2, bonneOption, consigne, consigneGenerale, diagnostiquer, estChoix, libelle, messageIllisible, mode, phasesPP, piege, recap, reponse } from "./format";
import { correctionDetailleePP } from "./corrigeDetaille";

/** `56gen144` : projection lue sur le quadrillage, sens, produit scalaire. */
export const DEFINITION_PP: DefinitionEcrans<ExercicePP, PhasePP> = {
  phases: phasesPP,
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
  correction: correctionDetailleePP,
};
