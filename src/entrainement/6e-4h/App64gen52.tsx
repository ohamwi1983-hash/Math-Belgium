import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceGL } from "./generateurs64/gauss64";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceGL } from "./generateurs64/gauss64";
import { DEFINITION_GL_64 } from "./generateurs64/gauss64/definition";

/**
 * `64gen52` — « Méthode de Gauss, ligne par ligne » (6e (4h), « Géométrie analytique de l'espace » ; chantier
 * GÉNÉRATEURS B du 14/12/2026). Copie séparée de `56gen170` (5e (6h)), familles du manuel 4h (détail en tête de
 * `generateurs64/gauss64/index.ts`). Socle d'écrans partagé (`AppEcransTrigo`) ; `?code=` : mêmes fonctions que
 * l'adaptateur papier.
 */
const CONFIG: ConfigAppEcrans<ExerciceGL, string> = {
  id: "64gen52",
  titre: "Méthode de Gauss, ligne par ligne",
  eyebrow: "6e (4h) — Entraînement",
  sousTitre: "Géométrie analytique de l'espace",
  definition: DEFINITION_GL_64,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceGL,
  genererVariante: construireAvecVarianteId,
};

export function App64gen52() {
  return <AppEcransTrigo config={CONFIG} />;
}
