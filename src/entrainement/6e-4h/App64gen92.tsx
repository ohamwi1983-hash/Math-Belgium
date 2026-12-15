// Copie 6e (4h) de `src/entrainement/6e-6h/App6gen117.tsx` (64gen92, « Variables aléatoires et lois de probabilités », chantier GÉNÉRATEURS B du 15/12/2026).
import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceCG, PhaseCG } from "./generateurs64/courbeGauss64/core6e/courbeGauss";
import { CATALOGUE_VARIANTES, construireAvecVariante, genererExerciceCG } from "./generateurs64/courbeGauss64/generateurs6e/courbeGauss";
import { DEFINITION_CG } from "./generateurs64/courbeGauss64/ui6e/formatCourbeGauss";

/**
 * `64gen92` — copie 6e (4h) de `6gen117` — « Courbe de Gauss : aires et règle empirique » (processus 1 CONNAÎTRE).
 * Aire colorée ↔ probabilité ↔ écriture avec Φ ; règle empirique 68,3 / 95,4 / 99,7 % et « un seul côté ».
 * `?code=` : mêmes fonctions que `generateurs6e/courbeGauss/exportEvaluation.ts`.
 */
const CONFIG: ConfigAppEcrans<ExerciceCG, PhaseCG> = {
  id: "64gen92",
  titre: "Courbe de Gauss : aires et règle empirique",
  eyebrow: "6e (4h) — Entraînement",
  sousTitre: "Variables aléatoires et lois de probabilités",
  definition: DEFINITION_CG,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceCG,
  genererVariante: construireAvecVariante,
  figureToujoursVisible: true,
};

export function App64gen92() {
  return <AppEcransTrigo config={CONFIG} />;
}
