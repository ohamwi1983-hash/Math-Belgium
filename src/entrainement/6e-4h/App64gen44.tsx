// Copie 6e (4h) de `src/entrainement/5e-6h/App56gen154.tsx` (64gen44 ← 56gen154, « Géométrie analytique de l'espace », chantier GÉNÉRATEURS A, 14/12/2026).
import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceDP64 } from "./generateurs64/droiteDeuxPlans64";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceDP64 } from "./generateurs64/droiteDeuxPlans64";
import { DEFINITION_DP64 } from "./generateurs64/droiteDeuxPlans64/definition";

/**
 * `64gen44` — « Droite donnée par deux plans » (6e (4h), « Géométrie analytique de l'espace » ; manuel 4h : synthèses 3
 * (remarque), 8 et 9, ex. 3 c, 10 série 3 a et d, 15 a). Copie séparée de `56gen154` (5e (6h)) : mêmes écrans (socle
 * `AppEcransTrigo`, étapes en données de `5e-6h/generateurs56/communAnalytique/`), paramètre r du manuel, famille
 * `pointsConnus` ajoutée (voir l'en-tête de `generateurs64/droiteDeuxPlans64/index.ts`). `?code=` : mêmes fonctions que
 * l'adaptateur papier.
 */
const CONFIG: ConfigAppEcrans<ExerciceDP64, string> = {
  id: "64gen44",
  titre: "Droite donnée par deux plans",
  eyebrow: "6e (4h) — Entraînement",
  sousTitre: "Géométrie analytique de l'espace",
  definition: DEFINITION_DP64,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceDP64,
  genererVariante: construireAvecVarianteId,
};

export function App64gen44() {
  return <AppEcransTrigo config={CONFIG} />;
}
