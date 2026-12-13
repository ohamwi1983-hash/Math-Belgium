import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExercicePG } from "./generateurs56/parallelogrammeEspace";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExercicePG } from "./generateurs56/parallelogrammeEspace";
import { DEFINITION_PG } from "./generateurs56/parallelogrammeEspace/definition";

/**
 * `56gen141` — « Parallélogramme dans l'espace » (5e (6h), « Géométrie vectorielle du plan et de l'espace », vecteurs égaux ; manuel : synthèse 2,
 * ex. 21, 22. Copie 3D de gen84).
 * Socle d'écrans partagé (`AppEcransTrigo`, étapes décrites en données : `generateurs56/communVectorielle/etapes.ts`) ;
 * `?code=` : mêmes fonctions que l'adaptateur papier. Chantier GÉNÉRATEURS A du 13/12/2026.
 */
const CONFIG: ConfigAppEcrans<ExercicePG, string> = {
  id: "56gen141",
  titre: "Parallélogramme dans l'espace",
  eyebrow: "5e (6h) — Entraînement",
  sousTitre: "Géométrie vectorielle du plan et de l'espace",
  definition: DEFINITION_PG,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExercicePG,
  genererVariante: construireAvecVarianteId,
};

export function App56gen141() {
  return <AppEcransTrigo config={CONFIG} />;
}
