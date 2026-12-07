import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceHospital } from "./generateurs56/regleHospital";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceHospital } from "./generateurs56/regleHospital";
import { DEFINITION_HOSPITAL } from "./generateurs56/regleHospital/definition";
import type { PhaseHospital } from "./generateurs56/regleHospital/format";
import { NOMBRE_PUCES } from "./generateurs56/regleHospital/format";

/**
 * `56gen106` — « Règle de L'Hospital » (5e (6h), « Dérivées et applications », point 12, processus 2 APPLIQUER ; manuel :
 * synthèse 15, exercice 22). Socle d'écrans partagé (`AppEcransTrigo`) ; `?code=` : mêmes fonctions que l'adaptateur
 * papier ; puces fixes à quatre (le piège « pas de forme indéterminée » n'a que trois écrans).
 */
const CONFIG: ConfigAppEcrans<ExerciceHospital, PhaseHospital> = {
  id: "56gen106",
  titre: "Règle de L'Hospital",
  eyebrow: "5e (6h) — Entraînement",
  sousTitre: "Dérivées et applications",
  definition: DEFINITION_HOSPITAL,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceHospital,
  genererVariante: construireAvecVarianteId,
  nombrePuces: NOMBRE_PUCES,
};

export function App56gen106() {
  return <AppEcransTrigo config={CONFIG} />;
}
