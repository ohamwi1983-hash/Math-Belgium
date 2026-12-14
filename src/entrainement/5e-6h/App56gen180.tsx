import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { PhaseDetective } from "./generateurs56/communDetective56";
import type { ExerciceDV } from "./generateurs56/detectiveVectorielle";
import { CATALOGUE_VARIANTES, construireAvecVariante, genererExerciceDV } from "./generateurs56/detectiveVectorielle";
import { DEFINITION_DV } from "./generateurs56/detectiveVectorielle/definition";

/**
 * `56gen180` — « Détective d'erreurs : géométrie vectorielle » (5e (6h), « Géométrie vectorielle du plan et de l'espace », fin du point 17, processus 3 TRANSFÉRER).
 * Copie numérotée d'un élève fictif, une ligne fausse : la ligne (choix fermé), l'erreur (quatre descriptions), la
 * correction (champ(s) : 3 tentatives ; conclusion : choix fermé). `?code=` : mêmes fonctions que l'adaptateur papier.
 */
const CONFIG: ConfigAppEcrans<ExerciceDV, PhaseDetective> = {
  id: "56gen180",
  titre: "Détective d'erreurs : géométrie vectorielle",
  definition: DEFINITION_DV,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceDV,
  genererVariante: construireAvecVariante,
  sousTitre: "Géométrie vectorielle du plan et de l'espace",
  eyebrow: "5e (6h) — Entraînement",
};

export function App56gen180() {
  return <AppEcransTrigo config={CONFIG} />;
}
