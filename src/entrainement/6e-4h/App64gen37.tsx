import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceAV } from "./generateurs64/avionsTour64";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceAV } from "./generateurs64/avionsTour64";
import { DEFINITION_AV } from "./generateurs64/avionsTour64/definition";

/**
 * `64gen37` — « Avions et tour de contrôle : vecteurs-positions » (6e (4h), « Calcul vectoriel dans l'espace » ; chantier GÉNÉRATEURS B du 14/12/2026). Copie séparée de
 * `56gen142` (5e (6h)) réduite aux familles du manuel 4h (détail en tête de `generateurs64/avionsTour64/index.ts`). Socle d'écrans
 * partagé (`AppEcransTrigo`) ; `?code=` : mêmes fonctions que l'adaptateur papier.
 */
const CONFIG: ConfigAppEcrans<ExerciceAV, string> = {
  id: "64gen37",
  titre: "Avions et tour de contrôle : vecteurs-positions",
  eyebrow: "6e (4h) — Entraînement",
  sousTitre: "Calcul vectoriel dans l'espace",
  definition: DEFINITION_AV,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceAV,
  genererVariante: construireAvecVarianteId,
};

export function App64gen37() {
  return <AppEcransTrigo config={CONFIG} />;
}
