import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceSon } from "./generateurs56/son";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceSon } from "./generateurs56/son";
import { DEFINITION_SON } from "./generateurs56/son/definition";
import type { PhaseSon } from "./generateurs56/son/format";

/**
 * `56gen48` — « Le son : période, fréquence et longueur d'onde » (5e (6h), « Fonctions trigonométriques », point 11,
 * processus 2 APPLIQUER). Quatre écrans : période (lue sur la courbe de pression ou calculée), fréquence f = 1/T,
 * longueur d'onde λ = 344·T, pulsation ou comparaison de deux sons. Socle d'écrans partagé ; `?code=` : mêmes
 * fonctions que l'adaptateur papier.
 */
const CONFIG: ConfigAppEcrans<ExerciceSon, PhaseSon> = {
  id: "56gen48",
  titre: "Le son : période, fréquence et longueur d'onde",
  eyebrow: "5e (6h) — Entraînement",
  sousTitre: "Fonctions trigonométriques",
  definition: DEFINITION_SON,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceSon,
  genererVariante: construireAvecVarianteId,
  largeurFigure: 480,
};

export function App56gen48() {
  return <AppEcransTrigo config={CONFIG} />;
}
