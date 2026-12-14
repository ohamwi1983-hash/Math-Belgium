import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceEPa } from "./generateurs56/ensemblesParticuliers";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceEPa } from "./generateurs56/ensemblesParticuliers";
import { DEFINITION_EPA } from "./generateurs56/ensemblesParticuliers/definition";

/**
 * `56gen157` — « Plans et droites particuliers » (5e (6h), « Géométrie analytique de l'espace », plans et droites parallèles aux axes ; manuel : exploration 4, ex. 1).
 * Socle d'écrans partagé (`AppEcransTrigo`, étapes décrites en données : `generateurs56/communAnalytique/etapes.ts`) ;
 * `?code=` : mêmes fonctions que l'adaptateur papier. Chantier GÉNÉRATEURS A du 14/12/2026.
 */
const CONFIG: ConfigAppEcrans<ExerciceEPa, string> = {
  id: "56gen157",
  titre: "Plans et droites particuliers",
  eyebrow: "5e (6h) — Entraînement",
  sousTitre: "Géométrie analytique de l'espace",
  definition: DEFINITION_EPA,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceEPa,
  genererVariante: construireAvecVarianteId,
};

export function App56gen157() {
  return <AppEcransTrigo config={CONFIG} />;
}
