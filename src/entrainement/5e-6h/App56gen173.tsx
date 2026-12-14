import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceIS } from "./generateurs56/interpretationSystemes";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceIS } from "./generateurs56/interpretationSystemes";
import { DEFINITION_IS } from "./generateurs56/interpretationSystemes/definition";

/**
 * `56gen173` — « Interprétation géométrique d'un système » (5e (6h), « Géométrie analytique de l'espace » ; manuel : synthèses 24 et 25, exercice 19).
 * Socle d'écrans partagé (`AppEcransTrigo`, étapes en données : `generateurs56/communSystemes/etapes.ts`) ; `?code=` :
 * mêmes fonctions que l'adaptateur papier. Chantier GÉNÉRATEURS B du 14/12/2026.
 */
const CONFIG: ConfigAppEcrans<ExerciceIS, string> = {
  id: "56gen173",
  titre: "Interprétation géométrique d'un système",
  eyebrow: "5e (6h) — Entraînement",
  sousTitre: "Géométrie analytique de l'espace",
  definition: DEFINITION_IS,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceIS,
  genererVariante: construireAvecVarianteId,
};

export function App56gen173() {
  return <AppEcransTrigo config={CONFIG} />;
}
