import type { DefinitionEcrans } from "../../../../5e-4h/ui5e/ecransTrigo.types";
import type { ExerciceAA } from "../index";
import type { PhaseAA } from "./format";
import { aide1, aide2, bonneOption, consigne, consigneGenerale, estChoix, explicationChoix, figureCercle, libelle, messageIllisible, mode, phases, recap, reponse } from "./format";
import { approchee, aReprendre, diagnostiquer, piege } from "../moteur/verification";
import { correctionDetailleeAA } from "../corrigeDetaille";

/** `56gen45` : vrai ou faux (trois choix), valeur exacte (angle aigu, signe, valeur), simplifier (deux
 * termes, puis E), cercle (trois points à nommer, figure). Socle partagé `AppEcransTrigo`. */
export const DEFINITION_AA: DefinitionEcrans<ExerciceAA, PhaseAA> = {
  phases,
  estChoix,
  mode,
  libelle,
  consigneGenerale,
  consigne,
  figure: (e) => (e.variante === "cercle" ? figureCercle(e) : null),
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
  correction: correctionDetailleeAA,
};
