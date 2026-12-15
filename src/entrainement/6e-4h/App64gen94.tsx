// Copie 6e (4h) de `src/entrainement/6e-6h/App6gen118.tsx` (64gen94, « Variables aléatoires et lois de probabilités », chantier GÉNÉRATEURS B du 15/12/2026).
import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import { BoutonTablePhi } from "../components/BoutonTablePhi";
import type { ExerciceAN, PhaseAN } from "./generateurs64/approximationNormale64/core6e/approximationNormale";
import { CATALOGUE_VARIANTES, construireAvecVariante, genererExerciceAN } from "./generateurs64/approximationNormale64/generateurs6e/approximationNormale";
import { DEFINITION_AN } from "./generateurs64/approximationNormale64/ui6e/formatApproximationNormale";

/**
 * `64gen94` — « Approximer une loi binomiale par une loi normale » (6e (4h), synthèse 11 du manuel, ex. 21), copie de
 * `6gen118` SANS la correction de continuité (le manuel 4h ne la fait pas). Verdict « approximable ? » (choix jugé, une
 * tentative), puis μ et σ, z, probabilité — ou condition en défaut et loi binomiale exacte. Quatre puces dans les deux
 * cas (le nombre d'écrans ne trahit pas le verdict). Table de Φ consultable.
 * `?code=` : mêmes fonctions que `generateurs6e/approximationNormale/exportEvaluation.ts`.
 */
const CONFIG: ConfigAppEcrans<ExerciceAN, PhaseAN> = {
  id: "64gen94",
  titre: "Approximer une loi binomiale par une loi normale",
  eyebrow: "6e (4h) — Entraînement",
  sousTitre: "Variables aléatoires et lois de probabilités",
  definition: DEFINITION_AN,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceAN,
  genererVariante: construireAvecVariante,
  nombrePuces: 4,
};

export function App64gen94() {
  return (
    <>
      <AppEcransTrigo config={CONFIG} />
      <BoutonTablePhi />
    </>
  );
}
