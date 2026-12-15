// Copie 6e (4h) de `6e-6h/App6gen115.tsx` (64gen89 ← 6gen115, « Variables aléatoires et lois de probabilités », chantier GÉNÉRATEURS A du chapitre 7, 15/12/2026) — copiée pour que les deux années puissent diverger.
import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { Exercice115, Phase115 } from "./generateurs64/loiUniformeContinue64/core/loiUniformeContinue";
import { CATALOGUE_115, construireAvecVariante115, genererExercice115 } from "./generateurs64/loiUniformeContinue64";
import { DEFINITION_115 } from "./generateurs64/loiUniformeContinue64/ui/definitionLoiUniformeContinue";

/**
 * `6gen115` — « Loi uniforme continue » (6e ch. 8, § 5, processus 2 APPLIQUER) : densité, probabilité
 * (y compris un intervalle qui déborde), E, V, σ (variante « inverse » retirée en 6e (4h) : aucun exercice du manuel). Socle
 * d'écrans partagé (`AppEcransTrigo`) ; `?code=` : mêmes fonctions que l'adaptateur.
 */
const CONFIG: ConfigAppEcrans<Exercice115, Phase115> = {
  id: "64gen89",
  titre: "Loi uniforme continue",
  eyebrow: "6e (4h) — Entraînement",
  sousTitre: "Variables aléatoires et lois de probabilités",
  definition: DEFINITION_115,
  catalogue: CATALOGUE_115,
  genererLibre: genererExercice115,
  genererVariante: construireAvecVariante115,
};

export function App64gen89() {
  return <AppEcransTrigo config={CONFIG} />;
}
