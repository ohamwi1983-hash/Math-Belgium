import type { DefinitionEcrans } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { ExerciceOP } from "./index";
import type { PhaseOP } from "./format";
import { aide1, aide2, bonneOption, consigne, consigneGenerale, diagnostiquer, estChoix, libelle, messageIllisible, mode, phasesOP, piege, recap, reponse } from "./format";
import { correctionDetailleeOP } from "./corrigeDetaille";

/** `56gen148` : produit scalaire puis verdict, ou expression en k puis la (les) valeur(s) de k, ou triangle rectangle. */
export const DEFINITION_OP: DefinitionEcrans<ExerciceOP, PhaseOP> = {
  phases: phasesOP,
  estChoix,
  mode,
  libelle,
  consigneGenerale,
  consigne,
  aide1,
  aide2,
  diagnostiquer,
  piege,
  piegeChoixRevele: true,
  bonneOption,
  messageIllisible,
  reponseAttendue: reponse,
  recap,
  correction: correctionDetailleeOP,
};
