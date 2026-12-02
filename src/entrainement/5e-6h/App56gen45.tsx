import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceAA, IdVarianteAA } from "./generateurs56/anglesAssocies";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceAA } from "./generateurs56/anglesAssocies";
import { DEFINITION_AA } from "./generateurs56/anglesAssocies/ui/definition";
import type { PhaseAA } from "./generateurs56/anglesAssocies/ui/format";

/**
 * `56gen45` — « Angles associés » (5e (6h), « Fonctions trigonométriques », point 6, processus 2
 * APPLIQUER ; manuel exploration 7 g). Vrai ou faux sur sin(−a), cos(π − a), sin(π/2 + a)…, valeur
 * exacte par un angle associé, simplification d'une expression, points associés sur le cercle. Socle
 * d'écrans partagé (`AppEcransTrigo`) ; `?code=` : mêmes fonctions que l'adaptateur papier.
 */
const CONFIG: ConfigAppEcrans<ExerciceAA, PhaseAA> = {
  id: "56gen45",
  titre: "Angles associés",
  eyebrow: "5e (6h) — Entraînement",
  sousTitre: "Fonctions trigonométriques",
  definition: DEFINITION_AA,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceAA,
  genererVariante: (id) => construireAvecVarianteId(id as IdVarianteAA),
  largeurFigure: 320,
  figureToujoursVisible: true,
};

export function App56gen45() {
  return <AppEcransTrigo config={CONFIG} />;
}
