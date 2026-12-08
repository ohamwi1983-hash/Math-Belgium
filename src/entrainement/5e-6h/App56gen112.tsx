// Copie 5e (6h) de `5e-4h/App5gen37.tsx` (56gen112 ← 5gen37, chapitre « Statistique à deux variables » du 08/12/2026) — copiée pour que les deux années puissent diverger.
import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceMoindresCarres } from "./generateurs56/moindresCarres/core/moindresCarres";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceMoindresCarres } from "./generateurs56/moindresCarres";
import { DEFINITION_MOINDRES_CARRES } from "./generateurs56/moindresCarres/ui/definitionMoindresCarres";
import type { PhaseMoindresCarres } from "./generateurs56/moindresCarres/ui/formatMoindresCarres";

/**
 * `5gen37` — « Droite des moindres carrés » (5e ch. 6, § 4, processus 2 APPLIQUER) : à la main sur une
 * petite série (G, tableau des écarts, a, b, prévision) ou à la calculatrice sur une série réelle (a et b
 * arrondis, prévisions dans les deux sens). Socle `AppEcransTrigo` ; `?code=` : mêmes fonctions que
 * `generateurs5e/moindresCarres/exportEvaluation.ts`.
 */
const CONFIG: ConfigAppEcrans<ExerciceMoindresCarres, PhaseMoindresCarres> = {
  id: "56gen112",
  titre: "Droite des moindres carrés",
  definition: DEFINITION_MOINDRES_CARRES,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceMoindresCarres,
  genererVariante: construireAvecVarianteId,
  largeurFigure: 360,
  sousTitre: "Statistique à deux variables",
  eyebrow: "5e (6h) — Entraînement",
};

export function App56gen112() {
  return <AppEcransTrigo config={CONFIG} />;
}
