import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceDPP } from "./generateurs56/distancePointPlan";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceDPP } from "./generateurs56/distancePointPlan";
import { DEFINITION_DPP } from "./generateurs56/distancePointPlan/definition";

/**
 * `56gen162` — « Distance d'un point à un plan » (5e (6h), « Géométrie analytique de l'espace », distances ; manuel : synthèse 19 a, ex. 4 b, 16. Copie 3D de gen47 et gen96).
 * Socle d'écrans partagé (`AppEcransTrigo`, étapes décrites en données : `generateurs56/communAnalytique/etapes.ts`) ;
 * `?code=` : mêmes fonctions que l'adaptateur papier. Chantier GÉNÉRATEURS A du 14/12/2026.
 */
const CONFIG: ConfigAppEcrans<ExerciceDPP, string> = {
  id: "56gen162",
  titre: "Distance d'un point à un plan",
  eyebrow: "5e (6h) — Entraînement",
  sousTitre: "Géométrie analytique de l'espace",
  definition: DEFINITION_DPP,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceDPP,
  genererVariante: construireAvecVarianteId,
};

export function App56gen162() {
  return <AppEcransTrigo config={CONFIG} />;
}
