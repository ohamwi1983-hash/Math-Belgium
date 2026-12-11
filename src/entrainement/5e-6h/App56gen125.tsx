import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceIC } from "./generateurs56/inequationsCercle";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceIC } from "./generateurs56/inequationsCercle";
import { DEFINITION_IC } from "./generateurs56/inequationsCercle/definition";
import type { PhaseIC } from "./generateurs56/inequationsCercle/format";
import { NOMBRE_PUCES } from "./generateurs56/inequationsCercle/format";
import { casParticulierFacultatif } from "../export/casParticulierFacultatif";
import { profilInequationsCercle } from "./generateurs56/inequationsCercle/exportEvaluation";

/** Tirages NEUFS sans cas particulier (« cas particulier facultatif partout », 10/12/2026) ; un `?code=` rejoue sa graine telle quelle. */
const CAS = casParticulierFacultatif("56gen125", profilInequationsCercle);

/**
 * `56gen125` — « Inéquations sur le cercle » (5e (6h), « Équations et inéquations trigonométriques », point 7 ; manuel :
 * synthèse 11, exercice 8). Socle d'écrans partagé (`AppEcransTrigo`) ; puces fixes à quatre (le nombre d'écrans ne trahit
 * pas la nature de l'ensemble des solutions) ; `?code=` : mêmes fonctions que l'adaptateur papier.
 */
const CONFIG: ConfigAppEcrans<ExerciceIC, PhaseIC> = {
  id: "56gen125",
  titre: "Inéquations sur le cercle",
  eyebrow: "5e (6h) — Entraînement",
  sousTitre: "Équations et inéquations trigonométriques",
  definition: DEFINITION_IC,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceIC,
  casParticulier: CAS,
  genererVariante: construireAvecVarianteId,
  nombrePuces: NOMBRE_PUCES,
};

export function App56gen125() {
  return <AppEcransTrigo config={CONFIG} />;
}
