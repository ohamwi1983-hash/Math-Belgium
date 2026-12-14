import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceTP } from "./generateurs56/tracesPlan";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceTP } from "./generateurs56/tracesPlan";
import { DEFINITION_TP } from "./generateurs56/tracesPlan/definition";

/**
 * `56gen158` — « Traces d'un plan » (5e (6h), « Géométrie analytique de l'espace », traces ; manuel : synthèse 15, exploration 6, ex. 3).
 * Socle d'écrans partagé (`AppEcransTrigo`, étapes décrites en données : `generateurs56/communAnalytique/etapes.ts`) ;
 * `?code=` : mêmes fonctions que l'adaptateur papier. Chantier GÉNÉRATEURS A du 14/12/2026.
 */
const CONFIG: ConfigAppEcrans<ExerciceTP, string> = {
  id: "56gen158",
  titre: "Traces d'un plan",
  eyebrow: "5e (6h) — Entraînement",
  sousTitre: "Géométrie analytique de l'espace",
  definition: DEFINITION_TP,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceTP,
  genererVariante: construireAvecVarianteId,
};

export function App56gen158() {
  return <AppEcransTrigo config={CONFIG} />;
}
