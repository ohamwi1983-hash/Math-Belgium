import type { DefinitionEcrans } from "../../../../5e-4h/ui5e/ecransTrigo.types";
import type { ExerciceED } from "../index";
import type { PhaseED } from "./format";
import { aide1, aide2, bonneOption, consigne, consigneGenerale, estChoix, explicationChoix, libelle, messageIllisible, mode, phases, recap, reponse } from "./format";
import { diagnostiquer, piege } from "../moteur/verification";
import { correctionDetailleeED } from "../corrigeDetaille";

/** `56gen68` : définition (choix), constante k de l'écart, δ (ou r) pour une marge numérique, δ (ou r)
 * en fonction de la marge. Socle partagé `AppEcransTrigo`. */
export const DEFINITION_ED: DefinitionEcrans<ExerciceED, PhaseED> = {
  phases,
  estChoix,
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
  messageIllisible,
  reponseAttendue: reponse,
  recap,
  explicationChoix,
  correction: correctionDetailleeED,
};
