import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExercicePD } from "./generateurs56/positionsDroitesEspace";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExercicePD } from "./generateurs56/positionsDroitesEspace";
import { DEFINITION_PD } from "./generateurs56/positionsDroitesEspace/definition";
import type { PhasePD } from "./generateurs56/positionsDroitesEspace/format";

/**
 * `56gen126` — « Deux droites de l'espace » (5e (6h), « Orthogonalité dans l'espace », droites orthogonales ; manuel :
 * exploration 1, exercice 1). Socle d'écrans partagé (`AppEcransTrigo`) ; `?code=` : mêmes fonctions que l'adaptateur papier.
 */
const CONFIG: ConfigAppEcrans<ExercicePD, PhasePD> = {
  id: "56gen126",
  titre: "Deux droites de l'espace",
  eyebrow: "5e (6h) — Entraînement",
  sousTitre: "Orthogonalité dans l'espace",
  definition: DEFINITION_PD,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExercicePD,
  genererVariante: construireAvecVarianteId,
  largeurFigure: 400,
  figureToujoursVisible: true,
};

export function App56gen126() {
  return <AppEcransTrigo config={CONFIG} />;
}
