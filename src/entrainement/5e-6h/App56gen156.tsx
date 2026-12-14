import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceVN } from "./generateurs56/planVecteurNormal";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceVN } from "./generateurs56/planVecteurNormal";
import { DEFINITION_VN } from "./generateurs56/planVecteurNormal/definition";

/**
 * `56gen156` — « Plan et vecteur normal » (5e (6h), « Géométrie analytique de l'espace », vecteur normal ; manuel : synthèses 13 et 14, exploration 5, ex. 10 série 2, 11).
 * Socle d'écrans partagé (`AppEcransTrigo`, étapes décrites en données : `generateurs56/communAnalytique/etapes.ts`) ;
 * `?code=` : mêmes fonctions que l'adaptateur papier. Chantier GÉNÉRATEURS A du 14/12/2026.
 */
const CONFIG: ConfigAppEcrans<ExerciceVN, string> = {
  id: "56gen156",
  titre: "Plan et vecteur normal",
  eyebrow: "5e (6h) — Entraînement",
  sousTitre: "Géométrie analytique de l'espace",
  definition: DEFINITION_VN,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceVN,
  genererVariante: construireAvecVarianteId,
};

export function App56gen156() {
  return <AppEcransTrigo config={CONFIG} />;
}
