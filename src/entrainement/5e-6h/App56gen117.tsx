// Copie 5e (6h) de `5e-4h/App5gen81.tsx` (56gen117 ← 5gen81, chapitre « Statistique à deux variables » du 08/12/2026) — copiée pour que les deux années puissent diverger.
import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceDetectiveStat } from "./generateurs56/detectiveStatistique/core/detectiveStatistique";
import { CATALOGUE_VARIANTES, construireAvecVariante, genererExerciceDetectiveStat } from "./generateurs56/detectiveStatistique";
import { DEFINITION_DETECTIVE_STATISTIQUE } from "./generateurs56/detectiveStatistique/ui/definitionDetectiveStatistique";
import type { PhaseDetectiveStat } from "./generateurs56/detectiveStatistique/ui/formatDetectiveStatistique";

/**
 * `5gen81` — « Détective d'erreurs : statistique à deux variables » (5e ch. 6, fin du chapitre,
 * processus 3 TRANSFÉRER). Copie numérotée d'un élève fictif, une ligne fausse : la ligne (choix
 * fermé), l'erreur (4 descriptions, choix fermé), la correction (droite, point moyen ou r : 3
 * tentatives ; conclusion : choix fermé). `?code=` : mêmes fonctions que
 * `generateurs5e/detectiveStatistique/exportEvaluation.ts`.
 */
const CONFIG: ConfigAppEcrans<ExerciceDetectiveStat, PhaseDetectiveStat> = {
  id: "56gen117",
  titre: "Détective d'erreurs : statistique à deux variables",
  definition: DEFINITION_DETECTIVE_STATISTIQUE,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceDetectiveStat,
  genererVariante: construireAvecVariante,
  sousTitre: "Statistique à deux variables",
  eyebrow: "5e (6h) — Entraînement",
};

export function App56gen117() {
  return <AppEcransTrigo config={CONFIG} />;
}
