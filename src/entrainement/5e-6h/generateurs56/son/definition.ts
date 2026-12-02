import type { DefinitionEcrans } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { ExerciceSon } from "./index";
import type { PhaseSon } from "./format";
import { aide1, aide2, bonneOption, champs, consigne, consigneGenerale, figureSon, libelle, messageIllisible, options, phasesSon, recap, reponse } from "./format";
import { approchee, diagnostiquer, piege } from "./verification";
import { correctionDetailleeSon } from "./corrigeDetaille";

const CHOIX: PhaseSon[] = ["aigu", "comparer"];

/** Quatre écrans (socle partagé `AppEcransTrigo`) ; figure du son (une ou deux courbes) sous l'énoncé. */
export const DEFINITION_SON: DefinitionEcrans<ExerciceSon, PhaseSon> = {
  phases: phasesSon,
  estChoix: (_e, p) => CHOIX.includes(p),
  mode: (e, p) => (CHOIX.includes(p) ? { type: "choix", options: options(e, p) } : { type: "champs", champs: champs(e, p) }),
  libelle,
  consigneGenerale,
  figure: (e) => figureSon(e),
  consigne,
  aide1,
  aide2,
  aidesChoixDeuxNiveaux: true,
  diagnostiquer,
  approchee,
  piege,
  piegeChoixRevele: true,
  bonneOption,
  messageIllisible,
  reponseAttendue: reponse,
  recap,
  correction: correctionDetailleeSon,
};
