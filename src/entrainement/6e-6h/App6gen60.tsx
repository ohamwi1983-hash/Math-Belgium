import { correctionDetailleeAireExcentriciteConique } from "./generateurs6e/aireExcentriciteConique/corrigeDetaille";
import { phasesPourExercice as phasesCorrige60 } from "./moteur6e/typesAireExcentriciteConique";
import { corrigeDeLEcran } from "./ui6e/corrigeCombinatoire";
import { CorrigeDetailleEcran } from "../components/CorrigeDetailleEcran";
import type { ExerciceAireExcentriciteConique } from "./core6e/aireExcentriciteConique.types";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceAireExcentriciteConique } from "./generateurs6e/aireExcentriciteConique";
import type { PhaseAireExcentriciteConique } from "./moteur6e/typesAireExcentriciteConique";
import { DEFINITION_6GEN60, attentesAireExcentriciteConique } from "./moteur6e/verificationAireExcentriciteConique";
import { FORMAT_6GEN60, figure6gen60 } from "./ui6e/formatAireExcentriciteConique";
import { AppCombinatoire } from "./components6e/AppCombinatoire";
import type { ConfigAppCombinatoire } from "./components6e/AppCombinatoire";
import { FigureLieux } from "./components6e/FigureLieux";
import { casParticulierFacultatif } from "../export/casParticulierFacultatif";
import { profilAireExcentriciteConique } from "./generateurs6e/aireExcentriciteConique/exportEvaluation";

/**
 * `6gen60` — Aire, rayons focaux et excentricité (6e ch. 10, § 3, processus 3 TRANSFÉRER ; audit, lots
 * B et C). Socle commun du 6e ch. 7 (`AppCombinatoire`). Figure : l'ellipse, ses foyers et le triangle
 * FPF′ (A) ; la configuration de la condition APRÈS l'excentricité (B : la forme de l'ellipse la
 * trahirait).
 */
const CONFIG: ConfigAppCombinatoire<ExerciceAireExcentriciteConique, PhaseAireExcentriciteConique> = {
  id: "6gen60",
  titre: "Aire, rayons focaux et excentricité",
  sousTitre: "Chapitre 10 — Les coniques",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceAireExcentriciteConique,
  genererVariante: construireAvecVarianteId,
  // Tirages neufs sans cas particulier (« cas particulier facultatif partout », 10/12/2026).
  casParticulier: casParticulierFacultatif("6gen60", profilAireExcentriciteConique),
  definition: DEFINITION_6GEN60,
  attentes: attentesAireExcentriciteConique,
  recapSepare: true,
  format: FORMAT_6GEN60,
  complement: (e, _p, closes) => {
    const svg = figure6gen60(e, closes);
    return svg ? <FigureLieux svg={svg} /> : null;
  },
  // Corrigé « comme au tableau » de l'écran (lot E) : même source que le papier, une lettre par écran.
  corrigeDetaille: (e, p) => <CorrigeDetailleEcran etapes={corrigeDeLEcran(correctionDetailleeAireExcentriciteConique(e), phasesCorrige60(e), p)} />,
};

export function App6gen60() {
  return <AppCombinatoire config={CONFIG} />;
}
