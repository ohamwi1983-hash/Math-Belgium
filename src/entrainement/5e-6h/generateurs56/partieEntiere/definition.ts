import type { DefinitionEcrans } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { ExercicePartieEntiere } from "./index";
import type { PhasePartieEntiere } from "./format";
import { aide1, aide2, bonneOption, consigne, consigneGenerale, explicationChoix, libelle, messageIllisible, mode, phasesPartieEntiere, recap, reponse } from "./format";
import { diagnostiquer, piege } from "./verification";
import { correctionDetailleePartieEntiere } from "./corrigeDetaille";

/** `56gen77` : trois parties entières, équation (ensemble construit), limites de E ou D en a, conclusion. */
export const DEFINITION_PARTIE_ENTIERE: DefinitionEcrans<ExercicePartieEntiere, PhasePartieEntiere> = {
  phases: phasesPartieEntiere,
  estChoix: (_e, p) => p === "conclusion",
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
  bonneOption: (e) => bonneOption(e),
  explicationChoix: (e) => explicationChoix(e),
  messageIllisible,
  reponseAttendue: reponse,
  recap,
  correction: correctionDetailleePartieEntiere,
};
