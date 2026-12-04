// Copie 5e (6h) de `5e-4h/ui5e/definitionTableauLimites.ts` (56gen61 ← 5gen66, chantier D2 « Limites et asymptotes » du 04/12/2026) — copiée pour que les deux années puissent diverger.
import type { ExerciceTableauLimites } from "../core/tableauLimitesGraphique";
import { lettreCorrecte } from "../core/tableauLimitesGraphique";
import type { DefinitionEcrans } from "../../../../5e-4h/ui5e/ecransTrigo.types";
import type { PhaseTableauLimites } from "./formatTableauLimites";
import { aide1, aide2, champs, consigne, consigneGenerale, figureEcran, libelle, messageIllisible, optionsGraphique, PHASES, recap, reponse, tableau } from "./formatTableauLimites";
import { diagnostiquer, piege } from "../moteur/verificationTableauLimites";
import { correctionDetailleeTableauLimites } from "../corrigeDetaille";

/** `5gen66` : graphique (choix fermé A–D, une tentative, message ciblé sur l'intrus choisi),
 * asymptote(s) verticale(s), asymptote(s) horizontale(s) ou oblique (champs). Le tableau et les
 * quatre graphiques restent affichés sur tous les écrans. */
export const DEFINITION_TABLEAU_LIMITES: DefinitionEcrans<ExerciceTableauLimites, PhaseTableauLimites> = {
  phases: () => PHASES,
  estChoix: (_e, p) => p === "graphique",
  mode: (e, p) => (p === "graphique" ? { type: "choix", options: optionsGraphique() } : { type: "champs", champs: champs(e, p) }),
  libelle,
  consigneGenerale,
  tableau,
  figure: (e) => figureEcran(e),
  consigne,
  aide1,
  aide2,
  aidesChoixDeuxNiveaux: true,
  diagnostiquer,
  piege,
  piegeChoixRevele: true,
  explicationChoix: (e) => `Le graphique ${lettreCorrecte(e)} respecte toutes les limites du tableau.`,
  messageIllisible,
  reponseAttendue: reponse,
  recap,
  correction: correctionDetailleeTableauLimites,
};
