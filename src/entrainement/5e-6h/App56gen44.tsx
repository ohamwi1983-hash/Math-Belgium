import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceRA, IdVarianteRA } from "./generateurs56/reperageAngle";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceRA } from "./generateurs56/reperageAngle";
import { DEFINITION_RA } from "./generateurs56/reperageAngle/ui/definition";
import type { PhaseRA } from "./generateurs56/reperageAngle/ui/format";

/**
 * `56gen44` — « Repérer un angle sur le cercle par son sinus, son cosinus ou sa tangente » (5e (6h),
 * « Fonctions trigonométriques », point 5, processus 1 CONNAÎTRE ; manuel ex. 1). Lecture graphique sur
 * le cercle : droite à tracer, quadrants des deux points, angle de la calculatrice, deux mesures
 * principales (jamais de famille x + 2kπ : les équations sont dans un autre chapitre). Socle d'écrans
 * partagé (`AppEcransTrigo`) ; `?code=` : mêmes fonctions que l'adaptateur papier.
 */
const CONFIG: ConfigAppEcrans<ExerciceRA, PhaseRA> = {
  id: "56gen44",
  titre: "Repérer un angle par son sinus, son cosinus ou sa tangente",
  eyebrow: "5e (6h) — Entraînement",
  sousTitre: "Fonctions trigonométriques",
  definition: DEFINITION_RA,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceRA,
  genererVariante: (id) => construireAvecVarianteId(id as IdVarianteRA),
  largeurFigure: 340,
  figureToujoursVisible: true,
};

export function App56gen44() {
  return <AppEcransTrigo config={CONFIG} />;
}
