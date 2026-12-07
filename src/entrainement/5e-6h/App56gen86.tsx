// Copie 5e (6h) de `5e-4h/App5gen75.tsx` (56gen86 ← 5gen75, chantier D1 « Dérivées et applications » du 07/12/2026) — copiée pour que les deux années puissent diverger.
import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceDerivabilite } from "./generateurs56/derivabilite/core/derivabilite";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceDerivabilite } from "./generateurs56/derivabilite";
import { DEFINITION_DERIVABILITE } from "./generateurs56/derivabilite/ui/definitionDerivabilite";
import type { PhaseDerivabilite } from "./generateurs56/derivabilite/ui/formatDerivabilite";

/**
 * `5gen75` — « Dérivable ou non en a ? » (5e ch. 5, § 3 et § 4, processus 2 APPLIQUER ; version
 * modeste : morceaux polynomiaux, |x − a|, √(x − a)). Continuité, nombres dérivés à gauche et à
 * droite, verdict, tangente si dérivable. Cinq puces fixes (le nombre d'écrans ne trahit pas le
 * verdict avant qu'il soit donné). Socle `AppEcransTrigo` ; `?code=` : mêmes fonctions que
 * `generateurs5e/derivabilite/exportEvaluation.ts`.
 */
const CONFIG: ConfigAppEcrans<ExerciceDerivabilite, PhaseDerivabilite> = {
  id: "56gen86",
  titre: "Dérivable ou non en a ?",
  definition: DEFINITION_DERIVABILITE,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceDerivabilite,
  genererVariante: construireAvecVarianteId,
  nombrePuces: 5,
  sousTitre: "Dérivées et applications",
  eyebrow: "5e (6h) — Entraînement",
};

export function App56gen86() {
  return <AppEcransTrigo config={CONFIG} />;
}
