import type { DefinitionEcrans } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { ExerciceNewton } from "./index";
import type { PhaseNewton } from "./format";
import { aide1, aide2, bonneOption, consigne, consigneGenerale, explicationChoix, libelle, messageIllisible, mode, phasesNewton, recap, reponse } from "./format";
import { approchee, diagnostiquer, piege } from "./verification";
import { correctionDetailleeNewton } from "./corrigeDetaille";

/** `56gen107` : f′(x), formule (choix), x₂, x₃, zéro à 10⁻⁴ près (ou conclusion, choix, quand la suite tourne en rond). */
export const DEFINITION_NEWTON: DefinitionEcrans<ExerciceNewton, PhaseNewton> = {
  phases: phasesNewton,
  estChoix: (_e, p) => p === "formule" || p === "conclusion",
  mode,
  libelle,
  consigneGenerale,
  consigne,
  aide1,
  aide2,
  aidesChoixDeuxNiveaux: true,
  diagnostiquer,
  approchee,
  piege,
  piegeChoixRevele: true,
  bonneOption,
  explicationChoix,
  messageIllisible,
  reponseAttendue: reponse,
  recap,
  correction: correctionDetailleeNewton,
};
