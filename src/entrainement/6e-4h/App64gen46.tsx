// Copie 6e (4h) de `src/entrainement/5e-6h/App56gen156.tsx` (64gen46 ← 56gen156, « Géométrie analytique de l'espace », chantier GÉNÉRATEURS A, 14/12/2026).
import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceVN64 } from "./generateurs64/planVecteurNormal64";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceVN64 } from "./generateurs64/planVecteurNormal64";
import { DEFINITION_VN64 } from "./generateurs64/planVecteurNormal64/definition";

/**
 * `64gen46` — « Plan et vecteur normal » (6e (4h), « Géométrie analytique de l'espace » ; manuel 4h : synthèses 5 et 8,
 * ex. 7 b, 11 série 1 c et série 2). Copie séparée de `56gen156` (5e (6h)) : mêmes écrans (socle `AppEcransTrigo`, étapes en
 * données de `5e-6h/generateurs56/communAnalytique/`), familles réduites et ajustées au manuel 4h (voir l'en-tête de
 * `generateurs64/planVecteurNormal64/index.ts`). `?code=` : mêmes fonctions que l'adaptateur papier.
 */
const CONFIG: ConfigAppEcrans<ExerciceVN64, string> = {
  id: "64gen46",
  titre: "Plan et vecteur normal",
  eyebrow: "6e (4h) — Entraînement",
  sousTitre: "Géométrie analytique de l'espace",
  definition: DEFINITION_VN64,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceVN64,
  genererVariante: construireAvecVarianteId,
};

export function App64gen46() {
  return <AppEcransTrigo config={CONFIG} />;
}
