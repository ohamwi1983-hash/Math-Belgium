// Copie 6e (4h) de `src/entrainement/5e-6h/App56gen132.tsx` (64gen32 ← 56gen132, « Calcul vectoriel dans l'espace », chantier GÉNÉRATEURS A, 14/12/2026).
import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExercicePR } from "./generateurs64/pointRelation";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExercicePR } from "./generateurs64/pointRelation";
import { DEFINITION_PR } from "./generateurs64/pointRelation/definition";

/**
 * `64gen32` — « Point défini par une relation vectorielle » (6e (4h), « Calcul vectoriel dans l'espace » ; composantes ; manuel 4h : ex. 6 b 2, 8 b ; familles « translation » et « symétrique » retirées). Copie séparée de `56gen132` (5e (6h)) :
 * mêmes écrans (socle `AppEcransTrigo`, étapes en données importées de `5e-6h/generateurs56/communVectorielle/`), familles
 * réduites au manuel 4h (voir l'en-tête de `generateurs64/pointRelation/index.ts`). `?code=` : mêmes fonctions que l'adaptateur papier.
 */
const CONFIG: ConfigAppEcrans<ExercicePR, string> = {
  id: "64gen32",
  titre: "Point défini par une relation vectorielle",
  eyebrow: "6e (4h) — Entraînement",
  sousTitre: "Calcul vectoriel dans l'espace",
  definition: DEFINITION_PR,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExercicePR,
  genererVariante: construireAvecVarianteId,
};

export function App64gen32() {
  return <AppEcransTrigo config={CONFIG} />;
}
