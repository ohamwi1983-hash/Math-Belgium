import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceDD } from "./generateurs56/deuxDroites3D";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceDD } from "./generateurs56/deuxDroites3D";
import { DEFINITION_DD } from "./generateurs56/deuxDroites3D/definition";

/**
 * `56gen161` — « Deux droites de l'espace » (5e (6h), « Géométrie analytique de l'espace », positions relatives ; manuel : exploration 7 c, ex. 12 d, f, 15 a. Copie 3D de gen48, gen95, gen97).
 * Socle d'écrans partagé (`AppEcransTrigo`, étapes décrites en données : `generateurs56/communAnalytique/etapes.ts`) ;
 * `?code=` : mêmes fonctions que l'adaptateur papier. Chantier GÉNÉRATEURS A du 14/12/2026.
 */
const CONFIG: ConfigAppEcrans<ExerciceDD, string> = {
  id: "56gen161",
  titre: "Deux droites de l'espace",
  eyebrow: "5e (6h) — Entraînement",
  sousTitre: "Géométrie analytique de l'espace",
  definition: DEFINITION_DD,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceDD,
  genererVariante: construireAvecVarianteId,
};

export function App56gen161() {
  return <AppEcransTrigo config={CONFIG} />;
}
