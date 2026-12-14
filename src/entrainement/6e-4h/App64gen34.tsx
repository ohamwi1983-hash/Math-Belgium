// Copie 6e (4h) de `src/entrainement/5e-6h/App56gen139.tsx` (64gen34 ← 56gen139, « Calcul vectoriel dans l'espace », chantier GÉNÉRATEURS A, 14/12/2026).
import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceMG } from "./generateurs64/milieuSegment";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceMG } from "./generateurs64/milieuSegment";
import { DEFINITION_MG } from "./generateurs64/milieuSegment/definition";

/**
 * `64gen34` — « Milieu d'un segment » (6e (4h), « Calcul vectoriel dans l'espace » ; milieu ; manuel 4h : ex. 6 b, 7 ; centre de gravité retiré). Copie séparée de `56gen139` (5e (6h)) :
 * mêmes écrans (socle `AppEcransTrigo`, étapes en données importées de `5e-6h/generateurs56/communVectorielle/`), familles
 * réduites au manuel 4h (voir l'en-tête de `generateurs64/milieuSegment/index.ts`). `?code=` : mêmes fonctions que l'adaptateur papier.
 */
const CONFIG: ConfigAppEcrans<ExerciceMG, string> = {
  id: "64gen34",
  titre: "Milieu d'un segment",
  eyebrow: "6e (4h) — Entraînement",
  sousTitre: "Calcul vectoriel dans l'espace",
  definition: DEFINITION_MG,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceMG,
  genererVariante: construireAvecVarianteId,
};

export function App64gen34() {
  return <AppEcransTrigo config={CONFIG} />;
}
