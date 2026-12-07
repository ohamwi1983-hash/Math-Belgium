// Copie 5e (6h) de `5e-4h/App5gen74.tsx` (56gen91 ← 5gen74, chantier D1 « Dérivées et applications » du 07/12/2026) — copiée pour que les deux années puissent diverger.
import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceGraphiqueDerivee } from "./generateurs56/graphiqueDerivee/core/graphiqueDerivee";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceGraphiqueDerivee } from "./generateurs56/graphiqueDerivee";
import { DEFINITION_GRAPHIQUE_DERIVEE_ECRAN } from "./generateurs56/graphiqueDerivee/ui/definitionGraphiqueDerivee";

/**
 * `5gen74` — « Du graphique de f′ aux variations de f » (5e ch. 5, § 6, processus 2 APPLIQUER) :
 * seul le graphique de f′ est donné ; signe de f′, extremums de f, concavité, points d'inflexion.
 * Socle `AppEcransTrigo` ; `?code=` : mêmes fonctions que
 * `generateurs5e/graphiqueDerivee/exportEvaluation.ts`.
 */
const CONFIG: ConfigAppEcrans<ExerciceGraphiqueDerivee, string> = {
  id: "56gen91",
  titre: "Du graphique de f′ aux variations de f",
  definition: DEFINITION_GRAPHIQUE_DERIVEE_ECRAN,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceGraphiqueDerivee,
  genererVariante: construireAvecVarianteId,
  largeurFigure: 330,
  sousTitre: "Dérivées et applications",
  eyebrow: "5e (6h) — Entraînement",
};

export function App56gen91() {
  return <AppEcransTrigo config={CONFIG} />;
}
