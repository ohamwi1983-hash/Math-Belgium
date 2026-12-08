// Copie 5e (6h) de `5e-4h/ui5e/definitionCovarianceCorrelation.ts` (56gen114 ← 5gen38, chapitre « Statistique à deux variables » du 08/12/2026) — copiée pour que les deux années puissent diverger.
import type { ExerciceCorrelation } from "../core/covarianceCorrelation";
import type { DefinitionEcrans } from "../../../../5e-4h/ui5e/ecransTrigo.types";
import type { PhaseCorrelation } from "./formatCovarianceCorrelation";
import { aide1, aide2, bonneOption, champs, consigne, consigneGenerale, figureEcran, libelle, messageIllisible, options, phases, recap, reponse, tableau } from "./formatCovarianceCorrelation";
import { approchee, diagnostiquer, piege } from "../moteur/verificationCovarianceCorrelation";
import { correctionDetailleeCorrelation } from "../corrigeDetaille";

const estChoix = (_e: ExerciceCorrelation, p: PhaseCorrelation) => p === "sens" || p === "intensite";

/** `5gen38` : champs (trois tentatives, trop arrondi sans tentative) puis deux choix fermés (une tentative,
 * jugés ✗ / ✓, message ciblé avec la réponse). */
export const DEFINITION_COVARIANCE_CORRELATION: DefinitionEcrans<ExerciceCorrelation, PhaseCorrelation> = {
  phases,
  estChoix,
  mode: (e, p) => (estChoix(e, p) ? { type: "choix", options: options(e, p) } : { type: "champs", champs: champs(e, p) }),
  libelle,
  consigneGenerale,
  figure: (e) => figureEcran(e),
  tableau,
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
  correction: correctionDetailleeCorrelation,
};
