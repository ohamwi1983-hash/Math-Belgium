import type { DefinitionEcrans } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { ExerciceTrigoLim } from "./index";
import type { PhaseTrigoLim } from "./format";
import { aide1, aide2, bonneOption, champs, consigne, consigneGenerale, explicationChoix, libelle, messageIllisible, options, PHASES_CHOIX, phasesTrigoLim, recap, reponse } from "./format";
import { approchee, diagnostiquer, piege } from "./verification";
import { correctionDetailleeTrigoLim } from "./corrigeDetaille";

/** Deux ou trois écrans selon la variante (socle partagé `AppEcransTrigo`). */
export const DEFINITION_TRIGO_LIM: DefinitionEcrans<ExerciceTrigoLim, PhaseTrigoLim> = {
  phases: phasesTrigoLim,
  estChoix: (_e, p) => PHASES_CHOIX.includes(p),
  mode: (e, p) => (PHASES_CHOIX.includes(p) ? { type: "choix", options: options(e, p) } : { type: "champs", champs: champs(e, p) }),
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
  correction: correctionDetailleeTrigoLim,
};
