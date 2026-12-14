import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceDC } from "./generateurs56/determinantCalcul";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceDC } from "./generateurs56/determinantCalcul";
import { DEFINITION_DC } from "./generateurs56/determinantCalcul/definition";

/**
 * `56gen166` — « Déterminant d'ordre 2, règle de Sarrus » (5e (6h), « Géométrie analytique de l'espace » ; manuel : synthèse 9, exercice 8).
 * Socle d'écrans partagé (`AppEcransTrigo`, étapes en données : `generateurs56/communSystemes/etapes.ts`) ; `?code=` :
 * mêmes fonctions que l'adaptateur papier. Chantier GÉNÉRATEURS B du 14/12/2026.
 */
const CONFIG: ConfigAppEcrans<ExerciceDC, string> = {
  id: "56gen166",
  titre: "Déterminant d'ordre 2, règle de Sarrus",
  eyebrow: "5e (6h) — Entraînement",
  sousTitre: "Géométrie analytique de l'espace",
  definition: DEFINITION_DC,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceDC,
  genererVariante: construireAvecVarianteId,
};

export function App56gen166() {
  return <AppEcransTrigo config={CONFIG} />;
}
