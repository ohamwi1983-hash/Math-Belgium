// Copie 6e (4h) de `6e-6h/App6gen154.tsx` (64gen1 ← 6gen154, chantier GÉNÉRATEURS A du 14/12/2026) — copiée pour que les deux années puissent diverger.
import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceGrapheReciproque } from "./generateurs64/grapheReciproque/core/grapheReciproque.types";
import { CATALOGUE_VARIANTES, construireAvecVariante, genererExerciceGrapheReciproque } from "./generateurs64/grapheReciproque";
import { DEFINITION_GRAPHE_RECIPROQUE } from "./generateurs64/grapheReciproque/ui/definitionGrapheReciproque";

/**
 * `64gen1` (copie 6e (4h) de `6gen154`) — « Graphe de la réciproque » (ex. 1 a du manuel 4h, processus 2 APPLIQUER).
 * Écrans : point A′, domaine et image de f⁻¹, graphe de f⁻¹ parmi quatre (choix fermé, une tentative). L'écran des
 * pentes des tangentes en A et en A′ (dérivée de la réciproque) est RETIRÉ : le manuel 4h ne la fait pas. Figure :
 * quadrillage d'une unité, même échelle en x et en y.
 * `?code=` : mêmes fonctions que l'adaptateur papier.
 */
const CONFIG: ConfigAppEcrans<ExerciceGrapheReciproque, string> = {
  id: "64gen1",
  titre: "Graphe de la réciproque",
  definition: DEFINITION_GRAPHE_RECIPROQUE,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceGrapheReciproque,
  genererVariante: construireAvecVariante,
  largeurFigure: 380,
  eyebrow: "6e (4h) — Entraînement",
  sousTitre: "Fonctions exponentielles et logarithmes",
};

export function App64gen1() {
  return <AppEcransTrigo config={CONFIG} />;
}
