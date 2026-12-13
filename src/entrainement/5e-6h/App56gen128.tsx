import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExercicePP } from "./generateurs56/plansPerpendiculaires";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExercicePP } from "./generateurs56/plansPerpendiculaires";
import { DEFINITION_PP } from "./generateurs56/plansPerpendiculaires/definition";
import type { PhasePP } from "./generateurs56/plansPerpendiculaires/format";

/**
 * `56gen128` — « Plans perpendiculaires » (5e (6h), « Orthogonalité dans l'espace » ; manuel : exploration 3, exercice 3).
 * Socle d'écrans partagé (`AppEcransTrigo`) ; droites et plans désignés en touchant les sommets de la figure.
 */
const CONFIG: ConfigAppEcrans<ExercicePP, PhasePP> = {
  id: "56gen128",
  titre: "Plans perpendiculaires",
  eyebrow: "5e (6h) — Entraînement",
  sousTitre: "Orthogonalité dans l'espace",
  definition: DEFINITION_PP,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExercicePP,
  genererVariante: construireAvecVarianteId,
  largeurFigure: 400,
};

export function App56gen128() {
  return <AppEcransTrigo config={CONFIG} />;
}
