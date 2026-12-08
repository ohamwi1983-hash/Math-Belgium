// Copie 5e (6h) de `5e-4h/App5gen77.tsx` (56gen109 ← 5gen77, chapitre « Statistique à deux variables » du 08/12/2026) — copiée pour que les deux années puissent diverger.
import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExercicePointMoyen } from "./generateurs56/pointMoyenStat/core/pointMoyenStat";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExercicePointMoyen } from "./generateurs56/pointMoyenStat";
import { DEFINITION_POINT_MOYEN_STAT } from "./generateurs56/pointMoyenStat/ui/definitionPointMoyenStat";
import type { PhasePointMoyen } from "./generateurs56/pointMoyenStat/ui/formatPointMoyenStat";

/**
 * `5gen77` — « Point moyen et valeurs manquantes » (5e ch. 6, § 1, processus 2 APPLIQUER) : G d'un tableau,
 * une ou deux valeurs effacées connaissant G, droite de Mayer depuis G₁ et G₂ et prévisions dans les deux
 * sens. Socle `AppEcransTrigo` ; `?code=` : mêmes fonctions que `generateurs5e/pointMoyenStat/exportEvaluation.ts`.
 */
const CONFIG: ConfigAppEcrans<ExercicePointMoyen, PhasePointMoyen> = {
  id: "56gen109",
  titre: "Point moyen et valeurs manquantes",
  definition: DEFINITION_POINT_MOYEN_STAT,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExercicePointMoyen,
  genererVariante: construireAvecVarianteId,
  largeurFigure: 360,
  sousTitre: "Statistique à deux variables",
  eyebrow: "5e (6h) — Entraînement",
};

export function App56gen109() {
  return <AppEcransTrigo config={CONFIG} />;
}
