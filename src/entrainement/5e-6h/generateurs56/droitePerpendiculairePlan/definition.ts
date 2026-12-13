import type { DefinitionEcrans } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { ExerciceDP } from "./index";
import type { PhaseDP } from "./format";
import { aide1, aide2, bonneOption, consigne, consigneGenerale, diagnostiquer, explicationChoix, libelle, messageIllisible, mode, phasesDP, piege, recap, reponse } from "./format";
import { correctionDetailleeDP } from "./corrigeDetaille";

/** `56gen127` : verdict d ⊥ α (choix), puis justification désignée sur la figure (deux droites, ou une). */
export const DEFINITION_DP: DefinitionEcrans<ExerciceDP, PhaseDP> = {
  phases: phasesDP,
  estChoix: (_e, p) => p === "verdict",
  mode,
  libelle,
  consigneGenerale,
  consigne,
  // Sur l'écran de désignation, la figure touchable remplace celle de l'énoncé (pas deux fois la même figure).
  figure: (e, p) => (p === "verdict" ? e.svg : null),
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
  correction: correctionDetailleeDP,
};
