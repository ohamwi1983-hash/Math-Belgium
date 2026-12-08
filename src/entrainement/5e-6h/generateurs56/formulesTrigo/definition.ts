import type { DefinitionEcrans } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { ExerciceFT } from "./index";
import type { PhaseFT } from "./format";
import { aide1, aide2, bonneOption, consigne, consigneGenerale, explicationChoix, libelle, messageIllisible, mode, phasesFT, recap, reponse } from "./format";
import { approchee, diagnostiquer, piege } from "./verification";
import { correctionDetailleeFT } from "./corrigeDetaille";

/** `56gen122` : décomposition, formule (choix), valeur exacte ; ou cos a, sin b, valeur ; ou formule de Simpson (choix), angles. */
export const DEFINITION_FT: DefinitionEcrans<ExerciceFT, PhaseFT> = {
  phases: phasesFT,
  estChoix: (_e, p) => p === "decomposition" || p === "formule" || p === "simpson",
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
  correction: correctionDetailleeFT,
};
