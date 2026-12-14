// Copie 6e (4h) de `6e-6h/ui6e/definition160.ts` (64gen60 ← 6gen160, « Probabilité », chantier GÉNÉRATEURS A du chapitre 5, 14/12/2026) — copiée pour que les deux années puissent diverger.
import type { Exercice160 } from "../core/independantsIncompatibles";
import { verdictCalcule } from "../core/independantsIncompatibles";
import type { DefinitionEcrans } from "../../../../5e-4h/ui5e/ecransTrigo.types";
import type { Phase160 } from "./format160";
import { aide1, aide2, champs, consigne, consigneGenerale, explicationChoix, figure160, libelle, messageIllisible, options, phases160, recap, reponse } from "./format160";
import { approchee, diagnostiquer, piege } from "../moteur/verification160";
import { correctionDetaillee160 } from "../corrigeDetaille";

/** `6gen160` sur le socle d'écrans partagé (`AppEcransTrigo`) : probabilités (champs, trois tentatives),
 * puis le verdict à trois issues (choix fermé, une tentative, jugé ✗ / ✓, deux niveaux d'aide). */
export const DEFINITION_160: DefinitionEcrans<Exercice160, Phase160> = {
  phases: phases160,
  estChoix: (_e, p) => p === "verdict",
  mode: (e, p) => (p === "verdict" ? { type: "choix", options: options() } : { type: "champs", champs: champs(e, p) }),
  libelle,
  consigneGenerale,
  figure: (e) => figure160(e),
  consigne,
  approchee,
  aide1,
  aide2,
  diagnostiquer,
  piege,
  messageIllisible,
  reponseAttendue: reponse,
  recap,
  aidesChoixDeuxNiveaux: true,
  explicationChoix,
  piegeChoixRevele: true,
  bonneOption: (e) => verdictCalcule(e),
  correction: correctionDetaillee160,
};
