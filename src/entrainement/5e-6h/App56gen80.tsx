import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceDC } from "./generateurs56/deltaContinuite";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceDC } from "./generateurs56/deltaContinuite";
import { DEFINITION_DC } from "./generateurs56/deltaContinuite/definition";
import type { PhaseDC } from "./generateurs56/deltaContinuite/format";

/**
 * `56gen80` — « Trouver δ pour ε » (5e (6h), « Continuité », point 2, processus 2 APPLIQUER ; copie adaptée de 56gen68).
 * Quatre écrans : le critère (choix), la constante de l'écart, δ pour une marge numérique, δ en fonction de ε. TOUT δ
 * qui convient est juste. Socle d'écrans partagé (`AppEcransTrigo`).
 */
const CONFIG: ConfigAppEcrans<ExerciceDC, PhaseDC> = {
  id: "56gen80",
  titre: "Trouver δ pour ε",
  eyebrow: "5e (6h) — Entraînement",
  sousTitre: "Continuité",
  definition: DEFINITION_DC,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceDC,
  genererVariante: construireAvecVarianteId,
};

export function App56gen80() {
  return <AppEcransTrigo config={CONFIG} />;
}
