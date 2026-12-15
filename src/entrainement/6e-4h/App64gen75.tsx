// Copie 6e (4h) de `6e-6h/App6gen44.tsx` (64gen75 ← 6gen44, « Analyse combinatoire », chantier GÉNÉRATEURS A du chapitre 6, 14/12/2026) — copiée pour que les deux années puissent diverger.
import type { ExerciceDenombrementCombine } from "./generateurs64/selectionsContraintes64/core/denombrementCombine.types";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceDenombrementCombine } from "./generateurs64/selectionsContraintes64";
import type { IdVarianteDenombrementCombine } from "./generateurs64/selectionsContraintes64";
import type { PhaseDenombrementCombine } from "./generateurs64/selectionsContraintes64/moteur/typesDenombrementCombine";
import { phasesPourExercice } from "./generateurs64/selectionsContraintes64/moteur/typesDenombrementCombine";
import { correctionDetailleeDenombrementCombine } from "./generateurs64/selectionsContraintes64/corrigeDetaille";
import { corrigeDeLEcran } from "../6e-6h/ui6e/corrigeCombinatoire";
import { CorrigeDetailleEcran } from "../components/CorrigeDetailleEcran";
import { DEFINITION_6GEN44, attentesDenombrementCombine } from "./generateurs64/selectionsContraintes64/moteur/verificationDenombrementCombine";
import { FORMAT_6GEN44 } from "./generateurs64/selectionsContraintes64/ui/formatDenombrementCombine";
import { AppCombinatoire64 } from "./commun64/AppCombinatoire64";
import type { ConfigAppCombinatoire } from "./commun64/AppCombinatoire64";
import { casParticulierFacultatif } from "../export/casParticulierFacultatif";
import { profilDenombrementCombine } from "./generateurs64/selectionsContraintes64/exportEvaluation";

/**
 * `64gen75` (copie 6e (4h) de `6gen44`) — Sélections avec contraintes (« Analyse combinatoire », point `combinaisons`,
 * processus 2 APPLIQUER) : groupes nommés, et ⁄ ou ⁄ rôle à part ⁄ un seul choix, deux personnes (jamais ensemble,
 * ensemble ou pas du tout) ; sans combinaisons avec répétition ni anagrammes (voir `generateurs64/selectionsContraintes64`).
 * Socle commun du chapitre (`AppCombinatoire`) : `?code=`, illisible gratuit, choix fermés seuls sur
 * leur écran à une tentative, aides à deux niveaux, explication après échec.
 */
const CONFIG: ConfigAppCombinatoire<ExerciceDenombrementCombine, PhaseDenombrementCombine> = {
  id: "64gen75",
  titre: "Sélections avec contraintes",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceDenombrementCombine,
  genererVariante: (id) => construireAvecVarianteId(id as IdVarianteDenombrementCombine),
  // Tirages neufs sans cas particulier (« cas particulier facultatif partout », 10/12/2026).
  casParticulier: casParticulierFacultatif("64gen75", profilDenombrementCombine),
  definition: DEFINITION_6GEN44,
  attentes: attentesDenombrementCombine,
  format: FORMAT_6GEN44,
  corrigeDetaille: (e, p) => <CorrigeDetailleEcran etapes={corrigeDeLEcran(correctionDetailleeDenombrementCombine(e), phasesPourExercice(e), p)} />,
};

export function App64gen75() {
  return <AppCombinatoire64 config={CONFIG} />;
}
