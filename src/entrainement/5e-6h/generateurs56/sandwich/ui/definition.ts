import type { DefinitionEcrans } from "../../../../5e-4h/ui5e/ecransTrigo.types";
import type { ExerciceSW } from "../index";
import type { PhaseSW } from "./format";
import { aide1, aide2, bonneOption, consigne, consigneGenerale, estChoix, explicationChoix, libelle, messageIllisible, mode, phases, recap, reponse } from "./format";
import { diagnostiquer, piege } from "../moteur/verification";
import { correctionDetailleeSW } from "../corrigeDetaille";

/** `56gen69` : encadrement (choix), limites des deux bornes (deux champs), conclusion (choix).
 * Socle partagé `AppEcransTrigo`. */
export const DEFINITION_SW: DefinitionEcrans<ExerciceSW, PhaseSW> = {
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
  piege,
  piegeChoixRevele: true,
  bonneOption,
  messageIllisible,
  reponseAttendue: reponse,
  recap,
  explicationChoix,
  correction: correctionDetailleeSW,
};
