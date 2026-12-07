import type { DefinitionEcrans } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { ExerciceHospital } from "./index";
import type { PhaseHospital } from "./format";
import { aide1, aide2, bonneOption, consigne, consigneGenerale, explicationChoix, libelle, messageIllisible, mode, phasesHospital, recap, reponse } from "./format";
import { approchee, diagnostiquer, piege } from "./verification";
import { correctionDetailleeHospital } from "./corrigeDetaille";

/** `56gen106` : forme (choix), f′ et g′, [f″ et g″], limite ou limites à gauche ⁄ à droite ; piège : forme, limites de f
 * et de g, limite. */
export const DEFINITION_HOSPITAL: DefinitionEcrans<ExerciceHospital, PhaseHospital> = {
  phases: phasesHospital,
  estChoix: (_e, p) => p === "forme",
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
  correction: correctionDetailleeHospital,
};
