import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceCO } from "./generateurs64/colinearite64";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceCO } from "./generateurs64/colinearite64";
import { DEFINITION_CO } from "./generateurs64/colinearite64/definition";

/**
 * `64gen38` — « Vecteurs colinéaires, points alignés » (6e (4h), « Calcul vectoriel dans l'espace » ; chantier GÉNÉRATEURS B du 14/12/2026). Copie séparée de
 * `56gen136` (5e (6h)) réduite aux familles du manuel 4h (détail en tête de `generateurs64/colinearite64/index.ts`). Socle d'écrans
 * partagé (`AppEcransTrigo`) ; `?code=` : mêmes fonctions que l'adaptateur papier.
 */
const CONFIG: ConfigAppEcrans<ExerciceCO, string> = {
  id: "64gen38",
  titre: "Vecteurs colinéaires, points alignés",
  eyebrow: "6e (4h) — Entraînement",
  sousTitre: "Calcul vectoriel dans l'espace",
  definition: DEFINITION_CO,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceCO,
  genererVariante: construireAvecVarianteId,
};

export function App64gen38() {
  return <AppEcransTrigo config={CONFIG} />;
}
