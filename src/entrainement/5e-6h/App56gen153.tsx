import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceED } from "./generateurs56/equationsDroite3D";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceED } from "./generateurs56/equationsDroite3D";
import { DEFINITION_ED } from "./generateurs56/equationsDroite3D/definition";

/**
 * `56gen153` — « Équations d'une droite de l'espace » (5e (6h), « Géométrie analytique de l'espace », droites ; manuel : synthèses 1 à 3, exploration 2 e, ex. 7 série 1. Copie 3D de gen42).
 * Socle d'écrans partagé (`AppEcransTrigo`, étapes décrites en données : `generateurs56/communAnalytique/etapes.ts`) ;
 * `?code=` : mêmes fonctions que l'adaptateur papier. Chantier GÉNÉRATEURS A du 14/12/2026.
 */
const CONFIG: ConfigAppEcrans<ExerciceED, string> = {
  id: "56gen153",
  titre: "Équations d'une droite de l'espace",
  eyebrow: "5e (6h) — Entraînement",
  sousTitre: "Géométrie analytique de l'espace",
  definition: DEFINITION_ED,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceED,
  genererVariante: construireAvecVarianteId,
};

export function App56gen153() {
  return <AppEcransTrigo config={CONFIG} />;
}
