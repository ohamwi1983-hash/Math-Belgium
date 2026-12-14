// Copie 6e (4h) de `src/entrainement/5e-6h/App56gen141.tsx` (64gen31 ← 56gen141, « Calcul vectoriel dans l'espace », chantier GÉNÉRATEURS A, 14/12/2026).
import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExercicePG } from "./generateurs64/parallelogrammeEspace";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExercicePG } from "./generateurs64/parallelogrammeEspace";
import { DEFINITION_PG } from "./generateurs64/parallelogrammeEspace/definition";

/**
 * `64gen31` — « Parallélogramme dans l'espace » (6e (4h), « Calcul vectoriel dans l'espace » ; vecteurs égaux (3.3) ; manuel 4h : ex. 12 b, 13 b). Copie séparée de `56gen141` (5e (6h)) :
 * mêmes écrans (socle `AppEcransTrigo`, étapes en données importées de `5e-6h/generateurs56/communVectorielle/`), familles
 * réduites au manuel 4h (voir l'en-tête de `generateurs64/parallelogrammeEspace/index.ts`). `?code=` : mêmes fonctions que l'adaptateur papier.
 */
const CONFIG: ConfigAppEcrans<ExercicePG, string> = {
  id: "64gen31",
  titre: "Parallélogramme dans l'espace",
  eyebrow: "6e (4h) — Entraînement",
  sousTitre: "Calcul vectoriel dans l'espace",
  definition: DEFINITION_PG,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExercicePG,
  genererVariante: construireAvecVarianteId,
};

export function App64gen31() {
  return <AppEcransTrigo config={CONFIG} />;
}
