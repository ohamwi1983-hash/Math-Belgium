import type { DefinitionEcrans } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { ExerciceIC } from "./index";
import type { PhaseIC } from "./format";
import { aide1, aide2, bonneOption, consigne, consigneGenerale, explicationChoix, libelle, messageIllisible, mode, phasesIC, recap, reponse } from "./format";
import { approchee, diagnostiquer, piege } from "./verification";
import { correctionDetailleeIC } from "./corrigeDetaille";

/** `56gen125` : nature (choix) ; arc (u₁, u₂), retour à x (x₁, x₂, T), crochets (choix) ; ou point u₀ et série. */
export const DEFINITION_IC: DefinitionEcrans<ExerciceIC, PhaseIC> = {
  phases: phasesIC,
  estChoix: (_e, p) => p === "cas" || p === "crochets",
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
  correction: correctionDetailleeIC,
};
