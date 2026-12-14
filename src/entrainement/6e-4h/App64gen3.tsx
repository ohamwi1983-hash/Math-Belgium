// Copie 6e (4h) de `6e-6h/App6gen148.tsx` (64gen3 ← 6gen148, chantier GÉNÉRATEURS A du 14/12/2026) — copiée pour que les deux années puissent diverger.
import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceLireCourbeExpo, VarianteLireCourbeExpo } from "./generateurs64/lireCourbeExponentielle/core/lireCourbeExponentielle";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceLireCourbeExpo } from "./generateurs64/lireCourbeExponentielle";
import { DEFINITION_LIRE_COURBE_EXPO } from "./generateurs64/lireCourbeExponentielle/ui/definitionLireCourbeExponentielle";
import type { PhaseLireCourbeExpo } from "./generateurs64/lireCourbeExponentielle/ui/formatLireCourbeExponentielle";
import { casParticulierFacultatif } from "../export/casParticulierFacultatif";
import { profilLireCourbeExpo } from "./generateurs64/lireCourbeExponentielle/profil";

/**
 * `64gen3` (copie 6e (4h) de `6gen148`, ex. 2, 4 c, 5 et 9 du manuel 4h, deux variantes gardées) — « Lire une courbe
 * exponentielle y = k·aˣ + c » (processus 2
 * APPLIQUER). Asymptote, k par f(0), a par le rapport des écarts à l'asymptote, expression. Socle
 * d'écrans partagé avec 5gen54–57 (`AppEcransTrigo` : `?code=` avec les mêmes fonctions que
 * l'adaptateur papier, `SelecteurVarianteDev`, illisible sans tentative, aides à deux niveaux).
 */
const CONFIG: ConfigAppEcrans<ExerciceLireCourbeExpo, PhaseLireCourbeExpo> = {
  id: "64gen3",
  titre: "Lire une courbe exponentielle",
  eyebrow: "6e (4h) — Entraînement",
  sousTitre: "Fonctions exponentielles et logarithmes",
  definition: DEFINITION_LIRE_COURBE_EXPO,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceLireCourbeExpo,
  genererVariante: (id) => construireAvecVarianteId(id as VarianteLireCourbeExpo),
  // Tirages neufs sans cas particulier (« cas particulier facultatif partout », 10/12/2026).
  casParticulier: casParticulierFacultatif("64gen3", profilLireCourbeExpo),
  largeurFigure: 420,
};

export function App64gen3() {
  return <AppEcransTrigo config={CONFIG} />;
}
