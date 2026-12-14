import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import { casParticulierFacultatif } from "../export/casParticulierFacultatif";
import type { ExercicePD } from "./generateurs56/psDefinition";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExercicePD } from "./generateurs56/psDefinition";
import { DEFINITION_PD } from "./generateurs56/psDefinition/definition";
import type { PhasePD } from "./generateurs56/psDefinition/format";
import { profilPsDefinition } from "./generateurs56/psDefinition/profil";

/**
 * `56gen143` — « Produit scalaire : la définition » (5e (6h), « Géométrie vectorielle du plan et de l'espace » ;
 * manuel : explorations 6–7, synthèse 4, ex. 16 a–b). Socle d'écrans partagé (`AppEcransTrigo`).
 */
const CONFIG: ConfigAppEcrans<ExercicePD, PhasePD> = {
  id: "56gen143",
  titre: "Produit scalaire : la définition",
  eyebrow: "5e (6h) — Entraînement",
  sousTitre: "Géométrie vectorielle du plan et de l'espace",
  definition: DEFINITION_PD,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExercicePD,
  genererVariante: construireAvecVarianteId,
  casParticulier: casParticulierFacultatif("56gen143", profilPsDefinition),
  largeurFigure: 380,
};

export function App56gen143() {
  return <AppEcransTrigo config={CONFIG} />;
}
