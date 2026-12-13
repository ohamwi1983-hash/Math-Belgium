import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceMG } from "./generateurs56/milieuGravite";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceMG } from "./generateurs56/milieuGravite";
import { DEFINITION_MG } from "./generateurs56/milieuGravite/definition";

/**
 * `56gen139` — « Milieu et centre de gravité » (5e (6h), « Géométrie vectorielle du plan et de l'espace », composantes ; manuel : synthèse 3 b,
 * ex. 4, 9 a, 11 a).
 * Socle d'écrans partagé (`AppEcransTrigo`, étapes décrites en données : `generateurs56/communVectorielle/etapes.ts`) ;
 * `?code=` : mêmes fonctions que l'adaptateur papier. Chantier GÉNÉRATEURS A du 13/12/2026.
 */
const CONFIG: ConfigAppEcrans<ExerciceMG, string> = {
  id: "56gen139",
  titre: "Milieu et centre de gravité",
  eyebrow: "5e (6h) — Entraînement",
  sousTitre: "Géométrie vectorielle du plan et de l'espace",
  definition: DEFINITION_MG,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceMG,
  genererVariante: construireAvecVarianteId,
};

export function App56gen139() {
  return <AppEcransTrigo config={CONFIG} />;
}
