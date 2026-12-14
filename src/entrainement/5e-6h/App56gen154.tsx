import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceDP } from "./generateurs56/droiteDeuxPlans";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceDP } from "./generateurs56/droiteDeuxPlans";
import { DEFINITION_DP } from "./generateurs56/droiteDeuxPlans/definition";

/**
 * `56gen154` — « Droite donnée par deux plans » (5e (6h), « Géométrie analytique de l'espace », droites ; manuel : synthèses 4 et 12, ex. 7 série 2, 2 c).
 * Socle d'écrans partagé (`AppEcransTrigo`, étapes décrites en données : `generateurs56/communAnalytique/etapes.ts`) ;
 * `?code=` : mêmes fonctions que l'adaptateur papier. Chantier GÉNÉRATEURS A du 14/12/2026.
 */
const CONFIG: ConfigAppEcrans<ExerciceDP, string> = {
  id: "56gen154",
  titre: "Droite donnée par deux plans",
  eyebrow: "5e (6h) — Entraînement",
  sousTitre: "Géométrie analytique de l'espace",
  definition: DEFINITION_DP,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceDP,
  genererVariante: construireAvecVarianteId,
};

export function App56gen154() {
  return <AppEcransTrigo config={CONFIG} />;
}
