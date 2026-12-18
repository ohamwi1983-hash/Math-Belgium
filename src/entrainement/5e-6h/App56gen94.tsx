// Copie 5e (6h) de `5e-4h/App5gen72.tsx` (56gen94 ← 5gen72, chantier D2 « Dérivées et applications » du 07/12/2026) — copiée pour que les deux années puissent diverger.
import { useState } from "react";
import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import { genererAvecCode, lireCodeDepuisUrl } from "../export/codeExercice";
import { tirerSansCasParticulier } from "../export/casParticulierFacultatif";
import type { ExerciceDetectiveDerivees } from "./generateurs56/detectiveDerivees/core/detectiveDerivees.types";
import { CATALOGUE_VARIANTES, construireAvecVariante, genererExercice56gen94Libre, genererExerciceDetectiveDerivees } from "./generateurs56/detectiveDerivees";
import { DEFINITION_DETECTIVE_DERIVEES } from "./generateurs56/detectiveDerivees/ui/definitionDetectiveDerivees";
import type { PhaseDetectiveDerivees } from "./generateurs56/detectiveDerivees/ui/formatDetectiveDerivees";

/**
 * `56gen94` — « Détective d'erreurs : dérivées » (5e (6h), « Dérivées et applications », point « Étudier une fonction »).
 * Copie numérotée d'un élève fictif, une ligne fausse : la ligne (choix fermé), l'erreur (4 descriptions, choix fermé),
 * la correction (tangente ou abscisses des extremums ; 3 tentatives). Copie enrichie de 5gen72 : support « (x^r)′ =
 * x^(r−1), facteur r oublié » AJOUTÉ EN FIN de catalogue, tiré une fois sur cinq par l'appli
 * (`genererExercice56gen94Libre`). `?code=` : mêmes fonctions que l'adaptateur papier.
 */
function premierExercice(): ExerciceDetectiveDerivees {
  const code = lireCodeDepuisUrl();
  return code ? genererAvecCode(code, CATALOGUE_VARIANTES, genererExerciceDetectiveDerivees, construireAvecVariante) : tirerSansCasParticulier(undefined, genererExercice56gen94Libre);
}

export function App56gen94() {
  const [premier] = useState(premierExercice);
  const config: ConfigAppEcrans<ExerciceDetectiveDerivees, PhaseDetectiveDerivees> = {
    id: "56gen94",
    eyebrow: "5e (6h) — Entraînement",
    titre: "Détective d'erreurs : dérivées",
    definition: DEFINITION_DETECTIVE_DERIVEES,
    catalogue: CATALOGUE_VARIANTES,
    genererLibre: genererExercice56gen94Libre,
    genererVariante: construireAvecVariante,
    sousTitre: "Dérivées et applications",
    premierExercice: premier,
  };
  return <AppEcransTrigo config={config} />;
}
