import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExercicePL } from "./generateurs56/planDeterminant";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExercicePL } from "./generateurs56/planDeterminant";
import { DEFINITION_PL } from "./generateurs56/planDeterminant/definition";

/**
 * `56gen169` — « Équation d'un plan par un déterminant » (5e (6h), « Géométrie analytique de l'espace » ; manuel : synthèses 11 et 12, exercice 10 série 2).
 * Socle d'écrans partagé (`AppEcransTrigo`, étapes en données : `generateurs56/communSystemes/etapes.ts`) ; `?code=` :
 * mêmes fonctions que l'adaptateur papier. Chantier GÉNÉRATEURS B du 14/12/2026.
 */
const CONFIG: ConfigAppEcrans<ExercicePL, string> = {
  id: "56gen169",
  titre: "Équation d'un plan par un déterminant",
  eyebrow: "5e (6h) — Entraînement",
  sousTitre: "Géométrie analytique de l'espace",
  definition: DEFINITION_PL,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExercicePL,
  genererVariante: construireAvecVarianteId,
};

export function App56gen169() {
  return <AppEcransTrigo config={CONFIG} />;
}
