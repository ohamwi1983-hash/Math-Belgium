import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceND } from "./generateurs64/normeDistance64";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceND } from "./generateurs64/normeDistance64";
import { DEFINITION_ND } from "./generateurs64/normeDistance64/definition";

/**
 * `64gen36` — « Norme et distance dans l'espace » (6e (4h), « Calcul vectoriel dans l'espace » ; chantier GÉNÉRATEURS B du 14/12/2026). Copie séparée de
 * `56gen138` (5e (6h)) réduite aux familles du manuel 4h (détail en tête de `generateurs64/normeDistance64/index.ts`). Socle d'écrans
 * partagé (`AppEcransTrigo`) ; `?code=` : mêmes fonctions que l'adaptateur papier.
 */
const CONFIG: ConfigAppEcrans<ExerciceND, string> = {
  id: "64gen36",
  titre: "Norme et distance dans l'espace",
  eyebrow: "6e (4h) — Entraînement",
  sousTitre: "Calcul vectoriel dans l'espace",
  definition: DEFINITION_ND,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceND,
  genererVariante: construireAvecVarianteId,
};

export function App64gen36() {
  return <AppEcransTrigo config={CONFIG} />;
}
