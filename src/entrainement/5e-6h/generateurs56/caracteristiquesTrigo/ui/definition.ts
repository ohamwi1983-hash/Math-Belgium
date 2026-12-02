import type { DefinitionEcrans } from "../../../../5e-4h/ui5e/ecransTrigo.types";
import type { ExerciceCT } from "../index";
import type { PhaseCT } from "./format";
import { aide1, aide2, bonneOption, consigne, consigneGenerale, estChoix, explicationChoix, libelle, messageIllisible, mode, phases, recap, reponse } from "./format";
import { approchee, aReprendre, diagnostiquer, piege } from "../moteur/verification";
import { correctionDetailleeCT } from "../corrigeDetaille";

/** `56gen46` : une caractéristique par écran (choix fermés pour les ensembles et les familles,
 * champs pour la période, l'amplitude et l'ensemble image d'une sinusoïde). Socle `AppEcransTrigo`. */
export const DEFINITION_CT: DefinitionEcrans<ExerciceCT, PhaseCT> = {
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
  correction: correctionDetailleeCT,
};
