import { AppEcransTrigo } from "./components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "./components5e/AppEcransTrigo";
import type { ExerciceComposeePoint } from "./core5e/composeePoint";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceComposeePoint } from "./generateurs5e/composeePoint";
import { DEFINITION_COMPOSEE_POINT } from "./ui5e/definitionComposeePoint";
import type { PhaseComposeePoint } from "./ui5e/formatComposeePoint";
import { casParticulierFacultatif } from "../export/casParticulierFacultatif";
import { profilComposeePoint } from "./generateurs5e/composeePoint/exportEvaluation";

/** Tirages NEUFS sans cas particulier (« cas particulier facultatif partout », 10/12/2026) ; un `?code=` rejoue sa graine telle quelle. */
const CAS = casParticulierFacultatif("5gen60", profilComposeePoint);

/**
 * `5gen60` — « Composée en un point » (5e ch. 1, § 2, processus 2 APPLIQUER). Deux écrans : la
 * fonction appliquée d'abord et la valeur intermédiaire ; l'existence et la valeur exacte sur le même
 * écran (« N'existe pas » / « Existe », comme 5gen4 ; verdict « n'existe pas » ≈ 40 %, deux écrans dans les
 * deux cas). `?code=` : mêmes fonctions que `generateurs5e/composeePoint/exportEvaluation.ts`.
 */
const CONFIG: ConfigAppEcrans<ExerciceComposeePoint, PhaseComposeePoint> = {
  id: "5gen60",
  titre: "Composée en un point",
  definition: DEFINITION_COMPOSEE_POINT,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceComposeePoint,
  casParticulier: CAS,
  genererVariante: construireAvecVarianteId,
  nombrePuces: 2,
  sousTitre: "Chapitre 1 — Fonctions : rappels et compléments",
};

export function App5gen60() {
  return <AppEcransTrigo config={CONFIG} />;
}
