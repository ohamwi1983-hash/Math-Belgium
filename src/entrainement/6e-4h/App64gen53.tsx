import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceIS } from "./generateurs64/interpretation64";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceIS } from "./generateurs64/interpretation64";
import { DEFINITION_IS_64 } from "./generateurs64/interpretation64/definition";

/**
 * `64gen53` — « Interprétation géométrique d'un système » (6e (4h), « Géométrie analytique de l'espace » ; chantier
 * GÉNÉRATEURS B du 14/12/2026). Copie séparée de `56gen173` (5e (6h)), familles du manuel 4h (détail en tête de
 * `generateurs64/interpretation64/index.ts`). Socle d'écrans partagé (`AppEcransTrigo`) ; `?code=` : mêmes fonctions que
 * l'adaptateur papier.
 */
const CONFIG: ConfigAppEcrans<ExerciceIS, string> = {
  id: "64gen53",
  titre: "Interprétation géométrique d'un système",
  eyebrow: "6e (4h) — Entraînement",
  sousTitre: "Géométrie analytique de l'espace",
  definition: DEFINITION_IS_64,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceIS,
  genererVariante: construireAvecVarianteId,
};

export function App64gen53() {
  return <AppEcransTrigo config={CONFIG} />;
}
