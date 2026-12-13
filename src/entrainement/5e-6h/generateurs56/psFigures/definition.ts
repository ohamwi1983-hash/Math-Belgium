import type { DefinitionEcrans } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { ExercicePF } from "./index";
import type { PhasePF } from "./format";
import { aide1, aide2, approchee, consigne, consigneGenerale, diagnostiquer, libelle, messageIllisible, mode, phasesPF, piege, recap, reponse } from "./format";
import { correctionDetailleePF } from "./corrigeDetaille";

/** `56gen145` : l'angle (ou le projeté désigné sur la figure), puis la valeur exacte du produit scalaire. */
export const DEFINITION_PF: DefinitionEcrans<ExercicePF, PhasePF> = {
  phases: phasesPF,
  estChoix: () => false,
  mode,
  libelle,
  consigneGenerale,
  consigne,
  figure: (e, p) => (p === "pied" ? null : e.svg),
  aide1,
  aide2,
  diagnostiquer,
  approchee,
  piege,
  messageIllisible,
  reponseAttendue: reponse,
  recap,
  correction: correctionDetailleePF,
};
