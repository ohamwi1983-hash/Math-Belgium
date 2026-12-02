// Copie 5e (6h) de `5e-4h/App5gen57.tsx` (56gen41 ← 5gen57, chantier D2 du 02/12/2026) — copiée pour que les deux années puissent diverger.
import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceRelevesSinusoide } from "./generateurs56/relevesSinusoide/core/relevesSinusoide";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceRelevesSinusoide } from "./generateurs56/relevesSinusoide";
import type { IdVarianteReleves } from "./generateurs56/relevesSinusoide";
import { DEFINITION_RELEVES_SINUSOIDE } from "./generateurs56/relevesSinusoide/ui/definitionRelevesSinusoide";
import type { PhaseReleves } from "./generateurs56/relevesSinusoide/ui/formatRelevesSinusoide";

/**
 * `5gen57` — « Modéliser des relevés réels par une sinusoïde » (5e ch. 2, § 8, processus 3
 * TRANSFÉRER, calculatrice indispensable). Marée, durée du jour ou températures mensuelles : lire
 * max, min et T, calculer A, b, ω, puis φ par le maximum, prévoir une valeur, calculer la durée
 * au-dessus d'un seuil. `?code=` : mêmes fonctions que l'adaptateur papier.
 */
const CONFIG: ConfigAppEcrans<ExerciceRelevesSinusoide, PhaseReleves> = {
  id: "5gen57",
  titre: "Modéliser des relevés réels par une sinusoïde",
  definition: DEFINITION_RELEVES_SINUSOIDE,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceRelevesSinusoide,
  genererVariante: (id) => construireAvecVarianteId(id as IdVarianteReleves),
};

export function App56gen41() {
  return <AppEcransTrigo config={CONFIG} />;
}
