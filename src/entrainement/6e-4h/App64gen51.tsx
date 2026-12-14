import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceDD } from "./generateurs64/deuxDroites64";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceDD } from "./generateurs64/deuxDroites64";
import { DEFINITION_DD_64 } from "./generateurs64/deuxDroites64/definition";

/**
 * `64gen51` — « Deux droites de l'espace » (6e (4h), « Géométrie analytique de l'espace » ; chantier
 * GÉNÉRATEURS B du 14/12/2026). Copie séparée de `56gen161` (5e (6h)), familles du manuel 4h (détail en tête de
 * `generateurs64/deuxDroites64/index.ts`). Socle d'écrans partagé (`AppEcransTrigo`) ; `?code=` : mêmes fonctions que
 * l'adaptateur papier.
 */
const CONFIG: ConfigAppEcrans<ExerciceDD, string> = {
  id: "64gen51",
  titre: "Deux droites de l'espace",
  eyebrow: "6e (4h) — Entraînement",
  sousTitre: "Géométrie analytique de l'espace",
  definition: DEFINITION_DD_64,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceDD,
  genererVariante: construireAvecVarianteId,
};

export function App64gen51() {
  return <AppEcransTrigo config={CONFIG} />;
}
