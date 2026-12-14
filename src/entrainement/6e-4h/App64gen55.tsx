import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceDA } from "./generateurs64/detectiveAnalytique64";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceDA } from "./generateurs64/detectiveAnalytique64";
import type { PhaseDA } from "./generateurs64/detectiveAnalytique64/definition";
import { DEFINITION_DA_64 } from "./generateurs64/detectiveAnalytique64/definition";

/**
 * `64gen55` — « Détective d'erreurs : géométrie analytique de l'espace » (6e (4h), « Géométrie analytique de l'espace » ;
 * chantier GÉNÉRATEURS B du 14/12/2026). Copie séparée de `56gen175` (5e (6h)) réduite aux erreurs possibles avec la
 * matière du manuel 4h (détail en tête de `generateurs64/detectiveAnalytique64/index.ts`). Socle d'écrans partagé
 * (`AppEcransTrigo`) ; `?code=` : mêmes fonctions que l'adaptateur papier.
 */
const CONFIG: ConfigAppEcrans<ExerciceDA, PhaseDA> = {
  id: "64gen55",
  titre: "Détective d'erreurs : géométrie analytique de l'espace",
  eyebrow: "6e (4h) — Entraînement",
  sousTitre: "Géométrie analytique de l'espace",
  definition: DEFINITION_DA_64,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceDA,
  genererVariante: construireAvecVarianteId,
};

export function App64gen55() {
  return <AppEcransTrigo config={CONFIG} />;
}
