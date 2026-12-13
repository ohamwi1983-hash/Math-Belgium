import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceDC } from "./generateurs56/distancesCube";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceDC } from "./generateurs56/distancesCube";
import { DEFINITION_DC } from "./generateurs56/distancesCube/definition";
import type { PhaseDC } from "./generateurs56/distancesCube/format";

/**
 * `56gen129` — « Distances dans un cube » (5e (6h), « Orthogonalité dans l'espace » ; manuel : synthèse 6). Socle d'écrans
 * partagé (`AppEcransTrigo`) ; pied ou perpendiculaire commune désignés en touchant la figure, puis distance exacte.
 */
const CONFIG: ConfigAppEcrans<ExerciceDC, PhaseDC> = {
  id: "56gen129",
  titre: "Distances dans un cube",
  eyebrow: "5e (6h) — Entraînement",
  sousTitre: "Orthogonalité dans l'espace",
  definition: DEFINITION_DC,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceDC,
  genererVariante: construireAvecVarianteId,
  largeurFigure: 400,
  figureToujoursVisible: true,
};

export function App56gen129() {
  return <AppEcransTrigo config={CONFIG} />;
}
