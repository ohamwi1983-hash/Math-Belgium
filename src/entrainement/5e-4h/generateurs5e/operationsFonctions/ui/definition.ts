import type { DefinitionEcrans } from "../../../ui5e/ecransTrigo.types";
import type { ExerciceOF } from "../index";
import type { PhaseOF } from "./format";
import { aide1, aide2, bonneOption, consigne, consigneEcran, consigneGenerale, estChoix, explicationChoix, figureGraphes, libelle, messageIllisible, mode, phases, recap, reponse } from "./format";
import { aReprendre, diagnostiquer, piege } from "../moteur/verification";
import { correctionDetailleeOF } from "../corrigeDetaille";

/** `5gen83` (copie 5e (4h) de `56gen66`) : domaine et zéros d'une somme, d'un produit, d'un quotient (sans les expressions, avec les
 * expressions, ou lus sur deux courbes). Socle partagé `AppEcransTrigo`. */
export const DEFINITION_OF: DefinitionEcrans<ExerciceOF, PhaseOF> = {
  phases,
  estChoix,
  mode,
  libelle,
  consigneGenerale,
  figure: (e) => (e.variante === "graphes" ? figureGraphes(e) : null),
  consigne,
  consigneEcran,
  aide1,
  aide2,
  aidesChoixDeuxNiveaux: true,
  diagnostiquer,
  aReprendre,
  piege,
  piegeChoixRevele: true,
  bonneOption,
  messageIllisible,
  reponseAttendue: reponse,
  recap,
  explicationChoix,
  correction: correctionDetailleeOF,
};
