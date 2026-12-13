import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceND } from "./generateurs56/normeDistance3D";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceND } from "./generateurs56/normeDistance3D";
import { DEFINITION_ND } from "./generateurs56/normeDistance3D/definition";

/**
 * `56gen138` — « Norme et distance dans l'espace » (5e (6h), « Géométrie vectorielle du plan et de l'espace », norme ; manuel : 10.15, ex. 9 b, 10 a.
 * Copie 3D de gen26).
 * Socle d'écrans partagé (`AppEcransTrigo`, étapes décrites en données : `generateurs56/communVectorielle/etapes.ts`) ;
 * `?code=` : mêmes fonctions que l'adaptateur papier. Chantier GÉNÉRATEURS A du 13/12/2026.
 */
const CONFIG: ConfigAppEcrans<ExerciceND, string> = {
  id: "56gen138",
  titre: "Norme et distance dans l'espace",
  eyebrow: "5e (6h) — Entraînement",
  sousTitre: "Géométrie vectorielle du plan et de l'espace",
  definition: DEFINITION_ND,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceND,
  genererVariante: construireAvecVarianteId,
};

export function App56gen138() {
  return <AppEcransTrigo config={CONFIG} />;
}
