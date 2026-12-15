// Copie 6e (4h) de `src/entrainement/6e-6h/App6gen53.tsx` (64gen95, « Variables aléatoires et lois de probabilités », chantier GÉNÉRATEURS B du 15/12/2026).
import type { ExerciceLoiPoisson } from "./generateurs64/loiPoisson64/core6e/loiPoisson.types";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceLoiPoisson } from "./generateurs64/loiPoisson64/generateurs6e/loiPoisson";
import type { PhaseLoiPoisson } from "./generateurs64/loiPoisson64/moteur6e/typesLoiPoisson";
import { DEFINITION_6GEN53, attentesLoiPoisson } from "./generateurs64/loiPoisson64/moteur6e/verificationLoiPoisson";
import { FORMAT_6GEN53 } from "./generateurs64/loiPoisson64/ui6e/formatLoiPoisson";
import { AppCombinatoire64 } from "./commun64/AppCombinatoire64";
import { phasesPourExercice } from "./generateurs64/loiPoisson64/moteur6e/typesLoiPoisson";
import { correctionDetailleeLoiPoisson } from "./generateurs64/loiPoisson64/generateurs6e/loiPoisson/corrigeDetaille";
import { corrigeDeLEcran } from "../6e-6h/ui6e/corrigeCombinatoire";
import { CorrigeDetailleEcran } from "../components/CorrigeDetailleEcran";
import type { ConfigAppCombinatoire } from "./commun64/AppCombinatoire64";
import { casParticulierFacultatif } from "../export/casParticulierFacultatif";
import { profilLoiPoisson } from "./generateurs64/loiPoisson64/generateurs6e/loiPoisson/exportEvaluation";

/**
 * `64gen95` — Loi de Poisson, COMPLÉMENT du chapitre (6e (4h), « Pour aller plus loin », ex. 34–43), copie de `6gen53` (familles A et B gardées). Socle commun du ch. 7
 * (`AppCombinatoire`, audit du ch. 8, lot B). Famille A : 3 puces tant que le verdict n'est pas jugé
 * (oui : 3 écrans, non : 2 — le nombre réel trahirait le verdict).
 */
const CONFIG: ConfigAppCombinatoire<ExerciceLoiPoisson, PhaseLoiPoisson> = {
  id: "64gen95",
  titre: "Loi de Poisson (complément)",
  sousTitre: "Variables aléatoires et lois de probabilités",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceLoiPoisson,
  genererVariante: construireAvecVarianteId,
  // Tirages NEUFS sans cas particulier (« cas particulier facultatif partout », 10/12/2026).
  casParticulier: casParticulierFacultatif("64gen95", profilLoiPoisson),
  definition: DEFINITION_6GEN53,
  attentes: attentesLoiPoisson,
  format: FORMAT_6GEN53,
  pucesAvantPremierEcran: (e) => (e.famille === "A" ? 3 : null),
  // Corrigé « comme au tableau » de l'écran (lot E) : même source que le papier, une lettre par écran.
  corrigeDetaille: (e, p) => <CorrigeDetailleEcran etapes={corrigeDeLEcran(correctionDetailleeLoiPoisson(e), phasesPourExercice(e), p)} />,
};

export function App64gen95() {
  return <AppCombinatoire64 config={CONFIG} />;
}
