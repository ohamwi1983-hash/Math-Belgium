// Copie 5e (6h) de `5e-4h/App5gen66.tsx` (56gen61 ← 5gen66, chantier D2 « Limites et asymptotes » du 04/12/2026) — copiée pour que les deux années puissent diverger.
import { useState } from "react";
import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import { genererAvecCode, lireCodeDepuisUrl } from "../export/codeExercice";
import { tirerSansCasParticulier } from "../export/casParticulierFacultatif";
import type { ExerciceTableauLimites } from "./generateurs56/tableauLimitesGraphique/core/tableauLimitesGraphique";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExercice56gen61Libre, genererExerciceTableauLimites } from "./generateurs56/tableauLimitesGraphique";
import { DEFINITION_TABLEAU_LIMITES } from "./generateurs56/tableauLimitesGraphique/ui/definitionTableauLimites";
import type { PhaseTableauLimites } from "./generateurs56/tableauLimitesGraphique/ui/formatTableauLimites";

/**
 * `56gen61` — « Du tableau de limites au graphique » (5e (6h), « Limites et asymptotes », point « Du graphique aux
 * limites »). Copie enrichie de 5gen66 : variante « asymptote horizontale d'un côté, oblique de l'autre » AJOUTÉE EN
 * FIN de catalogue, tirée une fois sur cinq par l'appli (`genererExercice56gen61Libre`) ; asymptote oblique notée
 * y = mx + p. `?code=` : mêmes fonctions que l'adaptateur papier.
 */
function premierExercice(): ExerciceTableauLimites {
  const code = lireCodeDepuisUrl();
  return code ? genererAvecCode(code, CATALOGUE_VARIANTES, genererExerciceTableauLimites, construireAvecVarianteId) : tirerSansCasParticulier(undefined, genererExercice56gen61Libre);
}

export function App56gen61() {
  const [premier] = useState(premierExercice);
  const config: ConfigAppEcrans<ExerciceTableauLimites, PhaseTableauLimites> = {
    id: "56gen61",
    eyebrow: "5e (6h) — Entraînement",
    titre: "Du tableau de limites au graphique",
    definition: DEFINITION_TABLEAU_LIMITES,
    catalogue: CATALOGUE_VARIANTES,
    genererLibre: genererExercice56gen61Libre,
    genererVariante: construireAvecVarianteId,
    largeurFigure: 420,
    sousTitre: "Limites et asymptotes",
    premierExercice: premier,
  };
  return <AppEcransTrigo config={config} />;
}
