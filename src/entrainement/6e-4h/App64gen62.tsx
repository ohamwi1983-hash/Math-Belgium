// Copie 6e (4h) de `6e-6h/App64gen62.tsx` (64gen62 ← 6gen162, « Probabilité », chantier GÉNÉRATEURS A du chapitre 5, 14/12/2026) — copiée pour que les deux années puissent diverger.
import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceProbaGeo, PhaseProbaGeo } from "../6e-6h/core6e/probabilitesGeometriques";
import { CATALOGUE_VARIANTES, construireAvecVariante, genererExerciceProbaGeo } from "./generateurs64/probabilitesGeometriques64";
import { DEFINITION_PROBA_GEO } from "./generateurs64/probabilitesGeometriques64/ui/definitionProbabilitesGeometriques";
import { casParticulierFacultatif } from "../export/casParticulierFacultatif";
import { profilProbaGeo } from "./generateurs64/probabilitesGeometriques64/profil";

/**
 * `6gen162` — « Probabilités géométriques » (6e ch. 6, § 1, processus 2 APPLIQUER) : cible, carré et
 * disque inscrit, rectangle et quart de disque, point sur un segment, rendez-vous. Socle d'écrans
 * partagé (`AppEcransTrigo`) ; `?code=` : mêmes fonctions que l'adaptateur papier.
 */
const CONFIG: ConfigAppEcrans<ExerciceProbaGeo, PhaseProbaGeo> = {
  id: "64gen62",
  titre: "Probabilités géométriques",
  eyebrow: "6e (4h) — Entraînement",
  sousTitre: "Probabilité",
  definition: DEFINITION_PROBA_GEO,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceProbaGeo,
  genererVariante: construireAvecVariante,
  // Tirages neufs sans cas particulier (« cas particulier facultatif partout », 10/12/2026).
  casParticulier: casParticulierFacultatif("64gen62", profilProbaGeo),
  largeurFigure: 300,
};

export function App64gen62() {
  return <AppEcransTrigo config={CONFIG} />;
}
