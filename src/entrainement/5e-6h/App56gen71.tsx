import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceComposee } from "./generateurs56/limiteComposee";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceComposee } from "./generateurs56/limiteComposee";
import { DEFINITION_COMPOSEE } from "./generateurs56/limiteComposee/definition";
import type { PhaseComposee } from "./generateurs56/limiteComposee/format";
import { casParticulierFacultatif } from "../export/casParticulierFacultatif";
import { profilComposee } from "./generateurs56/limiteComposee/exportEvaluation";

/** Tirages NEUFS sans cas particulier (« cas particulier facultatif partout », 10/12/2026) ; un `?code=` rejoue sa graine telle quelle. */
const CAS = casParticulierFacultatif("56gen71", profilComposee);

/**
 * `56gen71` — « Limite d'une fonction composée » (5e (6h), « Limites et asymptotes », point 7, processus 2
 * APPLIQUER). Trois écrans selon la variante : décomposer, limite de u, limite de h ; ou limites de u des deux côtés,
 * côté où h existe, limite ; ou limite de f, hypothèses du théorème, limite de la composée. Socle d'écrans partagé
 * (`AppEcransTrigo`) ; `?code=` : mêmes fonctions que l'adaptateur papier.
 */
const CONFIG: ConfigAppEcrans<ExerciceComposee, PhaseComposee> = {
  id: "56gen71",
  titre: "Limite d'une fonction composée",
  eyebrow: "5e (6h) — Entraînement",
  sousTitre: "Limites et asymptotes",
  definition: DEFINITION_COMPOSEE,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceComposee,
  casParticulier: CAS,
  genererVariante: construireAvecVarianteId,
};

export function App56gen71() {
  return <AppEcransTrigo config={CONFIG} />;
}
