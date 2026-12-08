// Copie 5e (6h) de `5e-4h/App5gen38.tsx` (56gen114 ← 5gen38, chapitre « Statistique à deux variables » du 08/12/2026) — copiée pour que les deux années puissent diverger.
import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceCorrelation } from "./generateurs56/covarianceCorrelation/core/covarianceCorrelation";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceCorrelation } from "./generateurs56/covarianceCorrelation";
import { DEFINITION_COVARIANCE_CORRELATION } from "./generateurs56/covarianceCorrelation/ui/definitionCovarianceCorrelation";
import type { PhaseCorrelation } from "./generateurs56/covarianceCorrelation/ui/formatCovarianceCorrelation";

/**
 * `5gen38` — « Covariance et coefficient de corrélation » (5e ch. 6, § 5, processus 2 APPLIQUER) :
 * covariance par les deux formules, σx et σy, r, sens et intensité (tableau du cours) ; ou, à la
 * calculatrice, σ, r, covariance et interprétation. Socle `AppEcransTrigo` ; `?code=` : mêmes fonctions que
 * `generateurs5e/covarianceCorrelation/exportEvaluation.ts`.
 */
const CONFIG: ConfigAppEcrans<ExerciceCorrelation, PhaseCorrelation> = {
  id: "56gen114",
  titre: "Covariance et coefficient de corrélation",
  definition: DEFINITION_COVARIANCE_CORRELATION,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceCorrelation,
  genererVariante: construireAvecVarianteId,
  largeurFigure: 360,
  sousTitre: "Statistique à deux variables",
  eyebrow: "5e (6h) — Entraînement",
};

export function App56gen114() {
  return <AppEcransTrigo config={CONFIG} />;
}
