// Copie 6e (4h) de `src/entrainement/5e-6h/App56gen157.tsx` (64gen47 ← 56gen157, « Géométrie analytique de l'espace », chantier GÉNÉRATEURS A, 14/12/2026).
import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceEPa64 } from "./generateurs64/plansDroitesParticuliers64";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceEPa64 } from "./generateurs64/plansDroitesParticuliers64";
import { DEFINITION_EPA64 } from "./generateurs64/plansDroitesParticuliers64/definition";

/**
 * `64gen47` — « Plans et droites particuliers » (6e (4h), « Géométrie analytique de l'espace » ; manuel 4h : exploration 1,
 * synthèse 4, ex. 1 et 9). Copie séparée de `56gen157` (5e (6h)) : mêmes écrans et familles (socle `AppEcransTrigo`, étapes
 * en données de `5e-6h/generateurs56/communAnalytique/`), plans du repère nommés comme le manuel (xOy). `?code=` : mêmes
 * fonctions que l'adaptateur papier.
 */
const CONFIG: ConfigAppEcrans<ExerciceEPa64, string> = {
  id: "64gen47",
  titre: "Plans et droites particuliers",
  eyebrow: "6e (4h) — Entraînement",
  sousTitre: "Géométrie analytique de l'espace",
  definition: DEFINITION_EPA64,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceEPa64,
  genererVariante: construireAvecVarianteId,
};

export function App64gen47() {
  return <AppEcransTrigo config={CONFIG} />;
}
