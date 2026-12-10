// Copie 5e (6h) de `5e-4h/App5gen55.tsx` (56gen120 ← 5gen55, chapitre « Équations et inéquations trigonométriques » du 08/12/2026) — copiée pour que les deux années puissent diverger.
import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceInequationTrigo } from "./generateurs56/inequationsTrigo/core/inequationsTrigo";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceInequationTrigo } from "./generateurs56/inequationsTrigo";
import type { IdVarianteInequation } from "./generateurs56/inequationsTrigo";
import { DEFINITION_INEQUATIONS_TRIGO } from "./generateurs56/inequationsTrigo/ui/definitionInequationsTrigo";
import type { PhaseInequation } from "./generateurs56/inequationsTrigo/ui/formatInequationsTrigo";
import { casParticulierFacultatif } from "../export/casParticulierFacultatif";
import { profilInequationTrigo } from "./generateurs56/inequationsTrigo/profil";

/**
 * `5gen55` — « Inéquations trigonométriques » (5e ch. 2, § 8, processus 2 APPLIQUER). Résoudre dans
 * [0 ; 2π[ : isoler sin u ou cos u (symbole + m), lire l'arc au cercle, revenir à x (période divisée
 * par a), lister les intervalles de la fenêtre. Cas particulier (|m| > 1) : conclusion directe,
 * puces de structure fixe (quatre). `?code=` : mêmes fonctions que l'adaptateur papier.
 */
const CONFIG: ConfigAppEcrans<ExerciceInequationTrigo, PhaseInequation> = {
  id: "56gen120",
  titre: "Inéquations trigonométriques",
  eyebrow: "5e (6h) — Entraînement",
  sousTitre: "Équations et inéquations trigonométriques",
  definition: DEFINITION_INEQUATIONS_TRIGO,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceInequationTrigo,
  genererVariante: (id) => construireAvecVarianteId(id as IdVarianteInequation),
  // Tirages neufs sans cas particulier (« cas particulier facultatif partout », 10/12/2026).
  casParticulier: casParticulierFacultatif("56gen120", profilInequationTrigo),
  largeurFigure: 280,
  nombrePuces: 4,
};

export function App56gen120() {
  return <AppEcransTrigo config={CONFIG} />;
}
