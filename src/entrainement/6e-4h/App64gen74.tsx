// Copie 6e (4h) de `6e-6h/App6gen105.tsx` (64gen74 ← 6gen105, « Analyse combinatoire », chantier GÉNÉRATEURS A du chapitre 6, 14/12/2026) — copiée pour que les deux années puissent diverger.
import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceAMU, PhaseAMU } from "./generateurs64/auMoinsUnComplement64/core/auMoinsUnComplement";
import { CATALOGUE_VARIANTES, construireAvecVariante, genererExerciceAMU } from "./generateurs64/auMoinsUnComplement64";
import { DEFINITION_AMU } from "./generateurs64/auMoinsUnComplement64/ui/formatAuMoinsUnComplement";

/**
 * `64gen74` (copie 6e (4h) de `6gen105`, toutes familles gardées) — « Au moins un : le complément » (« Analyse
 * combinatoire », point `combinaisons`, processus 3 TRANSFÉRER ; explor. 5, ex. 9 b c, 10 c, 17 b, 18). Stratégie
 * (choix fermé jugé ✗ / ✓, une tentative), les deux nombres (deux champs), le résultat.
 * `?code=` : mêmes fonctions que `generateurs6e/auMoinsUnComplement/exportEvaluation.ts`.
 */
const CONFIG: ConfigAppEcrans<ExerciceAMU, PhaseAMU> = {
  id: "64gen74",
  titre: "Au moins un : le complément",
  eyebrow: "6e (4h) — Entraînement",
  sousTitre: "Analyse combinatoire",
  definition: DEFINITION_AMU,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceAMU,
  genererVariante: construireAvecVariante,
};

export function App64gen74() {
  return <AppEcransTrigo config={CONFIG} />;
}
