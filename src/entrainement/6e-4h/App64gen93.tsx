// Copie 6e (4h) de `src/entrainement/6e-6h/App6gen120.tsx` (64gen93, « Variables aléatoires et lois de probabilités », chantier GÉNÉRATEURS B du 15/12/2026).
import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import { BoutonTablePhi } from "../components/BoutonTablePhi";
import type { ExerciceNP, PhaseNP } from "./generateurs64/normaleParametres64/core6e/normaleParametres";
import { CATALOGUE_VARIANTES, construireAvecVariante, genererExerciceNP } from "./generateurs64/normaleParametres64/generateurs6e/normaleParametres";
import { DEFINITION_NP } from "./generateurs64/normaleParametres64/ui6e/formatNormaleParametres";

/**
 * `64gen93` — copie 6e (4h) de `6gen120` — « Loi normale : retrouver μ ou σ » (processus 3 TRANSFÉRER). z par la table à
 * l'envers (consultable), puis le paramètre inconnu (système si deux proportions).
 * `?code=` : mêmes fonctions que `generateurs6e/normaleParametres/exportEvaluation.ts`.
 */
const CONFIG: ConfigAppEcrans<ExerciceNP, PhaseNP> = {
  id: "64gen93",
  titre: "Loi normale : retrouver μ ou σ",
  eyebrow: "6e (4h) — Entraînement",
  sousTitre: "Variables aléatoires et lois de probabilités",
  definition: DEFINITION_NP,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceNP,
  genererVariante: construireAvecVariante,
};

export function App64gen93() {
  return (
    <>
      <AppEcransTrigo config={CONFIG} />
      <BoutonTablePhi />
    </>
  );
}
