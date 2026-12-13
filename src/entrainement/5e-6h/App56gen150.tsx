import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceTF } from "./generateurs56/travailForce";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceTF } from "./generateurs56/travailForce";
import { DEFINITION_TF } from "./generateurs56/travailForce/definition";
import type { PhaseTF } from "./generateurs56/travailForce/format";

/** `56gen150` — « Travail d'une force » (5e (6h), « Géométrie vectorielle du plan et de l'espace » ; manuel : exploration 5,
 * ex. 6, 29, 30 ; g = 9,81 N/kg). Socle d'écrans partagé. */
const CONFIG: ConfigAppEcrans<ExerciceTF, PhaseTF> = {
  id: "56gen150",
  titre: "Travail d'une force",
  eyebrow: "5e (6h) — Entraînement",
  sousTitre: "Géométrie vectorielle du plan et de l'espace",
  definition: DEFINITION_TF,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceTF,
  genererVariante: construireAvecVarianteId,
  largeurFigure: 380,
};

export function App56gen150() {
  return <AppEcransTrigo config={CONFIG} />;
}
