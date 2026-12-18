// Copie 5e (6h) de `5e-4h/App5gen64.tsx` (56gen59 ← 5gen64, chantier D2 « Limites et asymptotes » du 04/12/2026) — copiée pour que les deux années puissent diverger.
import { useState } from "react";
import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import { genererAvecCode, lireCodeDepuisUrl } from "../export/codeExercice";
import { tirerSansCasParticulier } from "../export/casParticulierFacultatif";
import type { ExerciceConjuguee } from "./generateurs56/limitesConjuguee/core/limitesConjuguee";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExercice56gen59Libre, genererExerciceConjuguee } from "./generateurs56/limitesConjuguee";
import { DEFINITION_LIMITES_CONJUGUEE } from "./generateurs56/limitesConjuguee/ui/definitionLimitesConjuguee";
import type { PhaseConjuguee } from "./generateurs56/limitesConjuguee/ui/formatLimitesConjuguee";

/**
 * `56gen59` — « Limites avec racines carrées : expression conjuguée » (5e (6h), « Limites et asymptotes », point
 * « Racines carrées : le binôme conjugué »). Forme (choix fermé), transformation, limites partielles, conclusion
 * exacte. Copie enrichie de 5gen64 : variantes « différence de deux racines, q ≠ 1 » (→ (a − b)/(2√q)) et « racine au
 * numérateur et au dénominateur » (deux conjuguées) AJOUTÉES EN FIN de catalogue, tirées une fois sur trois par
 * l'appli (`genererExercice56gen59Libre`). `?code=` : mêmes fonctions que l'adaptateur papier.
 */
function premierExercice(): ExerciceConjuguee {
  const code = lireCodeDepuisUrl();
  return code ? genererAvecCode(code, CATALOGUE_VARIANTES, genererExerciceConjuguee, construireAvecVarianteId) : tirerSansCasParticulier(undefined, genererExercice56gen59Libre);
}

export function App56gen59() {
  const [premier] = useState(premierExercice);
  const config: ConfigAppEcrans<ExerciceConjuguee, PhaseConjuguee> = {
    id: "56gen59",
    eyebrow: "5e (6h) — Entraînement",
    titre: "Limites avec racines carrées : expression conjuguée",
    definition: DEFINITION_LIMITES_CONJUGUEE,
    catalogue: CATALOGUE_VARIANTES,
    genererLibre: genererExercice56gen59Libre,
    genererVariante: construireAvecVarianteId,
    sousTitre: "Limites et asymptotes",
    premierExercice: premier,
  };
  return <AppEcransTrigo config={config} />;
}
