import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExercicePartieEntiere } from "./generateurs56/partieEntiere";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExercicePartieEntiere } from "./generateurs56/partieEntiere";
import { DEFINITION_PARTIE_ENTIERE } from "./generateurs56/partieEntiere/definition";
import type { PhasePartieEntiere } from "./generateurs56/partieEntiere/format";

/**
 * `56gen77` — « La partie entière » (5e (6h), « Continuité », point 4, processus 2 APPLIQUER). Quatre écrans : trois
 * parties entières, une équation E(px + q) = k (ensemble construit avec le constructeur du professeur), limites de E ou de
 * D(x) = x − E(x) en un réel (comme 5gen20), conclusion (choix). Socle d'écrans partagé (`AppEcransTrigo`).
 */
const CONFIG: ConfigAppEcrans<ExercicePartieEntiere, PhasePartieEntiere> = {
  id: "56gen77",
  titre: "La partie entière",
  eyebrow: "5e (6h) — Entraînement",
  sousTitre: "Continuité",
  definition: DEFINITION_PARTIE_ENTIERE,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExercicePartieEntiere,
  genererVariante: construireAvecVarianteId,
};

export function App56gen77() {
  return <AppEcransTrigo config={CONFIG} />;
}
