// Copie 5e (6h) de `5e-4h/App5gen69.tsx` (56gen93 ← 5gen69, chantier D2 « Dérivées et applications » du 07/12/2026) — copiée pour que les deux années puissent diverger.
import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceFonctionConditions } from "./generateurs56/fonctionConditions/core/fonctionConditions";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceFonctionConditions } from "./generateurs56/fonctionConditions";
import { DEFINITION_FONCTION_CONDITIONS } from "./generateurs56/fonctionConditions/ui/definitionFonctionConditions";
import type { PhaseFonctionConditions } from "./generateurs56/fonctionConditions/ui/formatFonctionConditions";

/**
 * `5gen69` — « Déterminer une fonction par des conditions » (5e ch. 5, § 5, processus 3
 * TRANSFÉRER) : f(x) = ax³ + bx² + cx + d — conditions directes, système, résolution, dérivée,
 * nature du point (signe de f′ ou de f″). Socle `AppEcransTrigo` ; `?code=` : mêmes fonctions que
 * `generateurs5e/fonctionConditions/exportEvaluation.ts`.
 */
const CONFIG: ConfigAppEcrans<ExerciceFonctionConditions, PhaseFonctionConditions> = {
  id: "56gen93",
  eyebrow: "5e (6h) — Entraînement",
  titre: "Déterminer une fonction par des conditions",
  definition: DEFINITION_FONCTION_CONDITIONS,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceFonctionConditions,
  genererVariante: construireAvecVarianteId,
  sousTitre: "Dérivées et applications",
};

export function App56gen93() {
  return <AppEcransTrigo config={CONFIG} />;
}
