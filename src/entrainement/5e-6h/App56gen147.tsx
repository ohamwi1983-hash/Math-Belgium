import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceAV } from "./generateurs56/angleVecteurs";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceAV } from "./generateurs56/angleVecteurs";
import { DEFINITION_AV } from "./generateurs56/angleVecteurs/definition";
import type { PhaseAV } from "./generateurs56/angleVecteurs/format";

/** `56gen147` — « Angle entre deux vecteurs » (5e (6h), « Géométrie vectorielle du plan et de l'espace » ; manuel :
 * synthèse 7, ex. 18 a). Socle d'écrans partagé. */
const CONFIG: ConfigAppEcrans<ExerciceAV, PhaseAV> = {
  id: "56gen147",
  titre: "Angle entre deux vecteurs",
  eyebrow: "5e (6h) — Entraînement",
  sousTitre: "Géométrie vectorielle du plan et de l'espace",
  definition: DEFINITION_AV,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceAV,
  genererVariante: construireAvecVarianteId,
};

export function App56gen147() {
  return <AppEcransTrigo config={CONFIG} />;
}
