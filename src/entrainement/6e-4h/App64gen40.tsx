import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceOP } from "./generateurs64/vecteursOrthogonaux64";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceOP } from "./generateurs64/vecteursOrthogonaux64";
import { DEFINITION_OP } from "./generateurs64/vecteursOrthogonaux64/definition";
import type { PhaseOP } from "./generateurs64/vecteursOrthogonaux64/format";

/**
 * `64gen40` — « Vecteurs orthogonaux et paramètres » (6e (4h), « Calcul vectoriel dans l'espace » ; chantier GÉNÉRATEURS B du 14/12/2026). Copie séparée de
 * `56gen148` (5e (6h)) réduite aux familles du manuel 4h (détail en tête de `generateurs64/vecteursOrthogonaux64/index.ts`). Socle d'écrans
 * partagé (`AppEcransTrigo`) ; `?code=` : mêmes fonctions que l'adaptateur papier.
 */
const CONFIG: ConfigAppEcrans<ExerciceOP, PhaseOP> = {
  id: "64gen40",
  titre: "Vecteurs orthogonaux et paramètres",
  eyebrow: "6e (4h) — Entraînement",
  sousTitre: "Calcul vectoriel dans l'espace",
  definition: DEFINITION_OP,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceOP,
  genererVariante: construireAvecVarianteId,
};

export function App64gen40() {
  return <AppEcransTrigo config={CONFIG} />;
}
