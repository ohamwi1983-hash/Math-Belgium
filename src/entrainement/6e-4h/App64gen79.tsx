// Copie 6e (4h) de `src/entrainement/6e-6h/App6gen109.tsx` (64gen79, « Analyse combinatoire », chantier GÉNÉRATEURS B du 14/12/2026).
import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceDetectiveCombi } from "./generateurs64/detectiveCombinatoire64/core6e/detectiveCombinatoire";
import { CATALOGUE_VARIANTES, construireAvecVariante, genererExerciceDetectiveCombi } from "./generateurs64/detectiveCombinatoire64/generateurs6e/detectiveCombinatoire";
import { DEFINITION_DETECTIVE_COMBI } from "./generateurs64/detectiveCombinatoire64/ui6e/formatDetectiveCombinatoire";
import type { PhaseDetectiveCombi } from "./generateurs64/detectiveCombinatoire64/ui6e/formatDetectiveCombinatoire";

/**
 * `64gen79` — « Détective d'erreurs : analyse combinatoire » (6e (4h), copie de `6gen109` réduite aux erreurs possibles
 * en matière 4h : ordre, cas possibles, base ⁄ exposant, « − 1 » des anagrammes, lettres répétées ; processus 3
 * TRANSFÉRER). Copie numérotée d'un élève fictif, une ligne fausse : la ligne (choix fermé jugé),
 * l'erreur (4 descriptions, choix fermé jugé), la correction (nombre ou probabilité exacte, 3 tentatives).
 * `?code=` : mêmes fonctions que `generateurs6e/detectiveCombinatoire/exportEvaluation.ts`.
 */
const CONFIG: ConfigAppEcrans<ExerciceDetectiveCombi, PhaseDetectiveCombi> = {
  id: "64gen79",
  titre: "Détective d'erreurs : analyse combinatoire",
  eyebrow: "6e (4h) — Entraînement",
  sousTitre: "Analyse combinatoire",
  definition: DEFINITION_DETECTIVE_COMBI,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceDetectiveCombi,
  genererVariante: construireAvecVariante,
};

export function App64gen79() {
  return <AppEcransTrigo config={CONFIG} />;
}
