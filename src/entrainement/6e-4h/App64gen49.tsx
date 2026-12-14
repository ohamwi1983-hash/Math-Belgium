import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceDPl } from "./generateurs64/deuxPlans64";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceDPl } from "./generateurs64/deuxPlans64";
import { DEFINITION_DPL_64 } from "./generateurs64/deuxPlans64/definition";

/**
 * `64gen49` — « Deux plans : parallèles, perpendiculaires » (6e (4h), « Géométrie analytique de l'espace » ; chantier
 * GÉNÉRATEURS B du 14/12/2026). Copie séparée de `56gen159` (5e (6h)), familles du manuel 4h (détail en tête de
 * `generateurs64/deuxPlans64/index.ts`). Socle d'écrans partagé (`AppEcransTrigo`) ; `?code=` : mêmes fonctions que
 * l'adaptateur papier.
 */
const CONFIG: ConfigAppEcrans<ExerciceDPl, string> = {
  id: "64gen49",
  titre: "Deux plans : parallèles, perpendiculaires",
  eyebrow: "6e (4h) — Entraînement",
  sousTitre: "Géométrie analytique de l'espace",
  definition: DEFINITION_DPL_64,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceDPl,
  genererVariante: construireAvecVarianteId,
};

export function App64gen49() {
  return <AppEcransTrigo config={CONFIG} />;
}
