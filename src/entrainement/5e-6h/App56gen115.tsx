// Copie 5e (6h) de `5e-4h/App5gen78.tsx` (56gen115 ← 5gen78, chapitre « Statistique à deux variables » du 08/12/2026) — copiée pour que les deux années puissent diverger.
import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceModeliserPrevoir } from "../5e-4h/core5e/modeliserPrevoir";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceModeliserPrevoir } from "./generateurs56/modeliserPrevoir";
import { DEFINITION_MODELISER_PREVOIR } from "./generateurs56/modeliserPrevoir/ui/definitionModeliserPrevoir";
import type { PhaseModeliser } from "../5e-4h/ui5e/formatModeliserPrevoir";

/**
 * `5gen78` — « Modéliser et prévoir en contexte » (5e ch. 6, § 6, processus 3 TRANSFÉRER, calculatrice
 * indispensable). Série réaliste : droite des moindres carrés et r à la calculatrice, fiabilité,
 * prévision (interpolation ou extrapolation), seuil. Socle `AppEcransTrigo` ; `?code=` : mêmes
 * fonctions que `generateurs5e/modeliserPrevoir/exportEvaluation.ts`.
 */
const CONFIG: ConfigAppEcrans<ExerciceModeliserPrevoir, PhaseModeliser> = {
  id: "56gen115",
  titre: "Modéliser et prévoir en contexte",
  definition: DEFINITION_MODELISER_PREVOIR,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceModeliserPrevoir,
  genererVariante: construireAvecVarianteId,
  largeurFigure: 400,
  sousTitre: "Statistique à deux variables",
  eyebrow: "5e (6h) — Entraînement",
};

export function App56gen115() {
  return <AppEcransTrigo config={CONFIG} />;
}
