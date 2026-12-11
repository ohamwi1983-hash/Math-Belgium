import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceDouziemes } from "./generateurs56/douziemes";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceDouziemes } from "./generateurs56/douziemes";
import { DEFINITION_DOUZIEMES } from "./generateurs56/douziemes/definition";
import type { PhaseDouziemes } from "./generateurs56/douziemes/format";
import { casParticulierFacultatif } from "../export/casParticulierFacultatif";
import { profilDouziemes } from "./generateurs56/douziemes/exportEvaluation";

/** Tirages NEUFS sans cas particulier (« cas particulier facultatif partout », 10/12/2026) ; un `?code=` rejoue sa graine telle quelle. */
const CAS = casParticulierFacultatif("56gen49", profilDouziemes);

/**
 * `56gen49` — « Règle des douzièmes : hauteur de la marée » (5e (6h), « Fonctions trigonométriques », point 11,
 * processus 2 APPLIQUER). Quatre écrans : durée de la marée et heure-marée, marnage et douzièmes cumulés, heure et
 * hauteur d'eau après k heures-marée, modèle sinusoïdal au même instant. Socle d'écrans partagé ; `?code=` : mêmes
 * fonctions que l'adaptateur papier.
 */
const CONFIG: ConfigAppEcrans<ExerciceDouziemes, PhaseDouziemes> = {
  id: "56gen49",
  titre: "Règle des douzièmes : hauteur de la marée",
  eyebrow: "5e (6h) — Entraînement",
  sousTitre: "Fonctions trigonométriques",
  definition: DEFINITION_DOUZIEMES,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceDouziemes,
  casParticulier: CAS,
  genererVariante: construireAvecVarianteId,
};

export function App56gen49() {
  return <AppEcransTrigo config={CONFIG} />;
}
