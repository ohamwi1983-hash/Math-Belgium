import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceDPl } from "./generateurs56/deuxPlans";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceDPl } from "./generateurs56/deuxPlans";
import { DEFINITION_DPL } from "./generateurs56/deuxPlans/definition";

/**
 * `56gen159` — « Deux plans : parallèles, perpendiculaires » (5e (6h), « Géométrie analytique de l'espace », parallélisme et orthogonalité de plans ; manuel : synthèses 16 à 18, ex. 13, 15 b. Copie 3D de gen45 et gen95).
 * Socle d'écrans partagé (`AppEcransTrigo`, étapes décrites en données : `generateurs56/communAnalytique/etapes.ts`) ;
 * `?code=` : mêmes fonctions que l'adaptateur papier. Chantier GÉNÉRATEURS A du 14/12/2026.
 */
const CONFIG: ConfigAppEcrans<ExerciceDPl, string> = {
  id: "56gen159",
  titre: "Deux plans : parallèles, perpendiculaires",
  eyebrow: "5e (6h) — Entraînement",
  sousTitre: "Géométrie analytique de l'espace",
  definition: DEFINITION_DPL,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceDPl,
  genererVariante: construireAvecVarianteId,
};

export function App56gen159() {
  return <AppEcransTrigo config={CONFIG} />;
}
