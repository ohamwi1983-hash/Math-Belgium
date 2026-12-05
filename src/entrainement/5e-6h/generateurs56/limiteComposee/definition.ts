import type { DefinitionEcrans } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { ExerciceComposee } from "./index";
import type { PhaseComposee } from "./format";
import { aide1, aide2, bonneOption, champs, consigne, consigneEcran, consigneGenerale, explicationChoix, libelle, messageIllisible, options, phasesComposee, recap, reponse } from "./format";
import { approchee, diagnostiquer, piege } from "./verification";
import { correctionDetailleeComposee } from "./corrigeDetaille";

const CHOIX: PhaseComposee[] = ["decomposer", "cote", "hypothese"];

/** Trois écrans (socle partagé `AppEcransTrigo`), selon la variante — voir `phasesComposee`. */
export const DEFINITION_COMPOSEE: DefinitionEcrans<ExerciceComposee, PhaseComposee> = {
  phases: phasesComposee,
  estChoix: (_e, p) => CHOIX.includes(p),
  mode: (e, p) => (CHOIX.includes(p) ? { type: "choix", options: options(e, p) } : { type: "champs", champs: champs(e, p) }),
  libelle,
  consigneGenerale,
  consigne,
  consigneEcran,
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
  correction: correctionDetailleeComposee,
};
