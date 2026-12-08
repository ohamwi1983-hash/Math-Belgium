import type { DefinitionEcrans } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { ExerciceEF } from "./index";
import type { PhaseEF } from "./format";
import { aide1, aide2, bonneOption, consigne, consigneGenerale, explicationChoix, libelle, messageIllisible, mode, phasesEF, recap, reponse } from "./format";
import { approchee, diagnostiquer, piege } from "./verification";
import { correctionDetailleeEF } from "./corrigeDetaille";

/** `56gen123` : transformation et équations simples (choix) ou cas cos x = 0, équation en t (choix) et ses racines ; puis les
 * séries de solutions. */
export const DEFINITION_EF: DefinitionEcrans<ExerciceEF, PhaseEF> = {
  phases: phasesEF,
  estChoix: (_e, p) => p !== "racines" && p !== "solutions",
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
  correction: correctionDetailleeEF,
};
