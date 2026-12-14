import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceEP } from "./generateurs56/equationsPlan";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceEP } from "./generateurs56/equationsPlan";
import { DEFINITION_EP } from "./generateurs56/equationsPlan/definition";

/**
 * `56gen155` — « Équations d'un plan » (5e (6h), « Géométrie analytique de l'espace », plans ; manuel : synthèses 5 à 7 et 11, exploration 3, ex. 10).
 * Socle d'écrans partagé (`AppEcransTrigo`, étapes décrites en données : `generateurs56/communAnalytique/etapes.ts`) ;
 * `?code=` : mêmes fonctions que l'adaptateur papier. Chantier GÉNÉRATEURS A du 14/12/2026.
 */
const CONFIG: ConfigAppEcrans<ExerciceEP, string> = {
  id: "56gen155",
  titre: "Équations d'un plan",
  eyebrow: "5e (6h) — Entraînement",
  sousTitre: "Géométrie analytique de l'espace",
  definition: DEFINITION_EP,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceEP,
  genererVariante: construireAvecVarianteId,
};

export function App56gen155() {
  return <AppEcransTrigo config={CONFIG} />;
}
