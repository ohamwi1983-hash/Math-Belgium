import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceGL } from "./generateurs56/gaussLignes";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceGL } from "./generateurs56/gaussLignes";
import { DEFINITION_GL } from "./generateurs56/gaussLignes/definition";

/**
 * `56gen170` — « Méthode de Gauss, ligne par ligne » (5e (6h), « Géométrie analytique de l'espace » ; manuel : exploration 9, synthèses 20, 22, 25, exercices 17 à 19).
 * Socle d'écrans partagé (`AppEcransTrigo`, étapes en données : `generateurs56/communSystemes/etapes.ts`) ; `?code=` :
 * mêmes fonctions que l'adaptateur papier. Chantier GÉNÉRATEURS B du 14/12/2026.
 */
const CONFIG: ConfigAppEcrans<ExerciceGL, string> = {
  id: "56gen170",
  titre: "Méthode de Gauss, ligne par ligne",
  eyebrow: "5e (6h) — Entraînement",
  sousTitre: "Géométrie analytique de l'espace",
  definition: DEFINITION_GL,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceGL,
  genererVariante: construireAvecVarianteId,
};

export function App56gen170() {
  return <AppEcransTrigo config={CONFIG} />;
}
