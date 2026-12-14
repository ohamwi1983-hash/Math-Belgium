import type { DefinitionEcrans } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { ExerciceAK } from "./index";
import type { PhaseAK } from "./format";
import { aide1, aide2, approchee, consigne, consigneGenerale, diagnostiquer, libelle, messageIllisible, mode, phasesAK, piege, recap, reponse } from "./format";
import { correctionDetailleeAK } from "./corrigeDetaille";

/** `56gen149` : théorème d'Al Kashi (côté, angle, triangle par coordonnées) et résultante de deux forces. */
export const DEFINITION_AK: DefinitionEcrans<ExerciceAK, PhaseAK> = {
  phases: phasesAK,
  estChoix: () => false,
  mode,
  libelle,
  consigneGenerale,
  consigne,
  figure: (e) => e.svg,
  aide1,
  aide2,
  diagnostiquer,
  approchee,
  piege,
  messageIllisible,
  reponseAttendue: reponse,
  recap,
  correction: correctionDetailleeAK,
};
