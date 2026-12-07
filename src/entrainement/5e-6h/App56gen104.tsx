import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceLagrange } from "./generateurs56/lagrangeRolle";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceLagrange } from "./generateurs56/lagrangeRolle";
import { DEFINITION_LAGRANGE } from "./generateurs56/lagrangeRolle/definition";
import type { PhaseLagrange } from "./generateurs56/lagrangeRolle/format";

/**
 * `56gen104` — « Théorèmes de Lagrange et de Rolle » (5e (6h), « Dérivées et applications », point 7, processus 2
 * APPLIQUER). Hypothèses, trouver c, Rolle, contexte. Socle d'écrans partagé (`AppEcransTrigo`, sans modification).
 */
const CONFIG: ConfigAppEcrans<ExerciceLagrange, PhaseLagrange> = {
  id: "56gen104",
  titre: "Théorèmes de Lagrange et de Rolle",
  eyebrow: "5e (6h) — Entraînement",
  sousTitre: "Dérivées et applications",
  definition: DEFINITION_LAGRANGE,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceLagrange,
  genererVariante: construireAvecVarianteId,
};

export function App56gen104() {
  return <AppEcransTrigo config={CONFIG} />;
}
