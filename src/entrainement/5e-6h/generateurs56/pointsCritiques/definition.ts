import type { DefinitionEcrans } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { ExercicePoints } from "./index";
import type { PhasePoints } from "./format";
import { aide1, aide2, consigne, consigneGenerale, libelle, messageIllisible, mode, phasesPoints, recap, reponse } from "./format";
import { approchee, diagnostiquer, piege } from "./verification";
import { correctionDetailleePoints } from "./corrigeDetaille";

/** `56gen105` : f′(x), réels critiques (liste), nature (boutons par réel) ; concavité : f′, f″, points d'inflexion. */
export const DEFINITION_POINTS: DefinitionEcrans<ExercicePoints, PhasePoints> = {
  phases: phasesPoints,
  estChoix: () => false,
  mode,
  libelle,
  consigneGenerale,
  consigne,
  aide1,
  aide2,
  diagnostiquer,
  approchee,
  piege,
  messageIllisible,
  reponseAttendue: reponse,
  recap,
  correction: correctionDetailleePoints,
};
