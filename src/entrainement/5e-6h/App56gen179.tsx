import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { PhaseDetective } from "./generateurs56/communDetective56";
import type { ExerciceDO } from "./generateurs56/detectiveOrthogonalite";
import { CATALOGUE_VARIANTES, construireAvecVariante, genererExerciceDO } from "./generateurs56/detectiveOrthogonalite";
import { DEFINITION_DO } from "./generateurs56/detectiveOrthogonalite/definition";

/**
 * `56gen179` — « Détective d'erreurs : orthogonalité dans l'espace » (5e (6h), « Orthogonalité dans l'espace », fin du point 7, processus 3 TRANSFÉRER).
 * Copie numérotée d'un élève fictif, une ligne fausse : la ligne (choix fermé), l'erreur (quatre descriptions), la
 * correction (droite ou plan désigné sur la figure, distance exacte : 3 tentatives ; conclusion : choix fermé). `?code=` : mêmes fonctions que l'adaptateur papier.
 */
const CONFIG: ConfigAppEcrans<ExerciceDO, PhaseDetective> = {
  id: "56gen179",
  titre: "Détective d'erreurs : orthogonalité dans l'espace",
  definition: DEFINITION_DO,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceDO,
  genererVariante: construireAvecVariante,
  sousTitre: "Orthogonalité dans l'espace",
  eyebrow: "5e (6h) — Entraînement",
  largeurFigure: 400,
};

export function App56gen179() {
  return <AppEcransTrigo config={CONFIG} />;
}
