import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceCP } from "./generateurs56/coplanarite";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceCP } from "./generateurs56/coplanarite";
import { DEFINITION_CP } from "./generateurs56/coplanarite/definition";

/**
 * `56gen137` — « Points coplanaires, vecteurs coplanaires » (5e (6h), « Géométrie vectorielle du plan et de l'espace », coplanarité ; manuel : 10.8, 10.9,
 * ex. 3 c, 11 b. Nouveau).
 * Socle d'écrans partagé (`AppEcransTrigo`, étapes décrites en données : `generateurs56/communVectorielle/etapes.ts`) ;
 * `?code=` : mêmes fonctions que l'adaptateur papier. Chantier GÉNÉRATEURS A du 13/12/2026.
 */
const CONFIG: ConfigAppEcrans<ExerciceCP, string> = {
  id: "56gen137",
  titre: "Points coplanaires, vecteurs coplanaires",
  eyebrow: "5e (6h) — Entraînement",
  sousTitre: "Géométrie vectorielle du plan et de l'espace",
  definition: DEFINITION_CP,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceCP,
  genererVariante: construireAvecVarianteId,
};

export function App56gen137() {
  return <AppEcransTrigo config={CONFIG} />;
}
