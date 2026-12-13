import type { DefinitionEcrans } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { ExercicePP } from "./index";
import type { PhasePP } from "./format";
import { aide1, aide2, bonneOption, consigne, consigneGenerale, diagnostiquer, explicationChoix, libelle, messageIllisible, mode, phasesPP, piege, recap, reponse } from "./format";
import { correctionDetailleePP } from "./corrigeDetaille";

/** `56gen128` : (A) verdict puis droite désignée ; (B) perpendiculaire désignée puis plan désigné. */
export const DEFINITION_PP: DefinitionEcrans<ExercicePP, PhasePP> = {
  phases: phasesPP,
  estChoix: (_e, p) => p === "verdict",
  mode,
  libelle,
  consigneGenerale,
  consigne,
  figure: (e, p) => (p === "verdict" ? e.svg : null),
  aide1,
  aide2,
  aidesChoixDeuxNiveaux: true,
  diagnostiquer,
  piege,
  piegeChoixRevele: true,
  bonneOption,
  explicationChoix,
  messageIllisible,
  reponseAttendue: reponse,
  recap,
  correction: correctionDetailleePP,
};
