import type { DefinitionEcrans } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { ExerciceACB } from "./index";
import type { PhaseACB } from "./format";
import { aide1, aide2, bonneOption, consigne, consigneGenerale, explicationChoix, libelle, messageIllisible, mode, phasesACB, recap, reponse } from "./format";
import { approchee, diagnostiquer, piege } from "./verification";
import { correctionDetailleeACB } from "./corrigeDetaille";

/** `56gen124` : r (valeur exacte), θ, l'équation r sin(x + θ) = c (choix), les solutions (séries, ou « Aucune solution »). */
export const DEFINITION_ACB: DefinitionEcrans<ExerciceACB, PhaseACB> = {
  phases: phasesACB,
  estChoix: (_e, p) => p === "equation",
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
  correction: correctionDetailleeACB,
};
