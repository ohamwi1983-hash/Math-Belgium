// Copie 5e (6h) de `5e-4h/App5gen54.tsx` (56gen38 ← 5gen54, chantier D2 du 02/12/2026) — copiée pour que les deux années puissent diverger.
import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExercicePhiHorsExtremum } from "./generateurs56/phiHorsExtremum/core/phiHorsExtremum";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExercicePhiHorsExtremum } from "./generateurs56/phiHorsExtremum";
import type { IdVariantePhi } from "./generateurs56/phiHorsExtremum";
import { DEFINITION_PHI_HORS_EXTREMUM } from "./generateurs56/phiHorsExtremum/ui/definitionPhiHorsExtremum";
import type { PhasePhi } from "./generateurs56/phiHorsExtremum/ui/formatPhiHorsExtremum";

/**
 * `5gen54` — « Choisir φ quand le départ n'est pas un extremum » (5e ch. 2, § 8, processus 2
 * APPLIQUER). Cinq écrans : A, b et ω ; sin φ ; les deux candidats de ]−π ; π] ; le sens de
 * variation tranche (choix fermé, une tentative) ; premier maximum (vérification du modèle).
 * `?code=` : mêmes fonctions de génération que `generateurs5e/phiHorsExtremum/exportEvaluation.ts`.
 */
const CONFIG: ConfigAppEcrans<ExercicePhiHorsExtremum, PhasePhi> = {
  id: "5gen54",
  titre: "Choisir φ quand le départ n'est pas un extremum",
  definition: DEFINITION_PHI_HORS_EXTREMUM,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExercicePhiHorsExtremum,
  genererVariante: (id) => construireAvecVarianteId(id as IdVariantePhi),
};

export function App56gen38() {
  return <AppEcransTrigo config={CONFIG} />;
}
