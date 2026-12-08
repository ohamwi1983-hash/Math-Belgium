import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceACB } from "./generateurs56/aCosBSin";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceACB } from "./generateurs56/aCosBSin";
import { DEFINITION_ACB } from "./generateurs56/aCosBSin/definition";
import type { PhaseACB } from "./generateurs56/aCosBSin/format";

/**
 * `56gen124` — « a·cos x + b·sin x = c » (5e (6h), « Équations et inéquations trigonométriques », point 6 ; manuel :
 * exploration 5, synthèse 10, exercice 7 série 5). Socle d'écrans partagé (`AppEcransTrigo`) ; `?code=` : mêmes fonctions
 * que l'adaptateur papier.
 */
const CONFIG: ConfigAppEcrans<ExerciceACB, PhaseACB> = {
  id: "56gen124",
  titre: "a·cos x + b·sin x = c",
  eyebrow: "5e (6h) — Entraînement",
  sousTitre: "Équations et inéquations trigonométriques",
  definition: DEFINITION_ACB,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceACB,
  genererVariante: construireAvecVarianteId,
};

export function App56gen124() {
  return <AppEcransTrigo config={CONFIG} />;
}
