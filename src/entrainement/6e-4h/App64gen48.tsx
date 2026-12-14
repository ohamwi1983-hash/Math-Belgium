// Copie 6e (4h) de `src/entrainement/5e-6h/App56gen158.tsx` (64gen48 ← 56gen158, « Géométrie analytique de l'espace », chantier GÉNÉRATEURS A, 14/12/2026).
import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceTP64 } from "./generateurs64/tracesPlan64";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceTP64 } from "./generateurs64/tracesPlan64";
import { DEFINITION_TP64 } from "./generateurs64/tracesPlan64/definition";

/**
 * `64gen48` — « Traces d'un plan » (6e (4h), « Géométrie analytique de l'espace » ; manuel 4h : synthèse 4, exploration 4,
 * ex. 6 et 13). Copie séparée de `56gen158` (5e (6h)) : mêmes écrans (socle `AppEcransTrigo`, étapes en données de
 * `5e-6h/generateurs56/communAnalytique/`), famille `associer` ajoutée (voir l'en-tête de `generateurs64/tracesPlan64/index.ts`).
 * `?code=` : mêmes fonctions que l'adaptateur papier.
 */
const CONFIG: ConfigAppEcrans<ExerciceTP64, string> = {
  id: "64gen48",
  titre: "Traces d'un plan",
  eyebrow: "6e (4h) — Entraînement",
  sousTitre: "Géométrie analytique de l'espace",
  definition: DEFINITION_TP64,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceTP64,
  genererVariante: construireAvecVarianteId,
};

export function App64gen48() {
  return <AppEcransTrigo config={CONFIG} />;
}
