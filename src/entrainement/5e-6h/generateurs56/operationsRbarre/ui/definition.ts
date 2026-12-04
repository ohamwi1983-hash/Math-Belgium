import type { DefinitionEcrans } from "../../../../5e-4h/ui5e/ecransTrigo.types";
import type { ExerciceOR } from "../index";
import type { PhaseOR } from "./format";
import { aide1, aide2, bonneOption, consigne, consigneGenerale, estChoix, explicationChoix, libelle, messageIllisible, mode, phases, recap, reponse } from "./format";
import { diagnostiquer, piege } from "../moteur/verification";
import { correctionDetailleeOR } from "../corrigeDetaille";

/** `56gen70` : nature (calcul direct ou forme indéterminée) puis la limite ou « que peut-on dire ? » ;
 * variante « technique » : forme, technique, limite. Socle partagé `AppEcransTrigo`. */
export const DEFINITION_OR: DefinitionEcrans<ExerciceOR, PhaseOR> = {
  phases,
  estChoix,
  mode,
  libelle,
  consigneGenerale,
  consigne,
  aide1,
  aide2,
  aidesChoixDeuxNiveaux: true,
  diagnostiquer,
  piege,
  piegeChoixRevele: true,
  bonneOption,
  messageIllisible,
  reponseAttendue: reponse,
  recap,
  explicationChoix,
  correction: correctionDetailleeOR,
};
