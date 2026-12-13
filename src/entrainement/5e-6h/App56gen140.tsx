import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceDC3 } from "./generateurs56/decompositionCube";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceDC3 } from "./generateurs56/decompositionCube";
import { DEFINITION_DC3 } from "./generateurs56/decompositionCube/definition";

/**
 * `56gen140` — « Décomposer un vecteur dans un parallélépipède » (5e (6h), « Géométrie vectorielle du plan et de l'espace », vecteurs de l'espace ;
 * manuel : remarque de 10.9, ex. 2 b. Copie 3D de gen82).
 * Socle d'écrans partagé (`AppEcransTrigo`, étapes décrites en données : `generateurs56/communVectorielle/etapes.ts`) ;
 * `?code=` : mêmes fonctions que l'adaptateur papier. Chantier GÉNÉRATEURS A du 13/12/2026.
 */
const CONFIG: ConfigAppEcrans<ExerciceDC3, string> = {
  id: "56gen140",
  titre: "Décomposer un vecteur dans un parallélépipède",
  eyebrow: "5e (6h) — Entraînement",
  sousTitre: "Géométrie vectorielle du plan et de l'espace",
  definition: DEFINITION_DC3,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceDC3,
  genererVariante: construireAvecVarianteId,
  largeurFigure: 400,
  figureToujoursVisible: true,
};

export function App56gen140() {
  return <AppEcransTrigo config={CONFIG} />;
}
