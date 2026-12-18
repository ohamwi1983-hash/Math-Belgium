// Copie 5e (6h) de `5e-4h/App5gen57.tsx` (56gen41 ← 5gen57, chantier D2 du 02/12/2026) — copiée pour que les deux années puissent diverger.
import { useState } from "react";
import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import { genererAvecCode, lireCodeDepuisUrl } from "../export/codeExercice";
import { tirerSansCasParticulier } from "../export/casParticulierFacultatif";
import type { ExerciceRelevesSinusoide } from "./generateurs56/relevesSinusoide/core/relevesSinusoide";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExercice56gen41Libre, genererExerciceRelevesSinusoide } from "./generateurs56/relevesSinusoide";
import type { IdVarianteReleves } from "./generateurs56/relevesSinusoide";
import { DEFINITION_RELEVES_SINUSOIDE_ECRAN } from "./generateurs56/relevesSinusoide/ui/definitionRelevesSinusoide";

/**
 * `56gen41` — « Modéliser des relevés réels par une sinusoïde » (5e (6h), « Fonctions trigonométriques », point
 * « Modéliser »). Copie enrichie de 5gen57 : écran « durée au-dessus d'un seuil » retiré (inéquation hors du
 * chapitre) ; relevés du manuel AJOUTÉS EN FIN de catalogue (Juneau, Uccle, marée des douzièmes, températures d'une
 * journée), tirés une fois sur deux par l'appli (`genererExercice56gen41Libre`). `?code=` : mêmes fonctions que
 * l'adaptateur papier.
 */
const VARIANTE = (id: string) => construireAvecVarianteId(id as IdVarianteReleves);

function premierExercice(): ExerciceRelevesSinusoide {
  const code = lireCodeDepuisUrl();
  return code ? genererAvecCode(code, CATALOGUE_VARIANTES, genererExerciceRelevesSinusoide, VARIANTE) : tirerSansCasParticulier(undefined, genererExercice56gen41Libre);
}

export function App56gen41() {
  const [premier] = useState(premierExercice);
  const config: ConfigAppEcrans<ExerciceRelevesSinusoide, string> = {
    id: "56gen41",
    titre: "Modéliser des relevés réels par une sinusoïde",
    eyebrow: "5e (6h) — Entraînement",
    sousTitre: "Fonctions trigonométriques",
    definition: DEFINITION_RELEVES_SINUSOIDE_ECRAN,
    catalogue: CATALOGUE_VARIANTES,
    genererLibre: genererExercice56gen41Libre,
    genererVariante: VARIANTE,
    premierExercice: premier,
  };
  return <AppEcransTrigo config={config} />;
}
