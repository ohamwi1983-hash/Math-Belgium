import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExercicePR } from "./generateurs56/pointRelation";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExercicePR } from "./generateurs56/pointRelation";
import { DEFINITION_PR } from "./generateurs56/pointRelation/definition";

/**
 * `56gen132` — « Point défini par une relation vectorielle » (5e (6h), « Géométrie vectorielle du plan et de l'espace », composantes ; manuel : synthèse 3,
 * ex. 10 b. Copie 3D de gen20 et gen21).
 * Socle d'écrans partagé (`AppEcransTrigo`, étapes décrites en données : `generateurs56/communVectorielle/etapes.ts`) ;
 * `?code=` : mêmes fonctions que l'adaptateur papier. Chantier GÉNÉRATEURS A du 13/12/2026.
 */
const CONFIG: ConfigAppEcrans<ExercicePR, string> = {
  id: "56gen132",
  titre: "Point défini par une relation vectorielle",
  eyebrow: "5e (6h) — Entraînement",
  sousTitre: "Géométrie vectorielle du plan et de l'espace",
  definition: DEFINITION_PR,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExercicePR,
  genererVariante: construireAvecVarianteId,
};

export function App56gen132() {
  return <AppEcransTrigo config={CONFIG} />;
}
