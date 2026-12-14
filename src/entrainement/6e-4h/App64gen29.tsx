// Copie 6e (4h) de `src/entrainement/5e-6h/App56gen134.tsx` (64gen29 ← 56gen134, « Calcul vectoriel dans l'espace », chantier GÉNÉRATEURS A, 14/12/2026).
import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceSS } from "./generateurs64/sommeSolide";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceSS } from "./generateurs64/sommeSolide";
import { DEFINITION_SS } from "./generateurs64/sommeSolide/definition";

/**
 * `64gen29` — « Somme de vecteurs dans un parallélépipède » (6e (4h), « Calcul vectoriel dans l'espace » ; vecteurs égaux, somme, Chasles ; manuel 4h : ex. 3 a, 4 ; famille « comparer » retirée, terme soustrait ajouté). Copie séparée de `56gen134` (5e (6h)) :
 * mêmes écrans (socle `AppEcransTrigo`, étapes en données importées de `5e-6h/generateurs56/communVectorielle/`), familles
 * réduites au manuel 4h (voir l'en-tête de `generateurs64/sommeSolide/index.ts`). `?code=` : mêmes fonctions que l'adaptateur papier.
 */
const CONFIG: ConfigAppEcrans<ExerciceSS, string> = {
  id: "64gen29",
  titre: "Somme de vecteurs dans un parallélépipède",
  eyebrow: "6e (4h) — Entraînement",
  sousTitre: "Calcul vectoriel dans l'espace",
  definition: DEFINITION_SS,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceSS,
  genererVariante: construireAvecVarianteId,
  largeurFigure: 400,
};

export function App64gen29() {
  return <AppEcransTrigo config={CONFIG} />;
}
