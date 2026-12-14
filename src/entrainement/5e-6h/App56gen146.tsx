import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExercicePC } from "./generateurs56/psComposantes";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExercicePC } from "./generateurs56/psComposantes";
import { DEFINITION_PC } from "./generateurs56/psComposantes/definition";
import type { PhasePC } from "./generateurs56/psComposantes/format";

/** `56gen146` — « Produit scalaire par les composantes » (5e (6h), « Géométrie vectorielle du plan et de l'espace » ;
 * manuel : synthèse 6, ex. 16 d, 17). Socle d'écrans partagé ; un champ par composante (comme la 4e). */
const CONFIG: ConfigAppEcrans<ExercicePC, PhasePC> = {
  id: "56gen146",
  titre: "Produit scalaire par les composantes",
  eyebrow: "5e (6h) — Entraînement",
  sousTitre: "Géométrie vectorielle du plan et de l'espace",
  definition: DEFINITION_PC,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExercicePC,
  genererVariante: construireAvecVarianteId,
};

export function App56gen146() {
  return <AppEcransTrigo config={CONFIG} />;
}
