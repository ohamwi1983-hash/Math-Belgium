import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceTrigoLim } from "./generateurs56/limitesTrigo";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceTrigoLim } from "./generateurs56/limitesTrigo";
import { DEFINITION_TRIGO_LIM } from "./generateurs56/limitesTrigo/definition";
import type { PhaseTrigoLim } from "./generateurs56/limitesTrigo/format";

/**
 * `56gen73` — « sin x ⁄ x et limites trigonométriques » (5e (6h), « Limites et asymptotes », point 11, processus 2
 * APPLIQUER ; manuel : synthèse 23, exercice 21). Socle d'écrans partagé (`AppEcransTrigo`) ; `?code=` : mêmes
 * fonctions que l'adaptateur papier.
 */
const CONFIG: ConfigAppEcrans<ExerciceTrigoLim, PhaseTrigoLim> = {
  id: "56gen73",
  titre: "sin x ⁄ x et limites trigonométriques",
  eyebrow: "5e (6h) — Entraînement",
  sousTitre: "Limites et asymptotes",
  definition: DEFINITION_TRIGO_LIM,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceTrigoLim,
  genererVariante: construireAvecVarianteId,
};

export function App56gen73() {
  return <AppEcransTrigo config={CONFIG} />;
}
