// Copie 6e (4h) de `src/entrainement/6e-6h/App6gen47.tsx` (64gen77, « Analyse combinatoire », chantier GÉNÉRATEURS B du 14/12/2026).
import type { ExerciceProbabiliteHypergeometrique } from "./generateurs64/probabilitesDenombrement64/core6e/probabiliteHypergeometrique.types";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceProbabiliteHypergeometrique } from "./generateurs64/probabilitesDenombrement64/generateurs6e/probabiliteHypergeometrique";
import type { IdVarianteProbabiliteHypergeometrique } from "./generateurs64/probabilitesDenombrement64/generateurs6e/probabiliteHypergeometrique";
import type { PhaseProbabiliteHypergeometrique } from "./generateurs64/probabilitesDenombrement64/moteur6e/typesProbabiliteHypergeometrique";
import { phasesPourExercice } from "./generateurs64/probabilitesDenombrement64/moteur6e/typesProbabiliteHypergeometrique";
import { correctionDetailleeProbabiliteHypergeometrique } from "./generateurs64/probabilitesDenombrement64/generateurs6e/probabiliteHypergeometrique/corrigeDetaille";
import { corrigeDeLEcran } from "../6e-6h/ui6e/corrigeCombinatoire";
import { CorrigeDetailleEcran } from "../components/CorrigeDetailleEcran";
import { DEFINITION_6GEN47, attentesProbabiliteHypergeometrique } from "./generateurs64/probabilitesDenombrement64/moteur6e/verificationProbabiliteHypergeometrique";
import { FORMAT_6GEN47 } from "./generateurs64/probabilitesDenombrement64/ui6e/formatProbabiliteHypergeometrique";
import { AppCombinatoire64 } from "./commun64/AppCombinatoireB64";
import type { ConfigAppCombinatoire64 } from "./commun64/AppCombinatoireB64";

/**
 * `64gen77` — Probabilités par dénombrement (6e (4h), « Analyse combinatoire », point « retour aux probabilités »,
 * processus 2 APPLIQUER), copie de `6gen47` réduite aux familles du manuel 4h : A (cas favorables ⁄ cas possibles comptés
 * avec des combinaisons — ex. 21, 23 a, 24, 26 a, 28, exploration 5) et B (tirages successifs sans remise : séquence, ordres,
 * composition — ex. 22). C (deux urnes indépendantes, loterie et bonus) retirée. Jamais le nom de la loi (6h).
 * Socle commun du chapitre (`AppCombinatoire`) : `?code=`, illisible gratuit, choix fermés seuls sur
 * leur écran à une tentative, aides à deux niveaux, explication après échec.
 */
const CONFIG: ConfigAppCombinatoire64<ExerciceProbabiliteHypergeometrique, PhaseProbabiliteHypergeometrique> = {
  id: "64gen77",
  titre: "Probabilités par dénombrement",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceProbabiliteHypergeometrique,
  genererVariante: (id) => construireAvecVarianteId(id as IdVarianteProbabiliteHypergeometrique),
  definition: DEFINITION_6GEN47,
  attentes: attentesProbabiliteHypergeometrique,
  format: FORMAT_6GEN47,
  corrigeDetaille: (e, p) => <CorrigeDetailleEcran etapes={corrigeDeLEcran(correctionDetailleeProbabiliteHypergeometrique(e), phasesPourExercice(e), p)} />,
};

export function App64gen77() {
  return <AppCombinatoire64 config={CONFIG} />;
}
