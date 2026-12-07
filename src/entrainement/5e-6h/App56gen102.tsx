import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExercicePuissances } from "./generateurs56/puissancesRationnelles";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExercicePuissances } from "./generateurs56/puissancesRationnelles";
import { DEFINITION_PUISSANCES } from "./generateurs56/puissancesRationnelles/definition";
import type { PhasePuissances } from "./generateurs56/puissancesRationnelles/format";

/**
 * `56gen102` — « Puissances à exposant rationnel et radicaux » (5e (6h), « Dérivées et applications », point 3, processus 1
 * CONNAÎTRE). Deux écrans par exercice. Socle d'écrans partagé (`AppEcransTrigo`, sans modification).
 */
const CONFIG: ConfigAppEcrans<ExercicePuissances, PhasePuissances> = {
  id: "56gen102",
  titre: "Puissances à exposant rationnel et radicaux",
  eyebrow: "5e (6h) — Entraînement",
  sousTitre: "Dérivées et applications",
  definition: DEFINITION_PUISSANCES,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExercicePuissances,
  genererVariante: construireAvecVarianteId,
};

export function App56gen102() {
  return <AppEcransTrigo config={CONFIG} />;
}
