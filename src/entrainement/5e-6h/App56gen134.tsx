import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceSS } from "./generateurs56/sommeSolide";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceSS } from "./generateurs56/sommeSolide";
import { DEFINITION_SS } from "./generateurs56/sommeSolide/definition";

/**
 * `56gen134` — « Somme de vecteurs dans un parallélépipède » (5e (6h), « Géométrie vectorielle du plan et de l'espace », relation de Chasles ;
 * manuel : ex. 1 et 2 a. Copie 3D de gen27 ; vecteur désigné sur la figure).
 * Socle d'écrans partagé (`AppEcransTrigo`, étapes décrites en données : `generateurs56/communVectorielle/etapes.ts`) ;
 * `?code=` : mêmes fonctions que l'adaptateur papier. Chantier GÉNÉRATEURS A du 13/12/2026.
 */
const CONFIG: ConfigAppEcrans<ExerciceSS, string> = {
  id: "56gen134",
  titre: "Somme de vecteurs dans un parallélépipède",
  eyebrow: "5e (6h) — Entraînement",
  sousTitre: "Géométrie vectorielle du plan et de l'espace",
  definition: DEFINITION_SS,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceSS,
  genererVariante: construireAvecVarianteId,
  largeurFigure: 400,
};

export function App56gen134() {
  return <AppEcransTrigo config={CONFIG} />;
}
