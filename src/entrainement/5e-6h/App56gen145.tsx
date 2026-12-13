import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExercicePF } from "./generateurs56/psFigures";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExercicePF } from "./generateurs56/psFigures";
import { DEFINITION_PF } from "./generateurs56/psFigures/definition";
import type { PhasePF } from "./generateurs56/psFigures/format";

/** `56gen145` — « Produit scalaire dans une figure » (5e (6h), « Géométrie vectorielle du plan et de l'espace » ; manuel :
 * ex. 12, 14, 15). Socle d'écrans partagé ; projeté désigné en touchant la figure (mode `sommets`). */
const CONFIG: ConfigAppEcrans<ExercicePF, PhasePF> = {
  id: "56gen145",
  titre: "Produit scalaire dans une figure",
  eyebrow: "5e (6h) — Entraînement",
  sousTitre: "Géométrie vectorielle du plan et de l'espace",
  definition: DEFINITION_PF,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExercicePF,
  genererVariante: construireAvecVarianteId,
  largeurFigure: 400,
  figureToujoursVisible: true,
};

export function App56gen145() {
  return <AppEcransTrigo config={CONFIG} />;
}
