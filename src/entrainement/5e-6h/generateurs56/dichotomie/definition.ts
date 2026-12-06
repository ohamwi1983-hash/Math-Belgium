import type { DefinitionEcrans } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { ExerciceDicho } from "./index";
import type { PhaseDicho } from "./format";
import { aide1, aide2, bonneOption, consigne, consigneGenerale, explicationChoix, libelle, messageIllisible, mode, phasesDicho, recap, reponse } from "./format";
import { diagnostiquer, piege } from "./verification";
import { correctionDetailleeDicho } from "./corrigeDetaille";

/** `56gen79` : images aux bornes, « commencer ? », deux pas, nombre de pas, valeur approchée (ou zéros de f, cas impossible). */
export const DEFINITION_DICHO: DefinitionEcrans<ExerciceDicho, PhaseDicho> = {
  phases: phasesDicho,
  estChoix: (_e, p) => p === "commencer" || p === "zeros",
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
  explicationChoix,
  messageIllisible,
  reponseAttendue: reponse,
  recap,
  correction: correctionDetailleeDicho,
};
