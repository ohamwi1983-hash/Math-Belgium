import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceCE } from "./generateurs56/coordonneesEspace";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceCE } from "./generateurs56/coordonneesEspace";
import { DEFINITION_CE } from "./generateurs56/coordonneesEspace/definition";

/**
 * `56gen131` — « Coordonnées d'un point de l'espace » (5e (6h), « Géométrie vectorielle du plan et de l'espace », repère orthonormé de l'espace ; manuel : explorations 1–2,
 * synthèse 1, ex. 9, 21 a. Nouveau).
 * Socle d'écrans partagé (`AppEcransTrigo`, étapes décrites en données : `generateurs56/communVectorielle/etapes.ts`) ;
 * `?code=` : mêmes fonctions que l'adaptateur papier. Chantier GÉNÉRATEURS A du 13/12/2026.
 */
const CONFIG: ConfigAppEcrans<ExerciceCE, string> = {
  id: "56gen131",
  titre: "Coordonnées d'un point de l'espace",
  eyebrow: "5e (6h) — Entraînement",
  sousTitre: "Géométrie vectorielle du plan et de l'espace",
  definition: DEFINITION_CE,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceCE,
  genererVariante: construireAvecVarianteId,
  largeurFigure: 400,
  figureToujoursVisible: true,
};

export function App56gen131() {
  return <AppEcransTrigo config={CONFIG} />;
}
