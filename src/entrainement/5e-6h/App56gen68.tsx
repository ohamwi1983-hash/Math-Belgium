import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceED, IdVarianteED } from "./generateurs56/epsilonDelta";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceED } from "./generateurs56/epsilonDelta";
import { DEFINITION_ED } from "./generateurs56/epsilonDelta/ui/definition";
import type { PhaseED } from "./generateurs56/epsilonDelta/ui/format";

/**
 * `56gen68` — « Définition ε–δ : trouver δ pour un ε donné » (5e (6h), « Limites et asymptotes », point 5,
 * processus 2 APPLIQUER). La définition, l'écart écrit avec une constante, un δ (ou r) pour une marge
 * donnée — tout δ plus petit est accepté —, puis δ (ou r) en fonction de ε (ou de B).
 * Socle d'écrans partagé (`AppEcransTrigo`) ; `?code=` : mêmes fonctions que l'adaptateur papier.
 */
const CONFIG: ConfigAppEcrans<ExerciceED, PhaseED> = {
  id: "56gen68",
  titre: "Définition ε–δ : trouver δ pour un ε donné",
  eyebrow: "5e (6h) — Entraînement",
  sousTitre: "Limites et asymptotes",
  definition: DEFINITION_ED,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceED,
  genererVariante: (id) => construireAvecVarianteId(id as IdVarianteED),
};

export function App56gen68() {
  return <AppEcransTrigo config={CONFIG} />;
}
