import type { DefinitionEcrans } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { ExerciceParametre } from "./index";
import type { PhaseParametre } from "./format";
import { aide1, aide2, champs, consigne, consigneGenerale, libelle, messageIllisible, phasesParametre, recap, reponse } from "./format";
import { approchee, diagnostiquer, piege } from "./verification";
import { correctionDetailleeParametre } from "./corrigeDetaille";

/** `56gen76` : f(c) et limite à droite (expressions en a), équation de continuité, valeurs de a (« Aucune / Au moins une »). */
export const DEFINITION_PARAMETRE: DefinitionEcrans<ExerciceParametre, PhaseParametre> = {
  phases: phasesParametre,
  estChoix: () => false,
  mode: (e, p) => ({ type: "champs", champs: champs(e, p) }),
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
  correction: correctionDetailleeParametre,
};
