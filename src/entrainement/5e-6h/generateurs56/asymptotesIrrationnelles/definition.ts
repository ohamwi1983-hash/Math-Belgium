import type { DefinitionEcrans } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { ExerciceIrrationnelle } from "./index";
import type { PhaseIrrationnelle } from "./format";
import { aide1, aide2, champs, consigne, consigneGenerale, explicationChoix, libelle, messageIllisible, optionsDomaine, phasesIrrationnelle, recap, reponse } from "./format";
import { approchee, diagnostiquer, piege } from "./verification";
import { correctionDetailleeIrrationnelle } from "./corrigeDetaille";

/** Trois ou quatre écrans (socle partagé `AppEcransTrigo`) : domaine (choix), limites, puis Cauchy ou AV ⁄ AH. */
export const DEFINITION_IRRATIONNELLE: DefinitionEcrans<ExerciceIrrationnelle, PhaseIrrationnelle> = {
  phases: phasesIrrationnelle,
  estChoix: (_e, p) => p === "domaine",
  mode: (e, p) => (p === "domaine" ? { type: "choix", options: optionsDomaine(e) } : { type: "champs", champs: champs(e, p) }),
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
  bonneOption: () => "bonne",
  explicationChoix: (e) => explicationChoix(e),
  messageIllisible,
  reponseAttendue: reponse,
  recap,
  correction: correctionDetailleeIrrationnelle,
};
