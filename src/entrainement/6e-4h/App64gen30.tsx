// Copie 6e (4h) de `src/entrainement/5e-6h/App56gen135.tsx` (64gen30 ← 56gen135, « Calcul vectoriel dans l'espace », chantier GÉNÉRATEURS A, 14/12/2026).
import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExercicePC } from "./generateurs64/pointCube";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExercicePC } from "./generateurs64/pointCube";
import { DEFINITION_PC } from "./generateurs64/pointCube/definition";

/**
 * `64gen30` — « Placer un point dans un cube » (6e (4h), « Calcul vectoriel dans l'espace » ; somme et produit par un réel ; manuel 4h : ex. 2, 3 b). Copie séparée de `56gen135` (5e (6h)) :
 * mêmes écrans (socle `AppEcransTrigo`, étapes en données importées de `5e-6h/generateurs56/communVectorielle/`), familles
 * réduites au manuel 4h (voir l'en-tête de `generateurs64/pointCube/index.ts`). `?code=` : mêmes fonctions que l'adaptateur papier.
 */
const CONFIG: ConfigAppEcrans<ExercicePC, string> = {
  id: "64gen30",
  titre: "Placer un point dans un cube",
  eyebrow: "6e (4h) — Entraînement",
  sousTitre: "Calcul vectoriel dans l'espace",
  definition: DEFINITION_PC,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExercicePC,
  genererVariante: construireAvecVarianteId,
  largeurFigure: 400,
};

export function App64gen30() {
  return <AppEcransTrigo config={CONFIG} />;
}
