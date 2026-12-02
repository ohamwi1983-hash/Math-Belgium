import type { DefinitionEcrans } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { ExerciceOscillogramme } from "./index";
import type { PhaseOscillo } from "./format";
import { aide1, aide2, champs, consigne, consigneGenerale, figureOscillo, libelle, messageIllisible, phasesOscillo, recap, reponse } from "./format";
import { approchee, aReprendre, diagnostiquer, piege } from "./verification";
import { correctionDetailleeOscillo } from "./corrigeDetaille";

/** Quatre écrans à champs (socle partagé `AppEcransTrigo`) ; l'oscillogramme (ou le graphique du courant) sous l'énoncé. */
export const DEFINITION_OSCILLO: DefinitionEcrans<ExerciceOscillogramme, PhaseOscillo> = {
  phases: phasesOscillo,
  estChoix: () => false,
  mode: (e, p) => ({ type: "champs", champs: champs(e, p) }),
  libelle,
  consigneGenerale,
  figure: (e) => figureOscillo(e),
  consigne,
  aide1,
  aide2,
  diagnostiquer,
  approchee,
  aReprendre,
  piege,
  messageIllisible,
  reponseAttendue: reponse,
  recap,
  correction: correctionDetailleeOscillo,
};
