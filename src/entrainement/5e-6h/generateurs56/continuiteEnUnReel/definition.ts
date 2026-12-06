import type { DefinitionEcrans } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { ExerciceContinuite } from "./index";
import type { PhaseContinuite } from "./format";
import { aide1, aide2, bonneOption, champs, consigne, consigneGenerale, explicationChoix, libelle, messageIllisible, options, phasesContinuite, recap, reponse } from "./format";
import { approchee, diagnostiquer, piege } from "./verification";
import { correctionDetailleeContinuite } from "./corrigeDetaille";

/** `56gen75` : f(a) (« N'existe pas / Existe »), limites à gauche et à droite (comme 5gen20), conclusion (choix). */
export const DEFINITION_CONTINUITE: DefinitionEcrans<ExerciceContinuite, PhaseContinuite> = {
  phases: phasesContinuite,
  estChoix: (_e, p) => p === "conclusion",
  mode: (e, p) => (p === "conclusion" ? { type: "choix", options: options(e) } : { type: "champs", champs: champs(e, p) }),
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
  bonneOption: (e) => bonneOption(e),
  explicationChoix: (e) => explicationChoix(e),
  messageIllisible,
  reponseAttendue: reponse,
  recap,
  correction: correctionDetailleeContinuite,
};
