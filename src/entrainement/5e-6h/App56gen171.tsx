import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceCR } from "./generateurs56/regleCramer";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceCR } from "./generateurs56/regleCramer";
import { DEFINITION_CR } from "./generateurs56/regleCramer/definition";

/**
 * `56gen171` — « Règle de Cramer » (5e (6h), « Géométrie analytique de l'espace » ; manuel : synthèse 23, exercice 17 série 1).
 * Socle d'écrans partagé (`AppEcransTrigo`, étapes en données : `generateurs56/communSystemes/etapes.ts`) ; `?code=` :
 * mêmes fonctions que l'adaptateur papier. Chantier GÉNÉRATEURS B du 14/12/2026.
 */
const CONFIG: ConfigAppEcrans<ExerciceCR, string> = {
  id: "56gen171",
  titre: "Règle de Cramer",
  eyebrow: "5e (6h) — Entraînement",
  sousTitre: "Géométrie analytique de l'espace",
  definition: DEFINITION_CR,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceCR,
  genererVariante: construireAvecVarianteId,
};

export function App56gen171() {
  return <AppEcransTrigo config={CONFIG} />;
}
