// Copie 6e (4h) de `src/entrainement/6e-6h/App6gen116.tsx` (64gen91, « Variables aléatoires et lois de probabilités », chantier GÉNÉRATEURS B du 15/12/2026).
import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import { BoutonTablePhi } from "../components/BoutonTablePhi";
import type { ExerciceLTP, PhaseLTP } from "./generateurs64/lectureTablePhi64/core6e/lectureTablePhi";
import { CATALOGUE_VARIANTES, construireAvecVariante, genererExerciceLTP } from "./generateurs64/lectureTablePhi64/generateurs6e/lectureTablePhi";
import { DEFINITION_LTP } from "./generateurs64/lectureTablePhi64/ui6e/formatLectureTablePhi";

/**
 * `64gen91` — copie 6e (4h) de `6gen116` — « Lire la table de Φ » (processus 1 CONNAÎTRE). Table complète consultable
 * (bouton « Table de Φ », hors du socle d'écrans) ; deux écrans par variante.
 * `?code=` : mêmes fonctions que `generateurs6e/lectureTablePhi/exportEvaluation.ts`.
 */
const CONFIG: ConfigAppEcrans<ExerciceLTP, PhaseLTP> = {
  id: "64gen91",
  titre: "Lire la table de Φ",
  eyebrow: "6e (4h) — Entraînement",
  sousTitre: "Variables aléatoires et lois de probabilités",
  definition: DEFINITION_LTP,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceLTP,
  genererVariante: construireAvecVariante,
};

export function App64gen91() {
  return (
    <>
      <AppEcransTrigo config={CONFIG} />
      <BoutonTablePhi />
    </>
  );
}
