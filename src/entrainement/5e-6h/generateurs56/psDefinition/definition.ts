import type { DefinitionEcrans } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { ExercicePD } from "./index";
import type { PhasePD } from "./format";
import { aide1, aide2, approchee, bonneOption, consigne, consigneGenerale, diagnostiquer, estChoix, libelle, messageIllisible, mode, phasesPD, piege, recap, reponse } from "./format";
import { correctionDetailleePD } from "./corrigeDetaille";

/** `56gen143` : signe puis valeur du produit scalaire (angle donné), ou cosinus puis angle (produit donné). */
export const DEFINITION_PD: DefinitionEcrans<ExercicePD, PhasePD> = {
  phases: phasesPD,
  estChoix,
  mode,
  libelle,
  consigneGenerale,
  consigne,
  figure: (e) => e.svg,
  aide1,
  aide2,
  diagnostiquer,
  approchee,
  piege,
  piegeChoixRevele: true,
  bonneOption,
  messageIllisible,
  reponseAttendue: reponse,
  recap,
  correction: correctionDetailleePD,
};
