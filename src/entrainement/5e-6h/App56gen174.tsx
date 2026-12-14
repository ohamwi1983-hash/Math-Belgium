import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceDS } from "./generateurs56/discussionSystemes";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceDS } from "./generateurs56/discussionSystemes";
import { DEFINITION_DS } from "./generateurs56/discussionSystemes/definition";

/**
 * `56gen174` — « Discuter un système avec un paramètre » (5e (6h), « Géométrie analytique de l'espace » ; manuel : synthèse 26, exercice 21).
 * Socle d'écrans partagé (`AppEcransTrigo`, étapes en données : `generateurs56/communSystemes/etapes.ts`) ; `?code=` :
 * mêmes fonctions que l'adaptateur papier. Chantier GÉNÉRATEURS B du 14/12/2026.
 */
const CONFIG: ConfigAppEcrans<ExerciceDS, string> = {
  id: "56gen174",
  titre: "Discuter un système avec un paramètre",
  eyebrow: "5e (6h) — Entraînement",
  sousTitre: "Géométrie analytique de l'espace",
  definition: DEFINITION_DS,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceDS,
  genererVariante: construireAvecVarianteId,
};

export function App56gen174() {
  return <AppEcransTrigo config={CONFIG} />;
}
