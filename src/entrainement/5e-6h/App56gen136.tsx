import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceCO } from "./generateurs56/colinearite3D";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceCO } from "./generateurs56/colinearite3D";
import { DEFINITION_CO } from "./generateurs56/colinearite3D/definition";

/**
 * `56gen136` — « Vecteurs colinéaires, points alignés » (5e (6h), « Géométrie vectorielle du plan et de l'espace », colinéarité ; manuel : 10.7, 10.8,
 * ex. 3 a, 20 a. Copie 3D de gen24 et gen129).
 * Socle d'écrans partagé (`AppEcransTrigo`, étapes décrites en données : `generateurs56/communVectorielle/etapes.ts`) ;
 * `?code=` : mêmes fonctions que l'adaptateur papier. Chantier GÉNÉRATEURS A du 13/12/2026.
 */
const CONFIG: ConfigAppEcrans<ExerciceCO, string> = {
  id: "56gen136",
  titre: "Vecteurs colinéaires, points alignés",
  eyebrow: "5e (6h) — Entraînement",
  sousTitre: "Géométrie vectorielle du plan et de l'espace",
  definition: DEFINITION_CO,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceCO,
  genererVariante: construireAvecVarianteId,
};

export function App56gen136() {
  return <AppEcransTrigo config={CONFIG} />;
}
