// Copie 6e (4h) de `src/entrainement/6e-6h/App6gen122.tsx` (64gen96, « Variables aléatoires et lois de probabilités », chantier GÉNÉRATEURS B du 15/12/2026).
import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import { BoutonTablePhi } from "../components/BoutonTablePhi";
import type { ExerciceDVA } from "./generateurs64/detectiveLois64/core6e/detectiveVariablesAleatoires";
import { CATALOGUE_VARIANTES, construireAvecVariante, genererExerciceDVA } from "./generateurs64/detectiveLois64/generateurs6e/detectiveVariablesAleatoires";
import { DEFINITION_DVA } from "./generateurs64/detectiveLois64/ui6e/formatDetectiveVariablesAleatoires";
import type { PhaseDVA } from "./generateurs64/detectiveLois64/ui6e/formatDetectiveVariablesAleatoires";

/**
 * `64gen96` — copie 6e (4h) de `6gen122` — « Détective d'erreurs : variables aléatoires » (6e ch. 8, fin du chapitre, processus 3
 * TRANSFÉRER). Copie numérotée d'un élève fictif, une ligne fausse : la ligne (choix jugé), l'erreur
 * (4 descriptions, choix jugé), la correction (3 tentatives). Table de Φ consultable (toutes copies).
 * `?code=` : mêmes fonctions que `generateurs6e/detectiveVariablesAleatoires/exportEvaluation.ts`.
 */
const CONFIG: ConfigAppEcrans<ExerciceDVA, PhaseDVA> = {
  id: "64gen96",
  titre: "Détective d'erreurs : variables aléatoires",
  eyebrow: "6e (4h) — Entraînement",
  sousTitre: "Variables aléatoires et lois de probabilités",
  definition: DEFINITION_DVA,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceDVA,
  genererVariante: construireAvecVariante,
};

export function App64gen96() {
  return (
    <>
      <AppEcransTrigo config={CONFIG} />
      <BoutonTablePhi />
    </>
  );
}
