import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceEF } from "./generateurs56/equationsFormules";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceEF } from "./generateurs56/equationsFormules";
import { DEFINITION_EF } from "./generateurs56/equationsFormules/definition";
import type { PhaseEF } from "./generateurs56/equationsFormules/format";
import { casParticulierFacultatif } from "../export/casParticulierFacultatif";
import { profilEquationsFormules } from "./generateurs56/equationsFormules/exportEvaluation";

/** Tirages NEUFS sans cas particulier (« cas particulier facultatif partout », 10/12/2026) ; un `?code=` rejoue sa graine telle quelle. */
const CAS = casParticulierFacultatif("56gen123", profilEquationsFormules);

/**
 * `56gen123` — « Équations avec formules » (5e (6h), « Équations et inéquations trigonométriques », point 5 ; manuel :
 * synthèses 7 à 9, exercice 7). Socle d'écrans partagé (`AppEcransTrigo`) ; `?code=` : mêmes fonctions que l'adaptateur.
 */
const CONFIG: ConfigAppEcrans<ExerciceEF, PhaseEF> = {
  id: "56gen123",
  titre: "Équations avec formules",
  eyebrow: "5e (6h) — Entraînement",
  sousTitre: "Équations et inéquations trigonométriques",
  definition: DEFINITION_EF,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceEF,
  casParticulier: CAS,
  genererVariante: construireAvecVarianteId,
};

export function App56gen123() {
  return <AppEcransTrigo config={CONFIG} />;
}
