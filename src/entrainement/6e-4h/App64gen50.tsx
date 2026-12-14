import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceDPI } from "./generateurs64/droitePlan64";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceDPI } from "./generateurs64/droitePlan64";
import { DEFINITION_DPI_64 } from "./generateurs64/droitePlan64/definition";

/**
 * `64gen50` — « Droite et plan : point de percée, parallélisme » (6e (4h), « Géométrie analytique de l'espace » ; chantier
 * GÉNÉRATEURS B du 14/12/2026). Copie séparée de `56gen160` (5e (6h)), familles du manuel 4h (détail en tête de
 * `generateurs64/droitePlan64/index.ts`). Socle d'écrans partagé (`AppEcransTrigo`) ; `?code=` : mêmes fonctions que
 * l'adaptateur papier.
 */
const CONFIG: ConfigAppEcrans<ExerciceDPI, string> = {
  id: "64gen50",
  titre: "Droite et plan : point de percée, parallélisme",
  eyebrow: "6e (4h) — Entraînement",
  sousTitre: "Géométrie analytique de l'espace",
  definition: DEFINITION_DPI_64,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceDPI,
  genererVariante: construireAvecVarianteId,
};

export function App64gen50() {
  return <AppEcransTrigo config={CONFIG} />;
}
