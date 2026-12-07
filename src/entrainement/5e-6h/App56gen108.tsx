import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceTL } from "./generateurs56/tauxLies";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceTL } from "./generateurs56/tauxLies";
import { DEFINITION_TL } from "./generateurs56/tauxLies/definition";
import type { PhaseTL } from "./generateurs56/tauxLies/format";

/**
 * `56gen108` — « Taux liés : des vitesses qui dépendent l'une de l'autre » (5e (6h), « Dérivées et applications », point 16,
 * processus 3 TRANSFÉRER ; manuel : exercices 28, 35 b, 36). Trois écrans : relation, relation dérivée, vitesse cherchée.
 */
const CONFIG: ConfigAppEcrans<ExerciceTL, PhaseTL> = {
  id: "56gen108",
  titre: "Taux liés : des vitesses qui dépendent l'une de l'autre",
  eyebrow: "5e (6h) — Entraînement",
  sousTitre: "Dérivées et applications",
  definition: DEFINITION_TL,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceTL,
  genererVariante: construireAvecVarianteId,
};

export function App56gen108() {
  return <AppEcransTrigo config={CONFIG} />;
}
