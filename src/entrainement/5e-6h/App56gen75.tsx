import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceContinuite } from "./generateurs56/continuiteEnUnReel";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceContinuite } from "./generateurs56/continuiteEnUnReel";
import { DEFINITION_CONTINUITE } from "./generateurs56/continuiteEnUnReel/definition";
import type { PhaseContinuite } from "./generateurs56/continuiteEnUnReel/format";

/**
 * `56gen75` — « Continue en a ? » (5e (6h), « Continuité », point 1, processus 2 APPLIQUER). Trois écrans : f(a)
 * (« N'existe pas / Existe »), limites à gauche et à droite (comme 5gen20), conclusion (choix fermé). Socle d'écrans
 * partagé (`AppEcransTrigo`) ; `?code=` : mêmes fonctions que l'adaptateur papier.
 */
const CONFIG: ConfigAppEcrans<ExerciceContinuite, PhaseContinuite> = {
  id: "56gen75",
  titre: "Continue en a ?",
  eyebrow: "5e (6h) — Entraînement",
  sousTitre: "Continuité",
  definition: DEFINITION_CONTINUITE,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceContinuite,
  genererVariante: construireAvecVarianteId,
};

export function App56gen75() {
  return <AppEcransTrigo config={CONFIG} />;
}
