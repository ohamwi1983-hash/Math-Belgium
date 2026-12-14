import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceCF } from "./generateurs56/cofacteurs";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceCF } from "./generateurs56/cofacteurs";
import { DEFINITION_CF } from "./generateurs56/cofacteurs/definition";

/**
 * `56gen167` — « Mineurs, cofacteurs, développement » (5e (6h), « Géométrie analytique de l'espace » ; manuel : synthèse 9 (11.5, 11.6)).
 * Socle d'écrans partagé (`AppEcransTrigo`, étapes en données : `generateurs56/communSystemes/etapes.ts`) ; `?code=` :
 * mêmes fonctions que l'adaptateur papier. Chantier GÉNÉRATEURS B du 14/12/2026.
 */
const CONFIG: ConfigAppEcrans<ExerciceCF, string> = {
  id: "56gen167",
  titre: "Mineurs, cofacteurs, développement",
  eyebrow: "5e (6h) — Entraînement",
  sousTitre: "Géométrie analytique de l'espace",
  definition: DEFINITION_CF,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceCF,
  genererVariante: construireAvecVarianteId,
};

export function App56gen167() {
  return <AppEcransTrigo config={CONFIG} />;
}
