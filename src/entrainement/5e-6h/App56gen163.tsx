import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceDPD } from "./generateurs56/distancePointDroite";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceDPD } from "./generateurs56/distancePointDroite";
import { DEFINITION_DPD } from "./generateurs56/distancePointDroite/definition";

/**
 * `56gen163` — « Distance d'un point à une droite » (5e (6h), « Géométrie analytique de l'espace », distances ; manuel : synthèse 19 b, exploration 8 d, ex. 16 d–g. Copie 3D de gen47 et gen96).
 * Socle d'écrans partagé (`AppEcransTrigo`, étapes décrites en données : `generateurs56/communAnalytique/etapes.ts`) ;
 * `?code=` : mêmes fonctions que l'adaptateur papier. Chantier GÉNÉRATEURS A du 14/12/2026.
 */
const CONFIG: ConfigAppEcrans<ExerciceDPD, string> = {
  id: "56gen163",
  titre: "Distance d'un point à une droite",
  eyebrow: "5e (6h) — Entraînement",
  sousTitre: "Géométrie analytique de l'espace",
  definition: DEFINITION_DPD,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceDPD,
  genererVariante: construireAvecVarianteId,
};

export function App56gen163() {
  return <AppEcransTrigo config={CONFIG} />;
}
