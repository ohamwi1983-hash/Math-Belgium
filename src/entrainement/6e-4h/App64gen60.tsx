// Copie 6e (4h) de `6e-6h/App64gen60.tsx` (64gen60 ← 6gen160, « Probabilité », chantier GÉNÉRATEURS A du chapitre 5, 14/12/2026) — copiée pour que les deux années puissent diverger.
import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { Exercice160 } from "./generateurs64/independantsIncompatibles64/core/independantsIncompatibles";
import { CATALOGUE_VARIANTES, construireAvecVariante, genererExercice160 } from "./generateurs64/independantsIncompatibles64";
import { DEFINITION_160 } from "./generateurs64/independantsIncompatibles64/ui/definition160";
import type { Phase160 } from "./generateurs64/independantsIncompatibles64/ui/format160";

/**
 * `6gen160` — « Indépendants ou incompatibles ? » (6e ch. 6, § 3, processus 2 APPLIQUER). Écrans :
 * P(A) et P(B), P(A ∩ B), P(A) × P(B) (champs, trois tentatives), puis le verdict à trois issues
 * (choix fermé, une tentative). Socle d'écrans partagé (`AppEcransTrigo`, `?code=` = mêmes fonctions
 * que l'adaptateur papier).
 */
const CONFIG: ConfigAppEcrans<Exercice160, Phase160> = {
  id: "64gen60",
  titre: "Indépendants ou incompatibles ?",
  eyebrow: "6e (4h) — Entraînement",
  sousTitre: "Probabilité",
  definition: DEFINITION_160,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExercice160,
  genererVariante: (id) => construireAvecVariante(id),
  largeurFigure: 330,
};

export function App64gen60() {
  return <AppEcransTrigo config={CONFIG} />;
}
