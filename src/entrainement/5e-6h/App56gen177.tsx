import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { PhaseDetective } from "./generateurs56/communDetective56";
import type { ExerciceDC } from "./generateurs56/detectiveContinuite";
import { CATALOGUE_VARIANTES, construireAvecVariante, genererExerciceDC } from "./generateurs56/detectiveContinuite";
import { DEFINITION_DC } from "./generateurs56/detectiveContinuite/definition";

/**
 * `56gen177` — « Détective d'erreurs : continuité » (5e (6h), « Continuité », fin du point 5, processus 3 TRANSFÉRER).
 * Copie numérotée d'un élève fictif, une ligne fausse : la ligne (choix fermé), l'erreur (quatre descriptions), la
 * correction (champ(s) : 3 tentatives ; conclusion : choix fermé). `?code=` : mêmes fonctions que l'adaptateur papier.
 */
const CONFIG: ConfigAppEcrans<ExerciceDC, PhaseDetective> = {
  id: "56gen177",
  titre: "Détective d'erreurs : continuité",
  definition: DEFINITION_DC,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceDC,
  genererVariante: construireAvecVariante,
  sousTitre: "Continuité",
  eyebrow: "5e (6h) — Entraînement",
};

export function App56gen177() {
  return <AppEcransTrigo config={CONFIG} />;
}
