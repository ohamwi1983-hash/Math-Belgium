import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceDP } from "./generateurs56/droitePerpendiculairePlan";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceDP } from "./generateurs56/droitePerpendiculairePlan";
import { DEFINITION_DP } from "./generateurs56/droitePerpendiculairePlan/definition";
import type { PhaseDP } from "./generateurs56/droitePerpendiculairePlan/format";

/**
 * `56gen127` — « Droite perpendiculaire à un plan ? » (5e (6h), « Orthogonalité dans l'espace » ; manuel : synthèse 2,
 * exercice 6). Socle d'écrans partagé (`AppEcransTrigo`) ; justification désignée en touchant les sommets de la figure.
 */
const CONFIG: ConfigAppEcrans<ExerciceDP, PhaseDP> = {
  id: "56gen127",
  titre: "Droite perpendiculaire à un plan ?",
  eyebrow: "5e (6h) — Entraînement",
  sousTitre: "Orthogonalité dans l'espace",
  definition: DEFINITION_DP,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceDP,
  genererVariante: construireAvecVarianteId,
  largeurFigure: 400,
};

export function App56gen127() {
  return <AppEcransTrigo config={CONFIG} />;
}
