import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExercicePD } from "./generateurs56/proprietesDeterminants";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExercicePD } from "./generateurs56/proprietesDeterminants";
import { DEFINITION_PD } from "./generateurs56/proprietesDeterminants/definition";

/**
 * `56gen168` — « Propriétés des déterminants » (5e (6h), « Géométrie analytique de l'espace » ; manuel : synthèse 10, exercice 9 a–b).
 * Socle d'écrans partagé (`AppEcransTrigo`, étapes en données : `generateurs56/communSystemes/etapes.ts`) ; `?code=` :
 * mêmes fonctions que l'adaptateur papier. Chantier GÉNÉRATEURS B du 14/12/2026.
 */
const CONFIG: ConfigAppEcrans<ExercicePD, string> = {
  id: "56gen168",
  titre: "Propriétés des déterminants",
  eyebrow: "5e (6h) — Entraînement",
  sousTitre: "Géométrie analytique de l'espace",
  definition: DEFINITION_PD,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExercicePD,
  genererVariante: construireAvecVarianteId,
};

export function App56gen168() {
  return <AppEcransTrigo config={CONFIG} />;
}
