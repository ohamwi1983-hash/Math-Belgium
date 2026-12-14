import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceDA } from "./generateurs56/detectiveAnalytique";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceDA } from "./generateurs56/detectiveAnalytique";
import type { PhaseDA } from "./generateurs56/detectiveAnalytique/definition";
import { DEFINITION_DA } from "./generateurs56/detectiveAnalytique/definition";

/**
 * `56gen175` — « Détective d'erreurs : géométrie analytique de l'espace » (5e (6h), fin du chapitre, processus 3
 * TRANSFÉRER). Copie numérotée d'un élève fictif, une ligne fausse : la ligne (choix fermé), l'erreur (4 descriptions,
 * choix fermé), la correction (nombre, triplet ou équation : 3 tentatives ; conclusion : choix fermé). Mécanique des
 * détectives 5e (6h) (56gen117) ; `?code=` : mêmes fonctions que `generateurs56/detectiveAnalytique/exportEvaluation.ts`.
 * Chantier GÉNÉRATEURS B du 14/12/2026.
 */
const CONFIG: ConfigAppEcrans<ExerciceDA, PhaseDA> = {
  id: "56gen175",
  titre: "Détective d'erreurs : géométrie analytique de l'espace",
  definition: DEFINITION_DA,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceDA,
  genererVariante: construireAvecVarianteId,
  sousTitre: "Géométrie analytique de l'espace",
  eyebrow: "5e (6h) — Entraînement",
};

export function App56gen175() {
  return <AppEcransTrigo config={CONFIG} />;
}
