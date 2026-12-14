import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExercicePC } from "./generateurs56/pointCube";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExercicePC } from "./generateurs56/pointCube";
import { DEFINITION_PC } from "./generateurs56/pointCube/definition";

/**
 * `56gen135` — « Placer un point dans un cube » (5e (6h), « Géométrie vectorielle du plan et de l'espace », produit d'un vecteur par un réel ;
 * manuel : ex. 2 b. Copie 3D de gen23 ; point désigné sur la figure).
 * Socle d'écrans partagé (`AppEcransTrigo`, étapes décrites en données : `generateurs56/communVectorielle/etapes.ts`) ;
 * `?code=` : mêmes fonctions que l'adaptateur papier. Chantier GÉNÉRATEURS A du 13/12/2026.
 */
const CONFIG: ConfigAppEcrans<ExercicePC, string> = {
  id: "56gen135",
  titre: "Placer un point dans un cube",
  eyebrow: "5e (6h) — Entraînement",
  sousTitre: "Géométrie vectorielle du plan et de l'espace",
  definition: DEFINITION_PC,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExercicePC,
  genererVariante: construireAvecVarianteId,
  largeurFigure: 400,
};

export function App56gen135() {
  return <AppEcransTrigo config={CONFIG} />;
}
