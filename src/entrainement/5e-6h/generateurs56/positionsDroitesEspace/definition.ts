import type { DefinitionEcrans } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { StatutVerification } from "../../../5e-4h/moteur/statutVerification";
import type { ExercicePD } from "./index";
import type { PhasePD } from "./format";
import { aide1, aide2, bonneOption, consigne, consigneGenerale, explicationChoix, libelle, messageIllisible, mode, phasesPD, piege, recap, reponse } from "./format";
import { correctionDetailleePD } from "./corrigeDetaille";

/** `56gen126` : la position des deux droites (choix), puis perpendiculaires / orthogonales / ni l'un ni l'autre (choix). */
export const DEFINITION_PD: DefinitionEcrans<ExercicePD, PhasePD> = {
  phases: phasesPD,
  estChoix: () => true,
  mode,
  libelle,
  consigneGenerale,
  consigne,
  figure: (e) => e.svg,
  aide1,
  aide2,
  aidesChoixDeuxNiveaux: true,
  diagnostiquer: (e, p, v): StatutVerification[] => [v[0] === bonneOption(e, p) ? "correct" : "not_equivalent"],
  piege,
  piegeChoixRevele: true,
  bonneOption,
  explicationChoix,
  messageIllisible,
  reponseAttendue: reponse,
  recap,
  correction: correctionDetailleePD,
};
