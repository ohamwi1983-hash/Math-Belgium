import type { DefinitionEcrans } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { ExerciceComposee } from "./index";
import type { PhaseComposee } from "./format";
import { aide1, aide2, consigne, consigneGenerale, libelle, messageIllisible, mode, phasesComposee, recap, reponse } from "./format";
import { diagnostiquer, piege } from "./verification";
import { correctionDetailleeComposee } from "./corrigeDetaille";

/** `56gen103` : décomposer (u(x), g(u)), u′(x), g′(u), f′(x) = g′(u(x))·u′(x). */
export const DEFINITION_COMPOSEE: DefinitionEcrans<ExerciceComposee, PhaseComposee> = {
  phases: phasesComposee,
  estChoix: () => false,
  mode,
  libelle,
  consigneGenerale,
  consigne,
  aide1,
  aide2,
  diagnostiquer,
  piege,
  messageIllisible,
  reponseAttendue: reponse,
  recap,
  correction: correctionDetailleeComposee,
};
