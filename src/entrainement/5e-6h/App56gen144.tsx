import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExercicePP } from "./generateurs56/psProjection";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExercicePP } from "./generateurs56/psProjection";
import { DEFINITION_PP } from "./generateurs56/psProjection/definition";
import type { PhasePP } from "./generateurs56/psProjection/format";

/** `56gen144` — « Produit scalaire par projection » (5e (6h), « Géométrie vectorielle du plan et de l'espace » ; manuel :
 * synthèse 5, ex. 16 c). Socle d'écrans partagé (`AppEcransTrigo`), quadrillage toujours visible. */
const CONFIG: ConfigAppEcrans<ExercicePP, PhasePP> = {
  id: "56gen144",
  titre: "Produit scalaire par projection",
  eyebrow: "5e (6h) — Entraînement",
  sousTitre: "Géométrie vectorielle du plan et de l'espace",
  definition: DEFINITION_PP,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExercicePP,
  genererVariante: construireAvecVarianteId,
  largeurFigure: 360,
  figureToujoursVisible: true,
};

export function App56gen144() {
  return <AppEcransTrigo config={CONFIG} />;
}
