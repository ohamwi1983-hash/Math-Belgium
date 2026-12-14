import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceCV } from "./generateurs56/combinaisonVecteurs3D";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceCV } from "./generateurs56/combinaisonVecteurs3D";
import { DEFINITION_CV } from "./generateurs56/combinaisonVecteurs3D/definition";

/**
 * `56gen133` — « Combinaison de vecteurs de l'espace » (5e (6h), « Géométrie vectorielle du plan et de l'espace », composantes ; manuel : synthèse 3,
 * ex. 10 a. Copie 3D de gen22).
 * Socle d'écrans partagé (`AppEcransTrigo`, étapes décrites en données : `generateurs56/communVectorielle/etapes.ts`) ;
 * `?code=` : mêmes fonctions que l'adaptateur papier. Chantier GÉNÉRATEURS A du 13/12/2026.
 */
const CONFIG: ConfigAppEcrans<ExerciceCV, string> = {
  id: "56gen133",
  titre: "Combinaison de vecteurs de l'espace",
  eyebrow: "5e (6h) — Entraînement",
  sousTitre: "Géométrie vectorielle du plan et de l'espace",
  definition: DEFINITION_CV,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceCV,
  genererVariante: construireAvecVarianteId,
};

export function App56gen133() {
  return <AppEcransTrigo config={CONFIG} />;
}
