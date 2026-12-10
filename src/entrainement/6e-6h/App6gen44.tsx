import type { ExerciceDenombrementCombine } from "./core6e/denombrementCombine.types";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceDenombrementCombine } from "./generateurs6e/denombrementCombine";
import type { IdVarianteDenombrementCombine } from "./generateurs6e/denombrementCombine";
import type { PhaseDenombrementCombine } from "./moteur6e/typesDenombrementCombine";
import { phasesPourExercice } from "./moteur6e/typesDenombrementCombine";
import { correctionDetailleeDenombrementCombine } from "./generateurs6e/denombrementCombine/corrigeDetaille";
import { corrigeDeLEcran } from "./ui6e/corrigeCombinatoire";
import { CorrigeDetailleEcran } from "../components/CorrigeDetailleEcran";
import { DEFINITION_6GEN44, attentesDenombrementCombine } from "./moteur6e/verificationDenombrementCombine";
import { FORMAT_6GEN44 } from "./ui6e/formatDenombrementCombine";
import { AppCombinatoire } from "./components6e/AppCombinatoire";
import type { ConfigAppCombinatoire } from "./components6e/AppCombinatoire";
import { casParticulierFacultatif } from "../export/casParticulierFacultatif";
import { profilDenombrementCombine } from "./generateurs6e/denombrementCombine/exportEvaluation";

/**
 * `6gen44` — Dénombrement combiné et sélections contraintes (6e ch. 7, § 2, processus 2 APPLIQUER).
 * Socle commun du chapitre (`AppCombinatoire`) : `?code=`, illisible gratuit, choix fermés seuls sur
 * leur écran à une tentative, aides à deux niveaux, explication après échec.
 */
const CONFIG: ConfigAppCombinatoire<ExerciceDenombrementCombine, PhaseDenombrementCombine> = {
  id: "6gen44",
  titre: "Dénombrement combiné et sélections contraintes",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceDenombrementCombine,
  genererVariante: (id) => construireAvecVarianteId(id as IdVarianteDenombrementCombine),
  // Tirages neufs sans cas particulier (« cas particulier facultatif partout », 10/12/2026).
  casParticulier: casParticulierFacultatif("6gen44", profilDenombrementCombine),
  definition: DEFINITION_6GEN44,
  attentes: attentesDenombrementCombine,
  format: FORMAT_6GEN44,
  corrigeDetaille: (e, p) => <CorrigeDetailleEcran etapes={corrigeDeLEcran(correctionDetailleeDenombrementCombine(e), phasesPourExercice(e), p)} />,
};

export function App6gen44() {
  return <AppCombinatoire config={CONFIG} />;
}
