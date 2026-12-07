import type { DefinitionEcrans } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { ExercicePuissances } from "./index";
import type { PhasePuissances } from "./format";
import { aide1, aide2, bonneOption, consigne, consigneGenerale, explicationChoix, libelle, messageIllisible, mode, phasesPuissances, recap, reponse } from "./format";
import { aReprendre, approchee, diagnostiquer, piege } from "./verification";
import { correctionDetailleePuissances } from "./corrigeDetaille";

/** `56gen102` : deux écrans par variante (exposant puis valeur, radical ↔ puissance, exposant puis f′, deux vrai / faux). */
export const DEFINITION_PUISSANCES: DefinitionEcrans<ExercicePuissances, PhasePuissances> = {
  phases: phasesPuissances,
  estChoix: (_e, p) => p === "vf1" || p === "vf2",
  mode,
  libelle,
  consigneGenerale,
  consigne,
  aide1,
  aide2,
  aidesChoixDeuxNiveaux: false,
  diagnostiquer,
  approchee,
  aReprendre,
  piege,
  piegeChoixRevele: false,
  bonneOption,
  explicationChoix,
  messageIllisible,
  reponseAttendue: reponse,
  recap,
  correction: correctionDetailleePuissances,
};
