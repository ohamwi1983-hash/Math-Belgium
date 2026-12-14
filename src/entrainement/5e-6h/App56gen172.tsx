import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceSU } from "./generateurs56/solutionUnique";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceSU } from "./generateurs56/solutionUnique";
import { DEFINITION_SU } from "./generateurs56/solutionUnique/definition";

/**
 * `56gen172` — « Solution unique ou non ? » (5e (6h), « Géométrie analytique de l'espace » ; manuel : exercices 5 et 6, synthèses 20, 23, 25).
 * Socle d'écrans partagé (`AppEcransTrigo`, étapes en données : `generateurs56/communSystemes/etapes.ts`) ; `?code=` :
 * mêmes fonctions que l'adaptateur papier. Chantier GÉNÉRATEURS B du 14/12/2026.
 */
const CONFIG: ConfigAppEcrans<ExerciceSU, string> = {
  id: "56gen172",
  titre: "Solution unique ou non ?",
  eyebrow: "5e (6h) — Entraînement",
  sousTitre: "Géométrie analytique de l'espace",
  definition: DEFINITION_SU,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceSU,
  genererVariante: construireAvecVarianteId,
};

export function App56gen172() {
  return <AppEcransTrigo config={CONFIG} />;
}
