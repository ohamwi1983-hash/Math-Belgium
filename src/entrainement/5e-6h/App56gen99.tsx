// Copie 5e (6h) de `5e-4h/App5gen70.tsx` (56gen99 ← 5gen70, chantier D2 « Dérivées et applications » du 07/12/2026) — copiée pour que les deux années puissent diverger.
import { useState } from "react";
import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import { genererAvecCode, lireCodeDepuisUrl } from "../export/codeExercice";
import { tirerSansCasParticulier } from "../export/casParticulierFacultatif";
import type { ExerciceTauxInstantane } from "./generateurs56/tauxInstantane/core/tauxInstantane";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExercice56gen99Libre, genererExerciceTauxInstantane } from "./generateurs56/tauxInstantane";
import { DEFINITION_TAUX_INSTANTANE } from "./generateurs56/tauxInstantane/ui/definitionTauxInstantane";
import type { PhaseTauxInstantane } from "./generateurs56/tauxInstantane/ui/formatTauxInstantane";

/**
 * `56gen99` — « Taux de variation instantané en contexte » (5e (6h), « Dérivées et applications », point « Taux de
 * variation en contexte ») : taux moyen sur [a ; b], dérivée, taux instantané f′(a), unité, interprétation. Copie
 * enrichie de 5gen70 : débit, vitesse de réaction et coefficient de dilatation AJOUTÉS EN FIN de catalogue, tirés une
 * fois sur trois par l'appli (`genererExercice56gen99Libre`), sur les mêmes écrans. `?code=` : mêmes fonctions que
 * l'adaptateur papier.
 */
function premierExercice(): ExerciceTauxInstantane {
  const code = lireCodeDepuisUrl();
  return code ? genererAvecCode(code, CATALOGUE_VARIANTES, genererExerciceTauxInstantane, construireAvecVarianteId) : tirerSansCasParticulier(undefined, genererExercice56gen99Libre);
}

export function App56gen99() {
  const [premier] = useState(premierExercice);
  const config: ConfigAppEcrans<ExerciceTauxInstantane, PhaseTauxInstantane> = {
    id: "56gen99",
    eyebrow: "5e (6h) — Entraînement",
    titre: "Taux de variation instantané en contexte",
    definition: DEFINITION_TAUX_INSTANTANE,
    catalogue: CATALOGUE_VARIANTES,
    genererLibre: genererExercice56gen99Libre,
    genererVariante: construireAvecVarianteId,
    sousTitre: "Dérivées et applications",
    premierExercice: premier,
  };
  return <AppEcransTrigo config={config} />;
}
