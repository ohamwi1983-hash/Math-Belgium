import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { PhaseDetective } from "./generateurs56/communDetective56";
import type { ExerciceDT } from "./generateurs56/detectiveEquationsTrigo";
import { CATALOGUE_VARIANTES, construireAvecVariante, genererExerciceDT } from "./generateurs56/detectiveEquationsTrigo";
import { DEFINITION_DT } from "./generateurs56/detectiveEquationsTrigo/definition";

/**
 * `56gen178` — « Détective d'erreurs : équations trigonométriques » (5e (6h), « Équations et inéquations trigonométriques », fin du point 8, processus 3 TRANSFÉRER).
 * Copie numérotée d'un élève fictif, une ligne fausse : la ligne (choix fermé), l'erreur (quatre descriptions), la
 * correction (séries de solutions ou bornes de l'arc : 3 tentatives). `?code=` : mêmes fonctions que l'adaptateur papier.
 */
const CONFIG: ConfigAppEcrans<ExerciceDT, PhaseDetective> = {
  id: "56gen178",
  titre: "Détective d'erreurs : équations trigonométriques",
  definition: DEFINITION_DT,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceDT,
  genererVariante: construireAvecVariante,
  sousTitre: "Équations et inéquations trigonométriques",
  eyebrow: "5e (6h) — Entraînement",
};

export function App56gen178() {
  return <AppEcransTrigo config={CONFIG} />;
}
