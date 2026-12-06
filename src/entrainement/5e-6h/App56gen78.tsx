import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceTVI } from "./generateurs56/valeursIntermediaires";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceTVI } from "./generateurs56/valeursIntermediaires";
import { DEFINITION_TVI } from "./generateurs56/valeursIntermediaires/definition";
import type { PhaseTVI } from "./generateurs56/valeursIntermediaires/format";

/**
 * `56gen78` — « Valeurs intermédiaires et Bolzano » (5e (6h), « Continuité », point 5, processus 2 APPLIQUER). Écrans :
 * se ramener à un zéro (f(x) = k, intersection), images aux bornes, continuité sur [a ; b], signe du produit,
 * conclusion. Socle d'écrans partagé (`AppEcransTrigo`).
 */
const CONFIG: ConfigAppEcrans<ExerciceTVI, PhaseTVI> = {
  id: "56gen78",
  titre: "Valeurs intermédiaires et Bolzano",
  eyebrow: "5e (6h) — Entraînement",
  sousTitre: "Continuité",
  definition: DEFINITION_TVI,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceTVI,
  genererVariante: construireAvecVarianteId,
};

export function App56gen78() {
  return <AppEcransTrigo config={CONFIG} />;
}
