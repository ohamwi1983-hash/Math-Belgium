import type { DefinitionEcrans } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { ExerciceTVI } from "./index";
import type { PhaseTVI } from "./format";
import { aide1, aide2, bonneOption, consigne, consigneGenerale, explicationChoix, libelle, messageIllisible, mode, phasesTVI, recap, reponse } from "./format";
import { diagnostiquer, piege } from "./verification";
import { correctionDetailleeTVI } from "./corrigeDetaille";

/** `56gen78` : (se ramener à un zéro,) images aux bornes, continuité, signe du produit, conclusion (choix fermés). */
export const DEFINITION_TVI: DefinitionEcrans<ExerciceTVI, PhaseTVI> = {
  phases: phasesTVI,
  estChoix: (_e, p) => p !== "images",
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
  explicationChoix,
  messageIllisible,
  reponseAttendue: reponse,
  recap,
  correction: correctionDetailleeTVI,
};
