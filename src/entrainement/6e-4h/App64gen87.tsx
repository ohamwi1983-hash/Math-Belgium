// Copie 6e (4h) de `6e-6h/App6gen113.tsx` (64gen87 ← 6gen113, « Variables aléatoires et lois de probabilités », chantier GÉNÉRATEURS A du chapitre 7, 15/12/2026) — copiée pour que les deux années puissent diverger.
import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { Exercice113, Phase113 } from "./generateurs64/densiteProbabilite64/core/densiteProbabilite";
import { CATALOGUE_113, construireAvecVariante113, genererExercice113 } from "./generateurs64/densiteProbabilite64";
import { DEFINITION_113 } from "./generateurs64/densiteProbabilite64/ui/definitionDensiteProbabilite";

/**
 * `6gen113` — « Densité de probabilité » (6e ch. 8, § 3, processus 2 APPLIQUER) : trouver k pour que
 * l'aire totale vaille 1, puis des probabilités comme aires (densité tracée) ou par une primitive et
 * l'espérance (densité donnée par une formule). Socle d'écrans partagé (`AppEcransTrigo`) ;
 * `?code=` : mêmes fonctions que l'adaptateur.
 */
const CONFIG: ConfigAppEcrans<Exercice113, Phase113> = {
  id: "64gen87",
  titre: "Densité de probabilité",
  eyebrow: "6e (4h) — Entraînement",
  sousTitre: "Variables aléatoires et lois de probabilités",
  definition: DEFINITION_113,
  catalogue: CATALOGUE_113,
  genererLibre: genererExercice113,
  genererVariante: construireAvecVariante113,
  largeurFigure: 360,
  figureToujoursVisible: true,
};

export function App64gen87() {
  return <AppEcransTrigo config={CONFIG} />;
}
