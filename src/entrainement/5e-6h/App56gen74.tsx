import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceIrrationnelle } from "./generateurs56/asymptotesIrrationnelles";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceIrrationnelle } from "./generateurs56/asymptotesIrrationnelles";
import { DEFINITION_IRRATIONNELLE_ECRAN } from "./generateurs56/asymptotesIrrationnelles/ecran";
import type { PhaseIrrationnelle } from "./generateurs56/asymptotesIrrationnelles/format";
import { casParticulierFacultatif } from "../export/casParticulierFacultatif";
import { profilIrrationnelle } from "./generateurs56/asymptotesIrrationnelles/exportEvaluation";

/** Tirages NEUFS sans cas particulier (« cas particulier facultatif partout », 10/12/2026) ; un `?code=` rejoue sa graine telle quelle. */
const CAS = casParticulierFacultatif("56gen74", profilIrrationnelle);

/**
 * `56gen74` — « Asymptotes d'une fonction irrationnelle » (5e (6h), « Limites et asymptotes », point 13, processus 2
 * APPLIQUER ; manuel : synthèse 22, exercices 19 et 20). Socle d'écrans partagé (`AppEcransTrigo`) ; `?code=` : mêmes
 * fonctions que l'adaptateur papier.
 */
const CONFIG: ConfigAppEcrans<ExerciceIrrationnelle, PhaseIrrationnelle> = {
  id: "56gen74",
  titre: "Asymptotes d'une fonction irrationnelle",
  eyebrow: "5e (6h) — Entraînement",
  sousTitre: "Limites et asymptotes",
  definition: DEFINITION_IRRATIONNELLE_ECRAN,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceIrrationnelle,
  casParticulier: CAS,
  genererVariante: construireAvecVarianteId,
};

export function App56gen74() {
  return <AppEcransTrigo config={CONFIG} />;
}
