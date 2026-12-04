import type { DefinitionEcrans } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { ExerciceDiscussion } from "./index";
import type { PhaseDiscussion } from "./format";
import { aide1, aide2, bonneOption, champs, consigne, consigneGenerale, explicationChoix, libelle, messageIllisible, OPTIONS_FI, phasesDiscussion, recap, reponse } from "./format";
import { approchee, diagnostiquer, piege } from "./verification";
import { correctionDetailleeDiscussion } from "./corrigeDetaille";

/** Quatre écrans (rationnelle) ou trois (racine), socle partagé `AppEcransTrigo`. */
export const DEFINITION_DISCUSSION: DefinitionEcrans<ExerciceDiscussion, PhaseDiscussion> = {
  phases: phasesDiscussion,
  estChoix: (_e, p) => p === "formeFI",
  mode: (e, p) => (p === "formeFI" ? { type: "choix", options: OPTIONS_FI } : { type: "champs", champs: champs(e, p) }),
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
  bonneOption: (e) => bonneOption(e),
  explicationChoix: (e) => explicationChoix(e),
  messageIllisible,
  reponseAttendue: reponse,
  recap,
  correction: correctionDetailleeDiscussion,
};
