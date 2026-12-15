// Copie 6e (4h) de `6e-6h/App6gen43.tsx` (64gen70 ← 6gen43, « Analyse combinatoire », chantier GÉNÉRATEURS A du chapitre 6, 14/12/2026) — copiée pour que les deux années puissent diverger.
import type { ExerciceDenombrementFondamental } from "./generateurs64/denombrementFondamental64/core/denombrementFondamental.types";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceDenombrementFondamental } from "./generateurs64/denombrementFondamental64";
import type { IdVarianteDenombrementFondamental } from "./generateurs64/denombrementFondamental64";
import type { PhaseDenombrementFondamental } from "./generateurs64/denombrementFondamental64/moteur/typesDenombrementFondamental";
import { phasesPourExercice } from "./generateurs64/denombrementFondamental64/moteur/typesDenombrementFondamental";
import { correctionDetailleeDenombrementFondamental } from "./generateurs64/denombrementFondamental64/corrigeDetaille";
import { corrigeDeLEcran } from "../6e-6h/ui6e/corrigeCombinatoire";
import { CorrigeDetailleEcran } from "../components/CorrigeDetailleEcran";
import { DEFINITION_6GEN43, attentesDenombrementFondamental } from "./generateurs64/denombrementFondamental64/moteur/verificationDenombrementFondamental";
import { FORMAT_6GEN43 } from "./generateurs64/denombrementFondamental64/ui/formatDenombrementFondamental";
import { AppCombinatoire64 } from "./commun64/AppCombinatoire64";
import type { ConfigAppCombinatoire } from "./commun64/AppCombinatoire64";

/**
 * `64gen70` (copie 6e (4h) de `6gen43`) — Dénombrement fondamental et arrangements (« Analyse combinatoire », processus 2
 * APPLIQUER) : familles A (cases), B (diagonales), C (Pₙ, Aₙᵖ, Bₙᵖ, Cₙᵖ), D (blocs) ; sans « deux chiffres », « trouver n »
 * ni permutations circulaires (voir `generateurs64/denombrementFondamental64/index.ts`).
 * Socle du chapitre (`AppCombinatoire64`, copie 4h de l'en-tête) : `?code=`, illisible gratuit, choix fermés seuls sur
 * leur écran à une tentative, aides à deux niveaux, explication après échec.
 */
const CONFIG: ConfigAppCombinatoire<ExerciceDenombrementFondamental, PhaseDenombrementFondamental> = {
  id: "64gen70",
  titre: "Dénombrement fondamental et arrangements",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceDenombrementFondamental,
  genererVariante: (id) => construireAvecVarianteId(id as IdVarianteDenombrementFondamental),
  definition: DEFINITION_6GEN43,
  attentes: attentesDenombrementFondamental,
  format: FORMAT_6GEN43,
  corrigeDetaille: (e, p) => <CorrigeDetailleEcran etapes={corrigeDeLEcran(correctionDetailleeDenombrementFondamental(e), phasesPourExercice(e), p)} />,
};

export function App64gen70() {
  return <AppCombinatoire64 config={CONFIG} />;
}
