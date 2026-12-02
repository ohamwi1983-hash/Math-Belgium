import type { DefinitionEcrans } from "../../../../5e-4h/ui5e/ecransTrigo.types";
import type { ExerciceRA } from "../index";
import type { PhaseRA } from "./format";
import { aide1, aide2, bonneOption, consigne, consigneGenerale, estChoix, explicationChoix, figureEcran, libelle, messageIllisible, mode, phases, recap, reponse } from "./format";
import { approchee, aReprendre, diagnostiquer, piege } from "../moteur/verification";
import { correctionDetailleeRA } from "../corrigeDetaille";

/** `56gen44` : droite (choix), quadrants (choix), angle de la calculatrice, deux mesures principales.
 * Figure du cercle propre à l'écran. Socle partagé `AppEcransTrigo`. */
export const DEFINITION_RA: DefinitionEcrans<ExerciceRA, PhaseRA> = {
  phases,
  estChoix,
  mode,
  libelle,
  consigneGenerale,
  consigne,
  figure: (e, p) => figureEcran(e, p),
  aide1,
  aide2,
  aidesChoixDeuxNiveaux: true,
  diagnostiquer,
  aReprendre,
  approchee,
  piege,
  piegeChoixRevele: true,
  bonneOption,
  messageIllisible,
  reponseAttendue: reponse,
  recap,
  explicationChoix,
  correction: correctionDetailleeRA,
};
