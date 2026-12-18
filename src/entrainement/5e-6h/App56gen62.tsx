// Copie 5e (6h) de `5e-4h/App5gen65.tsx` (56gen62 ← 5gen65, chantier D2 « Limites et asymptotes » du 04/12/2026) — copiée pour que les deux années puissent diverger.
import { useState } from "react";
import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import { genererAvecCode, lireCodeDepuisUrl } from "../export/codeExercice";
import { tirerSansCasParticulier } from "../export/casParticulierFacultatif";
import type { ExerciceFonctionAsymptotes } from "./generateurs56/fonctionAsymptotes/core/fonctionAsymptotes";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExercice56gen62Libre, genererExerciceFonctionAsymptotes } from "./generateurs56/fonctionAsymptotes";
import { DEFINITION_FONCTION_ASYMPTOTES } from "./generateurs56/fonctionAsymptotes/ui/definitionFonctionAsymptotes";
import type { PhaseFonctionAsymptotes } from "./generateurs56/fonctionAsymptotes/ui/formatFonctionAsymptotes";

/**
 * `56gen62` — « Retrouver une fonction à partir de ses asymptotes » (5e (6h), « Limites et asymptotes », point
 * « Du graphique aux limites »). Copie enrichie de 5gen65 : forme oblique écrite f(x) = mx + p + c/(x − r) (asymptote
 * y = mx + p, notation du chapitre) ; variante « deux AV et une AH » (k + n/((x − r)(x − s)), manuel : exercice 22 c)
 * AJOUTÉE EN FIN de catalogue, tirée une fois sur cinq par l'appli (`genererExercice56gen62Libre`). `?code=` : mêmes
 * fonctions que l'adaptateur papier (`genererExerciceFonctionAsymptotes` pour un code libre).
 */
function premierExercice(): ExerciceFonctionAsymptotes {
  const code = lireCodeDepuisUrl();
  return code ? genererAvecCode(code, CATALOGUE_VARIANTES, genererExerciceFonctionAsymptotes, construireAvecVarianteId) : tirerSansCasParticulier(undefined, genererExercice56gen62Libre);
}

export function App56gen62() {
  const [premier] = useState(premierExercice);
  const config: ConfigAppEcrans<ExerciceFonctionAsymptotes, PhaseFonctionAsymptotes> = {
    id: "56gen62",
    eyebrow: "5e (6h) — Entraînement",
    titre: "Retrouver une fonction à partir de ses asymptotes",
    definition: DEFINITION_FONCTION_ASYMPTOTES,
    catalogue: CATALOGUE_VARIANTES,
    genererLibre: genererExercice56gen62Libre,
    genererVariante: construireAvecVarianteId,
    largeurFigure: 380,
    sousTitre: "Limites et asymptotes",
    premierExercice: premier,
  };
  return <AppEcransTrigo config={config} />;
}
