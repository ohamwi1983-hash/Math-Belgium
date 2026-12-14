// Copie 6e (4h) de `src/entrainement/5e-6h/App56gen131.tsx` (64gen28 ← 56gen131, « Calcul vectoriel dans l'espace », chantier GÉNÉRATEURS A, 14/12/2026).
import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceCE } from "./generateurs64/coordonneesEspace";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceCE } from "./generateurs64/coordonneesEspace";
import { DEFINITION_CE } from "./generateurs64/coordonneesEspace/definition";

/**
 * `64gen28` — « Coordonnées d'un point de l'espace » (6e (4h), « Calcul vectoriel dans l'espace » ; repère orthonormé, distance à l'origine, milieu, distance ; manuel 4h : ex. 1, 6 a–b, 12). Copie séparée de `56gen131` (5e (6h)) :
 * mêmes écrans (socle `AppEcransTrigo`, étapes en données importées de `5e-6h/generateurs56/communVectorielle/`), familles
 * réduites au manuel 4h (voir l'en-tête de `generateurs64/coordonneesEspace/index.ts`). `?code=` : mêmes fonctions que l'adaptateur papier.
 */
const CONFIG: ConfigAppEcrans<ExerciceCE, string> = {
  id: "64gen28",
  titre: "Coordonnées d'un point de l'espace",
  eyebrow: "6e (4h) — Entraînement",
  sousTitre: "Calcul vectoriel dans l'espace",
  definition: DEFINITION_CE,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceCE,
  genererVariante: construireAvecVarianteId,
  largeurFigure: 400,
  figureToujoursVisible: true,
};

export function App64gen28() {
  return <AppEcransTrigo config={CONFIG} />;
}
