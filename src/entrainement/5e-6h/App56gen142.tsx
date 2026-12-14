import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceAV } from "./generateurs56/positionsAvions";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceAV } from "./generateurs56/positionsAvions";
import { DEFINITION_AV } from "./generateurs56/positionsAvions/definition";

/**
 * `56gen142` — « Avions et drone : vecteurs-positions » (5e (6h), « Géométrie vectorielle du plan et de l'espace », composantes et norme en contexte ;
 * manuel : explorations 4 et 8 e. Copie 3D de gen86).
 * Socle d'écrans partagé (`AppEcransTrigo`, étapes décrites en données : `generateurs56/communVectorielle/etapes.ts`) ;
 * `?code=` : mêmes fonctions que l'adaptateur papier. Chantier GÉNÉRATEURS A du 13/12/2026.
 */
const CONFIG: ConfigAppEcrans<ExerciceAV, string> = {
  id: "56gen142",
  titre: "Avions et drone : vecteurs-positions",
  eyebrow: "5e (6h) — Entraînement",
  sousTitre: "Géométrie vectorielle du plan et de l'espace",
  definition: DEFINITION_AV,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceAV,
  genererVariante: construireAvecVarianteId,
};

export function App56gen142() {
  return <AppEcransTrigo config={CONFIG} />;
}
