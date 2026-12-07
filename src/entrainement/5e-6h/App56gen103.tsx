import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceComposee } from "./generateurs56/deriveeComposee56";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceComposee } from "./generateurs56/deriveeComposee56";
import { DEFINITION_COMPOSEE } from "./generateurs56/deriveeComposee56/definition";
import type { PhaseComposee } from "./generateurs56/deriveeComposee56/format";

/**
 * `56gen103` — « Dériver une composée : racines, puissances et trigonométrie » (5e (6h), « Dérivées et applications »,
 * point 5, processus 2 APPLIQUER). Quatre écrans : u(x) et g(u), u′(x), g′(u), f′(x). Socle d'écrans partagé
 * (`AppEcransTrigo`, sans modification).
 */
const CONFIG: ConfigAppEcrans<ExerciceComposee, PhaseComposee> = {
  id: "56gen103",
  titre: "Dériver une composée : racines, puissances et trigonométrie",
  eyebrow: "5e (6h) — Entraînement",
  sousTitre: "Dérivées et applications",
  definition: DEFINITION_COMPOSEE,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceComposee,
  genererVariante: construireAvecVarianteId,
};

export function App56gen103() {
  return <AppEcransTrigo config={CONFIG} />;
}
