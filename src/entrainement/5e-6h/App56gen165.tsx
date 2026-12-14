import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceLM } from "./generateurs56/lectureMatrice";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceLM } from "./generateurs56/lectureMatrice";
import { DEFINITION_LM } from "./generateurs56/lectureMatrice/definition";

/**
 * `56gen165` — « Lire et écrire une matrice » (5e (6h), « Géométrie analytique de l'espace » ; manuel : synthèse 8, 22).
 * Socle d'écrans partagé (`AppEcransTrigo`, étapes en données : `generateurs56/communSystemes/etapes.ts`) ; grille de
 * matrice (`components/GrilleMatrice.tsx`). Chantier GÉNÉRATEURS B du 14/12/2026.
 */
const CONFIG: ConfigAppEcrans<ExerciceLM, string> = {
  id: "56gen165",
  titre: "Lire et écrire une matrice",
  eyebrow: "5e (6h) — Entraînement",
  sousTitre: "Géométrie analytique de l'espace",
  definition: DEFINITION_LM,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceLM,
  genererVariante: construireAvecVarianteId,
};

export function App56gen165() {
  return <AppEcransTrigo config={CONFIG} />;
}
