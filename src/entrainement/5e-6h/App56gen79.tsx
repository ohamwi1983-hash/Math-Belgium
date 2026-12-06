import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceDicho } from "./generateurs56/dichotomie";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceDicho } from "./generateurs56/dichotomie";
import { DEFINITION_DICHO } from "./generateurs56/dichotomie/definition";
import type { PhaseDicho } from "./generateurs56/dichotomie/format";
import { NOMBRE_PUCES } from "./generateurs56/dichotomie/format";

/**
 * `56gen79` — « Dichotomie » (5e (6h), « Continuité », point 5, processus 2 APPLIQUER). Six écrans : images aux bornes,
 * « peut-on commencer ? », deux pas (milieu, signe de f(m), nouvel intervalle), nombre de pas, valeur approchée ; cas
 * impossible (f > 0) : trois écrans, puces fixes (`nombrePuces`). Calculatrice Casio Graph Math+.
 */
const CONFIG: ConfigAppEcrans<ExerciceDicho, PhaseDicho> = {
  id: "56gen79",
  titre: "Dichotomie",
  eyebrow: "5e (6h) — Entraînement",
  sousTitre: "Continuité",
  definition: DEFINITION_DICHO,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceDicho,
  genererVariante: construireAvecVarianteId,
  nombrePuces: NOMBRE_PUCES,
};

export function App56gen79() {
  return <AppEcransTrigo config={CONFIG} />;
}
