import type { DefinitionEcrans } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { ExerciceDC } from "./index";
import type { PhaseDC } from "./format";
import { aide1, aide2, bonneOption, consigne, consigneGenerale, estChoix, explicationChoix, libelle, messageIllisible, mode, phases, recap, reponse } from "./format";
import { diagnostiquer, piege } from "./verification";
import { correctionDetailleeDC } from "./corrigeDetaille";

/** `56gen80` : critère (choix), constante k de l'écart, δ pour une marge numérique, δ en fonction de ε. */
export const DEFINITION_DC: DefinitionEcrans<ExerciceDC, PhaseDC> = {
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
  correction: correctionDetailleeDC,
};
