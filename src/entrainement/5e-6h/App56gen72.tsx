import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceDiscussion } from "./generateurs56/discussionParametre";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceDiscussion } from "./generateurs56/discussionParametre";
import { DEFINITION_DISCUSSION } from "./generateurs56/discussionParametre/definition";
import type { PhaseDiscussion } from "./generateurs56/discussionParametre/format";

/**
 * `56gen72` — « Discuter une limite selon un paramètre r » (5e (6h), « Limites et asymptotes », point 10, processus 2
 * APPLIQUER ; manuel : exercice 18). Socle d'écrans partagé (`AppEcransTrigo`) ; `?code=` : mêmes fonctions que
 * l'adaptateur papier.
 */
const CONFIG: ConfigAppEcrans<ExerciceDiscussion, PhaseDiscussion> = {
  id: "56gen72",
  titre: "Discuter une limite selon un paramètre r",
  eyebrow: "5e (6h) — Entraînement",
  sousTitre: "Limites et asymptotes",
  definition: DEFINITION_DISCUSSION,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceDiscussion,
  genererVariante: construireAvecVarianteId,
};

export function App56gen72() {
  return <AppEcransTrigo config={CONFIG} />;
}
