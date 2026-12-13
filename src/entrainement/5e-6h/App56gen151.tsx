import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceEF } from "./generateurs56/equilibreForcesEspace";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceEF } from "./generateurs56/equilibreForcesEspace";
import { DEFINITION_EF } from "./generateurs56/equilibreForcesEspace/definition";
import type { PhaseEF } from "./generateurs56/equilibreForcesEspace/format";

/** `56gen151` — « Équilibre de forces dans l'espace » (5e (6h), « Géométrie vectorielle du plan et de l'espace » ; recopie
 * 3D de gen90 ; manuel : ex. 29 a–b). Socle d'écrans partagé ; un champ par composante. */
const CONFIG: ConfigAppEcrans<ExerciceEF, PhaseEF> = {
  id: "56gen151",
  titre: "Équilibre de forces dans l'espace",
  eyebrow: "5e (6h) — Entraînement",
  sousTitre: "Géométrie vectorielle du plan et de l'espace",
  definition: DEFINITION_EF,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceEF,
  genererVariante: construireAvecVarianteId,
};

export function App56gen151() {
  return <AppEcransTrigo config={CONFIG} />;
}
