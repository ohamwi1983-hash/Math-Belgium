// Copie 5e (6h) de `5e-4h/App5gen74.tsx` (56gen91 ← 5gen74, chantier D1 « Dérivées et applications » du 07/12/2026) — copiée pour que les deux années puissent diverger.
import { useState } from "react";
import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import { genererAvecCode, lireCodeDepuisUrl } from "../export/codeExercice";
import { tirerSansCasParticulier } from "../export/casParticulierFacultatif";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceGraphiqueDerivee } from "./generateurs56/graphiqueDerivee/core/graphiqueDerivee";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExercice56gen91Libre, genererExerciceGraphiqueDerivee } from "./generateurs56/graphiqueDerivee";
import { DEFINITION_GRAPHIQUE_DERIVEE_ECRAN } from "./generateurs56/graphiqueDerivee/ui/definitionGraphiqueDerivee";

/**
 * `5gen74` — « Du graphique de f′ aux variations de f » (5e ch. 5, § 6, processus 2 APPLIQUER) :
 * seul le graphique de f′ est donné ; signe de f′, extremums de f, concavité, points d'inflexion.
 * 5e (6h) : variante « affine » (f′ est une droite) ajoutée EN FIN de catalogue, mêmes écrans ; l'appli la tire une
 * fois sur cinq. Un `?code=` libre rejoue le tirage d'origine (celui de l'adaptateur papier).
 * Socle `AppEcransTrigo` ; `?code=` : mêmes fonctions que
 * `generateurs5e/graphiqueDerivee/exportEvaluation.ts`.
 */
const CONFIG: ConfigAppEcrans<ExerciceGraphiqueDerivee, string> = {
  id: "56gen91",
  titre: "Du graphique de f′ aux variations de f",
  definition: DEFINITION_GRAPHIQUE_DERIVEE_ECRAN,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExercice56gen91Libre,
  genererVariante: construireAvecVarianteId,
  largeurFigure: 330,
  sousTitre: "Dérivées et applications",
  eyebrow: "5e (6h) — Entraînement",
};

export function App56gen91() {
  const [premier] = useState(() => {
    const code = lireCodeDepuisUrl();
    return code ? genererAvecCode(code, CATALOGUE_VARIANTES, genererExerciceGraphiqueDerivee, construireAvecVarianteId) : tirerSansCasParticulier(undefined, genererExercice56gen91Libre);
  });
  return <AppEcransTrigo config={{ ...CONFIG, premierExercice: premier }} />;
}
