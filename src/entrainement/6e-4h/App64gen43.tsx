// Copie 6e (4h) de `src/entrainement/5e-6h/App56gen153.tsx` (64gen43 ← 56gen153, « Géométrie analytique de l'espace », chantier GÉNÉRATEURS A, 14/12/2026).
import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceED64 } from "./generateurs64/equationsDroite64";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceED64 } from "./generateurs64/equationsDroite64";
import { DEFINITION_ED64 } from "./generateurs64/equationsDroite64/definition";

/**
 * `64gen43` — « Équations d'une droite de l'espace » (6e (4h), « Géométrie analytique de l'espace » ; manuel 4h : synthèses 1
 * et 2, ex. 1 c, 2, 3 a–b, 10). Copie séparée de `56gen153` (5e (6h)) : mêmes écrans (socle `AppEcransTrigo`, étapes en données
 * importées de `5e-6h/generateurs56/communAnalytique/`), paramètres r ⁄ k du manuel, familles réduites et ajustées au manuel 4h
 * (voir l'en-tête de `generateurs64/equationsDroite64/index.ts`). `?code=` : mêmes fonctions que l'adaptateur papier.
 */
const CONFIG: ConfigAppEcrans<ExerciceED64, string> = {
  id: "64gen43",
  titre: "Équations d'une droite de l'espace",
  eyebrow: "6e (4h) — Entraînement",
  sousTitre: "Géométrie analytique de l'espace",
  definition: DEFINITION_ED64,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceED64,
  genererVariante: construireAvecVarianteId,
};

export function App64gen43() {
  return <AppEcransTrigo config={CONFIG} />;
}
