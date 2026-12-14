import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExercicePC } from "./generateurs56/perpendiculaireCommune";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExercicePC } from "./generateurs56/perpendiculaireCommune";
import { DEFINITION_PC } from "./generateurs56/perpendiculaireCommune/definition";

/**
 * `56gen164` — « Perpendiculaire commune de deux droites gauches » (5e (6h), « Géométrie analytique de l'espace », distances ; manuel : ex. 15 c, 32).
 * Socle d'écrans partagé (`AppEcransTrigo`, étapes décrites en données : `generateurs56/communAnalytique/etapes.ts`) ;
 * `?code=` : mêmes fonctions que l'adaptateur papier. Chantier GÉNÉRATEURS A du 14/12/2026.
 */
const CONFIG: ConfigAppEcrans<ExercicePC, string> = {
  id: "56gen164",
  titre: "Perpendiculaire commune de deux droites gauches",
  eyebrow: "5e (6h) — Entraînement",
  sousTitre: "Géométrie analytique de l'espace",
  definition: DEFINITION_PC,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExercicePC,
  genererVariante: construireAvecVarianteId,
};

export function App56gen164() {
  return <AppEcransTrigo config={CONFIG} />;
}
