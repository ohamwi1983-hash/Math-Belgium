import type { DefinitionEcrans } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { ExerciceFormeSinus } from "./index";
import type { PhaseFormeSinus } from "./format";
import { aide1, aide2, bonneIdentite, champs, consigne, consigneGenerale, explicationChoix, libelle, messageIllisible, optionsIdentite, PHASES_FORME_SINUS, recap, reponse } from "./format";
import { aReprendre, approchee, diagnostiquer, piege } from "./verification";
import { correctionDetailleeFormeSinus } from "./corrigeDetaille";

/** Quatre écrans (socle partagé `AppEcransTrigo`) : A et b, égalité (choix fermé jugé), ω et φ, vérification. */
export const DEFINITION_FORME_SINUS: DefinitionEcrans<ExerciceFormeSinus, PhaseFormeSinus> = {
  phases: () => PHASES_FORME_SINUS,
  estChoix: (_e, p) => p === "identite",
  mode: (e, p) => (p === "identite" ? { type: "choix", options: optionsIdentite(e) } : { type: "champs", champs: champs(e, p) }),
  libelle,
  consigneGenerale,
  consigne,
  aide1,
  aide2,
  aidesChoixDeuxNiveaux: true,
  diagnostiquer,
  approchee,
  aReprendre,
  piege,
  piegeChoixRevele: true,
  bonneOption: (e) => bonneIdentite(e),
  explicationChoix: (e) => explicationChoix(e),
  messageIllisible,
  reponseAttendue: reponse,
  recap,
  correction: correctionDetailleeFormeSinus,
};
