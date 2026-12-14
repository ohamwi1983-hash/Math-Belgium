import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceDV } from "./generateurs64/detectiveVecteurs64";
import { CATALOGUE_VARIANTES, construireAvecVariante, genererExerciceDV } from "./generateurs64/detectiveVecteurs64";
import { DEFINITION_DV } from "./generateurs64/detectiveVecteurs64/definition";
import type { PhaseDetective } from "../5e-6h/generateurs56/communDetective56";

/**
 * `64gen41` — « Détective d'erreurs : calcul vectoriel dans l'espace » (6e (4h), « Calcul vectoriel dans l'espace » ; chantier GÉNÉRATEURS B du 14/12/2026). Copie séparée de
 * `56gen180` (5e (6h)) réduite aux familles du manuel 4h (détail en tête de `generateurs64/detectiveVecteurs64/index.ts`). Socle d'écrans
 * partagé (`AppEcransTrigo`) ; `?code=` : mêmes fonctions que l'adaptateur papier.
 */
const CONFIG: ConfigAppEcrans<ExerciceDV, PhaseDetective> = {
  id: "64gen41",
  titre: "Détective d'erreurs : calcul vectoriel dans l'espace",
  eyebrow: "6e (4h) — Entraînement",
  sousTitre: "Calcul vectoriel dans l'espace",
  definition: DEFINITION_DV,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceDV,
  genererVariante: construireAvecVariante,
};

export function App64gen41() {
  return <AppEcransTrigo config={CONFIG} />;
}
