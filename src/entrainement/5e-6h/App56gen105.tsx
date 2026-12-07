import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExercicePoints } from "./generateurs56/pointsCritiques";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExercicePoints } from "./generateurs56/pointsCritiques";
import { DEFINITION_POINTS } from "./generateurs56/pointsCritiques/definition";
import type { PhasePoints } from "./generateurs56/pointsCritiques/format";

/**
 * `56gen105` — « Points critiques : extremum, inflexion ou point non dérivable » (5e (6h), « Dérivées et applications »,
 * point 9, processus 2 APPLIQUER). f′(x), réels critiques, nature ; concavité : f′, f″, points d'inflexion. Socle d'écrans
 * partagé (`AppEcransTrigo`, sans modification).
 */
const CONFIG: ConfigAppEcrans<ExercicePoints, PhasePoints> = {
  id: "56gen105",
  titre: "Points critiques : extremum, inflexion ou point non dérivable",
  eyebrow: "5e (6h) — Entraînement",
  sousTitre: "Dérivées et applications",
  definition: DEFINITION_POINTS,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExercicePoints,
  genererVariante: construireAvecVarianteId,
};

export function App56gen105() {
  return <AppEcransTrigo config={CONFIG} />;
}
