import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceAK } from "./generateurs56/alKashi";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceAK } from "./generateurs56/alKashi";
import { DEFINITION_AK } from "./generateurs56/alKashi/definition";
import type { PhaseAK } from "./generateurs56/alKashi/format";

/** `56gen149` — « Théorème d'Al Kashi » (5e (6h), « Géométrie vectorielle du plan et de l'espace » ; manuel : synthèse 9,
 * ex. 18 b ; résultante de deux forces recopiée de gen29). Socle d'écrans partagé. */
const CONFIG: ConfigAppEcrans<ExerciceAK, PhaseAK> = {
  id: "56gen149",
  titre: "Théorème d'Al Kashi",
  eyebrow: "5e (6h) — Entraînement",
  sousTitre: "Géométrie vectorielle du plan et de l'espace",
  definition: DEFINITION_AK,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceAK,
  genererVariante: construireAvecVarianteId,
  largeurFigure: 380,
};

export function App56gen149() {
  return <AppEcransTrigo config={CONFIG} />;
}
