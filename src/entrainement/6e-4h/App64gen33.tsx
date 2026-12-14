// Copie 6e (4h) de `src/entrainement/5e-6h/App56gen133.tsx` (64gen33 ← 56gen133, « Calcul vectoriel dans l'espace », chantier GÉNÉRATEURS A, 14/12/2026).
import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceCV } from "./generateurs64/combinaisonVecteurs3D";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceCV } from "./generateurs64/combinaisonVecteurs3D";
import { DEFINITION_CV } from "./generateurs64/combinaisonVecteurs3D/definition";

/**
 * `64gen33` — « Combinaison de vecteurs de l'espace » (6e (4h), « Calcul vectoriel dans l'espace » ; composantes ; manuel 4h : ex. 6 c, 8 a ; famille « parenthèses » retirée). Copie séparée de `56gen133` (5e (6h)) :
 * mêmes écrans (socle `AppEcransTrigo`, étapes en données importées de `5e-6h/generateurs56/communVectorielle/`), familles
 * réduites au manuel 4h (voir l'en-tête de `generateurs64/combinaisonVecteurs3D/index.ts`). `?code=` : mêmes fonctions que l'adaptateur papier.
 */
const CONFIG: ConfigAppEcrans<ExerciceCV, string> = {
  id: "64gen33",
  titre: "Combinaison de vecteurs de l'espace",
  eyebrow: "6e (4h) — Entraînement",
  sousTitre: "Calcul vectoriel dans l'espace",
  definition: DEFINITION_CV,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceCV,
  genererVariante: construireAvecVarianteId,
};

export function App64gen33() {
  return <AppEcransTrigo config={CONFIG} />;
}
