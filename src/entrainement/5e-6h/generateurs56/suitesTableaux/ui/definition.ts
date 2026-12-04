import type { DefinitionEcrans } from "../../../../5e-4h/ui5e/ecransTrigo.types";
import type { ExerciceST } from "../index";
import type { PhaseST } from "./format";
import { aide1, aide2, bonneOption, consigne, consigneGenerale, estChoix, explicationChoix, libelle, messageIllisible, mode, phases, recap, reponse, tableau } from "./format";
import { approchee, diagnostiquer, piege } from "../moteur/verification";
import { correctionDetailleeST } from "../corrigeDetaille";

/** `56gen67` : tableau de valeurs sous l'énoncé ; image manquante, limites de chaque côté (ou de chaque
 * suite), existence (ou asymptotes horizontales). Socle partagé `AppEcransTrigo`. */
export const DEFINITION_ST: DefinitionEcrans<ExerciceST, PhaseST> = {
  phases,
  estChoix,
  mode,
  libelle,
  consigneGenerale,
  tableau,
  consigne,
  aide1,
  aide2,
  aidesChoixDeuxNiveaux: true,
  diagnostiquer,
  approchee,
  piege,
  piegeChoixRevele: true,
  bonneOption,
  messageIllisible,
  reponseAttendue: reponse,
  recap,
  explicationChoix,
  correction: correctionDetailleeST,
};
