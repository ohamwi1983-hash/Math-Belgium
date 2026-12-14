// Copie 6e (4h) de `src/entrainement/5e-6h/App56gen155.tsx` (64gen45 ← 56gen155, « Géométrie analytique de l'espace », chantier GÉNÉRATEURS A, 14/12/2026).
import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceEP64 } from "./generateurs64/equationsPlan64";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceEP64 } from "./generateurs64/equationsPlan64";
import { DEFINITION_EP64 } from "./generateurs64/equationsPlan64/definition";

/**
 * `64gen45` — « Équations d'un plan » (6e (4h), « Géométrie analytique de l'espace » ; manuel 4h : synthèses 3, 5 et 6,
 * ex. 4, 5 a, 11 série 1). Copie séparée de `56gen155` (5e (6h)) : mêmes écrans (socle `AppEcransTrigo`, étapes en données
 * de `5e-6h/generateurs56/communAnalytique/`), paramètres r et s du manuel, équation cartésienne SANS déterminant (vecteur
 * normal ou élimination), familles ajustées (voir l'en-tête de `generateurs64/equationsPlan64/index.ts`). `?code=` : mêmes
 * fonctions que l'adaptateur papier.
 */
const CONFIG: ConfigAppEcrans<ExerciceEP64, string> = {
  id: "64gen45",
  titre: "Équations d'un plan",
  eyebrow: "6e (4h) — Entraînement",
  sousTitre: "Géométrie analytique de l'espace",
  definition: DEFINITION_EP64,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceEP64,
  genererVariante: construireAvecVarianteId,
};

export function App64gen45() {
  return <AppEcransTrigo config={CONFIG} />;
}
