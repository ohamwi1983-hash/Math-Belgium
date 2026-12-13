import type { DefinitionEcrans } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { ExercicePC } from "./index";
import type { PhasePC } from "./format";
import { aide1, aide2, approchee, consigne, consigneGenerale, diagnostiquer, libelle, messageIllisible, mode, phasesPC, piege, recap, reponse } from "./format";
import { correctionDetailleePC } from "./corrigeDetaille";

/** `56gen146` : produit scalaire et normes par les composantes, avec des points, ou un point d'une droite. */
export const DEFINITION_PC: DefinitionEcrans<ExercicePC, PhasePC> = {
  phases: phasesPC,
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
  correction: correctionDetailleePC,
};
