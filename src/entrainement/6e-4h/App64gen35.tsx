import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceDC3 } from "./generateurs64/decompositionVecteur64";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceDC3 } from "./generateurs64/decompositionVecteur64";
import { DEFINITION_DC3 } from "./generateurs64/decompositionVecteur64/definition";

/**
 * `64gen35` — « Décomposer un vecteur dans un parallélépipède » (6e (4h), « Calcul vectoriel dans l'espace » ; chantier GÉNÉRATEURS B du 14/12/2026). Copie séparée de
 * `56gen140` (5e (6h)) réduite aux familles du manuel 4h (détail en tête de `generateurs64/decompositionVecteur64/index.ts`). Socle d'écrans
 * partagé (`AppEcransTrigo`) ; `?code=` : mêmes fonctions que l'adaptateur papier.
 */
const CONFIG: ConfigAppEcrans<ExerciceDC3, string> = {
  id: "64gen35",
  titre: "Décomposer un vecteur dans un parallélépipède",
  eyebrow: "6e (4h) — Entraînement",
  sousTitre: "Calcul vectoriel dans l'espace",
  definition: DEFINITION_DC3,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceDC3,
  genererVariante: construireAvecVarianteId,
  largeurFigure: 400,
  figureToujoursVisible: true,
};

export function App64gen35() {
  return <AppEcransTrigo config={CONFIG} />;
}
