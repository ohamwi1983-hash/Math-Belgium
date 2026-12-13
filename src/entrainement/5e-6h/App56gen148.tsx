import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceOP } from "./generateurs56/orthogonaliteParametres";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceOP } from "./generateurs56/orthogonaliteParametres";
import { DEFINITION_OP } from "./generateurs56/orthogonaliteParametres/definition";
import type { PhaseOP } from "./generateurs56/orthogonaliteParametres/format";

/** `56gen148` — « Vecteurs orthogonaux et paramètres » (5e (6h), « Géométrie vectorielle du plan et de l'espace » ; recopie
 * 3D de gen25 ; manuel : synthèse 8, ex. 8, 19, 20 b). Socle d'écrans partagé. */
const CONFIG: ConfigAppEcrans<ExerciceOP, PhaseOP> = {
  id: "56gen148",
  titre: "Vecteurs orthogonaux et paramètres",
  eyebrow: "5e (6h) — Entraînement",
  sousTitre: "Géométrie vectorielle du plan et de l'espace",
  definition: DEFINITION_OP,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceOP,
  genererVariante: construireAvecVarianteId,
};

export function App56gen148() {
  return <AppEcransTrigo config={CONFIG} />;
}
