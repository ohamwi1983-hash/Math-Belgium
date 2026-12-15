// Copie 6e (4h) de `6e-6h/App6gen110.tsx` (64gen84 ← 6gen110, « Variables aléatoires et lois de probabilités », chantier GÉNÉRATEURS A du chapitre 7, 15/12/2026) — copiée pour que les deux années puissent diverger.
import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { Exercice110, Phase110 } from "./generateurs64/varianceLoiDiscrete64/core/varianceLoiDiscrete";
import { CATALOGUE_110, construireAvecVariante110, genererExercice110 } from "./generateurs64/varianceLoiDiscrete64";
import { DEFINITION_110 } from "./generateurs64/varianceLoiDiscrete64/ui/definitionVarianceLoiDiscrete";

/**
 * `6gen110` — « Variance et écart-type d'une loi discrète » (6e ch. 8, § 1, processus 2 APPLIQUER) :
 * E(X), E(X²), V(X) par V(X) = E(X²) − [E(X)]², σ(X) ; (variante « risque » retirée en 6e (4h) : aucun exercice du manuel) ;
 * Socle d'écrans partagé (`AppEcransTrigo`) ; `?code=` : mêmes fonctions que l'adaptateur.
 */
const CONFIG: ConfigAppEcrans<Exercice110, Phase110> = {
  id: "64gen84",
  titre: "Variance et écart-type d'une loi discrète",
  eyebrow: "6e (4h) — Entraînement",
  sousTitre: "Variables aléatoires et lois de probabilités",
  definition: DEFINITION_110,
  catalogue: CATALOGUE_110,
  genererLibre: genererExercice110,
  genererVariante: construireAvecVariante110,
};

export function App64gen84() {
  return <AppEcransTrigo config={CONFIG} />;
}
