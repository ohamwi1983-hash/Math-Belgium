import type { DefinitionEcrans } from "../../../../5e-4h/ui5e/ecransTrigo.types";
import type { ExerciceDR } from "../index";
import type { PhaseDR } from "./format";
import { aide1, aide2, bonneOption, consigne, consigneGenerale, estChoix, explicationChoix, libelle, messageIllisible, mode, phases, recap, reponse } from "./format";
import { approchee, aReprendre, diagnostiquer, piege } from "../moteur/verification";
import { correctionDetailleeDR } from "../corrigeDetaille";

/** `56gen43` : conversions (facteur puis mesure), mesure principale (k, α, quadrant), même angle
 * orienté (b − a, quotient par 2π, verdict). Socle partagé `AppEcransTrigo`. */
export const DEFINITION_DR: DefinitionEcrans<ExerciceDR, PhaseDR> = {
  phases,
  estChoix,
  mode,
  libelle,
  consigneGenerale,
  consigne,
  aide1,
  aide2,
  aidesChoixDeuxNiveaux: true,
  diagnostiquer,
  aReprendre,
  approchee,
  piege,
  piegeChoixRevele: true,
  bonneOption,
  messageIllisible,
  reponseAttendue: reponse,
  recap,
  explicationChoix,
  correction: correctionDetailleeDR,
};
