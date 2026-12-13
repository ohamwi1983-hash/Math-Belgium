import type { DefinitionEcrans } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { ExerciceDC } from "./index";
import type { PhaseDC } from "./format";
import { aide1, aide2, approchee, consigne, consigneGenerale, diagnostiquer, libelle, messageIllisible, mode, phasesDC, piege, recap, reponse } from "./format";
import { correctionDetailleeDC } from "./corrigeDetaille";

/** `56gen129` : le pied (ou la perpendiculaire commune) désigné sur la figure, puis la distance exacte. */
export const DEFINITION_DC: DefinitionEcrans<ExerciceDC, PhaseDC> = {
  phases: phasesDC,
  estChoix: () => false,
  mode,
  libelle,
  consigneGenerale,
  consigne,
  figure: (e, p) => (p === "distance" ? e.svg : null),
  aide1,
  aide2,
  diagnostiquer,
  approchee,
  piege,
  messageIllisible,
  reponseAttendue: reponse,
  recap,
  correction: correctionDetailleeDC,
};
