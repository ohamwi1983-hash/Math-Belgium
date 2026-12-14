import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceDPI } from "./generateurs56/droitePlan";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceDPI } from "./generateurs56/droitePlan";
import { DEFINITION_DPI } from "./generateurs56/droitePlan/definition";

/**
 * `56gen160` — « Droite et plan : point de percée, parallélisme » (5e (6h), « Géométrie analytique de l'espace », point de percée ; manuel : synthèses 16, 17, 19, exploration 7, ex. 12, 14, 20. Copie 3D de gen48).
 * Socle d'écrans partagé (`AppEcransTrigo`, étapes décrites en données : `generateurs56/communAnalytique/etapes.ts`) ;
 * `?code=` : mêmes fonctions que l'adaptateur papier. Chantier GÉNÉRATEURS A du 14/12/2026.
 */
const CONFIG: ConfigAppEcrans<ExerciceDPI, string> = {
  id: "56gen160",
  titre: "Droite et plan : point de percée, parallélisme",
  eyebrow: "5e (6h) — Entraînement",
  sousTitre: "Géométrie analytique de l'espace",
  definition: DEFINITION_DPI,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceDPI,
  genererVariante: construireAvecVarianteId,
};

export function App56gen160() {
  return <AppEcransTrigo config={CONFIG} />;
}
