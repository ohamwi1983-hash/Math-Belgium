import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceCP } from "./generateurs64/coplanarite64";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceCP } from "./generateurs64/coplanarite64";
import { DEFINITION_CP } from "./generateurs64/coplanarite64/definition";

/**
 * `64gen39` — « Points coplanaires, vecteurs coplanaires » (6e (4h), « Calcul vectoriel dans l'espace » ; chantier GÉNÉRATEURS B du 14/12/2026). Copie séparée de
 * `56gen137` (5e (6h)) réduite aux familles du manuel 4h (détail en tête de `generateurs64/coplanarite64/index.ts`). Socle d'écrans
 * partagé (`AppEcransTrigo`) ; `?code=` : mêmes fonctions que l'adaptateur papier.
 */
const CONFIG: ConfigAppEcrans<ExerciceCP, string> = {
  id: "64gen39",
  titre: "Points coplanaires, vecteurs coplanaires",
  eyebrow: "6e (4h) — Entraînement",
  sousTitre: "Calcul vectoriel dans l'espace",
  definition: DEFINITION_CP,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceCP,
  genererVariante: construireAvecVarianteId,
};

export function App64gen39() {
  return <AppEcransTrigo config={CONFIG} />;
}
