import type { DefinitionEcrans } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { ExerciceTL } from "./index";
import type { PhaseTL } from "./format";
import { aide1, aide2, bonneOption, consigne, consigneGenerale, explicationChoix, libelle, messageIllisible, mode, phasesTL, recap, reponse } from "./format";
import { approchee, diagnostiquer, piege } from "./verification";
import { correctionDetailleeTL } from "./corrigeDetaille";

/** `56gen108` : relation (choix), relation dérivée (choix), valeur de l'instant et vitesse cherchée. */
export const DEFINITION_TL: DefinitionEcrans<ExerciceTL, PhaseTL> = {
  phases: phasesTL,
  estChoix: (_e, p) => p !== "valeur",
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
  correction: correctionDetailleeTL,
};
