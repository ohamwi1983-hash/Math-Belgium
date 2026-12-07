import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceNewton } from "./generateurs56/newtonRaphson";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceNewton } from "./generateurs56/newtonRaphson";
import { DEFINITION_NEWTON } from "./generateurs56/newtonRaphson/definition";
import type { PhaseNewton } from "./generateurs56/newtonRaphson/format";
import { NOMBRE_PUCES } from "./generateurs56/newtonRaphson/format";

/**
 * `56gen107` — « Méthode de Newton-Raphson » (5e (6h), « Dérivées et applications », point 13, processus 2 APPLIQUER ;
 * manuel : exercice 20, formule corrigée). Cinq écrans : f′(x), formule, x₂, x₃, zéro à 10⁻⁴ près (ou conclusion quand
 * la suite tourne en rond). Calculatrice Casio Graph Math+.
 */
const CONFIG: ConfigAppEcrans<ExerciceNewton, PhaseNewton> = {
  id: "56gen107",
  titre: "Méthode de Newton-Raphson",
  eyebrow: "5e (6h) — Entraînement",
  sousTitre: "Dérivées et applications",
  definition: DEFINITION_NEWTON,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceNewton,
  genererVariante: construireAvecVarianteId,
  nombrePuces: NOMBRE_PUCES,
};

export function App56gen107() {
  return <AppEcransTrigo config={CONFIG} />;
}
