// Copie 5e (6h) de `5e-4h/App5gen73.tsx` (56gen84 ← 5gen73, chantier D1 « Dérivées et applications » du 07/12/2026) — copiée pour que les deux années puissent diverger.
import { useState } from "react";
import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import { genererAvecCode, lireCodeDepuisUrl } from "../export/codeExercice";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceLectureTangente } from "./generateurs56/lectureTangente/core/lectureTangente";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExercice56gen84Libre, genererExerciceLectureTangente } from "./generateurs56/lectureTangente";
import { DEFINITION_LECTURE_TANGENTE } from "./generateurs56/lectureTangente/ui/definitionLectureTangente";
import type { PhaseLectureTangente } from "./generateurs56/lectureTangente/ui/formatLectureTangente";
import { casParticulierFacultatif, tirerSansCasParticulier } from "../export/casParticulierFacultatif";
import { profilLectureTangente } from "./generateurs56/lectureTangente/exportEvaluation";

/** Tirages NEUFS sans cas particulier (« cas particulier facultatif partout », 10/12/2026) ; un `?code=` rejoue sa graine telle quelle. */
const CAS = casParticulierFacultatif("56gen84", profilLectureTangente);

/**
 * `5gen73` — « Lire f(a) et f′(a) sur un graphique » (5e ch. 5, § 1–2 et § 6, processus 1
 * CONNAÎTRE) : f(a) lu, f′(a) par Δy / Δx sur la tangente tracée, équation de la tangente,
 * comparaison des nombres dérivés en trois points ; variante inverse : tangente donnée par son
 * équation, choisir le graphique. Socle `AppEcransTrigo` ; `?code=` : mêmes fonctions que
 * `generateurs5e/lectureTangente/exportEvaluation.ts`.
 * 5e (6h) : variante `penteFine` (pente de t en tiers ou en quarts) ajoutée EN FIN de catalogue, mêmes écrans ;
 * l'appli la tire une fois sur quatre. Un `?code=` libre rejoue le tirage d'origine (celui de l'adaptateur papier).
 */
const CONFIG: ConfigAppEcrans<ExerciceLectureTangente, PhaseLectureTangente> = {
  id: "56gen84",
  titre: "Lire f(a) et f′(a) sur un graphique",
  definition: DEFINITION_LECTURE_TANGENTE,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExercice56gen84Libre,
  casParticulier: CAS,
  genererVariante: construireAvecVarianteId,
  largeurFigure: 360,
  sousTitre: "Dérivées et applications",
  eyebrow: "5e (6h) — Entraînement",
};

export function App56gen84() {
  const [premier] = useState(() => {
    const code = lireCodeDepuisUrl();
    return code ? genererAvecCode(code, CATALOGUE_VARIANTES, genererExerciceLectureTangente, construireAvecVarianteId) : tirerSansCasParticulier(undefined, genererExercice56gen84Libre);
  });
  return <AppEcransTrigo config={{ ...CONFIG, premierExercice: premier }} />;
}
