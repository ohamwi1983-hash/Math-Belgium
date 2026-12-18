// Copie 5e (6h) de `5e-4h/App5gen75.tsx` (56gen86 ← 5gen75, chantier D1 « Dérivées et applications » du 07/12/2026) — copiée pour que les deux années puissent diverger.
import { useState } from "react";
import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceDerivabilite } from "./generateurs56/derivabilite/core/derivabilite";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExercice56gen86Libre, genererExerciceDerivabilite } from "./generateurs56/derivabilite";
import { DEFINITION_DERIVABILITE } from "./generateurs56/derivabilite/ui/definitionDerivabilite";
import type { PhaseDerivabilite } from "./generateurs56/derivabilite/ui/formatDerivabilite";
import { genererAvecCode, lireCodeDepuisUrl } from "../export/codeExercice";
import { casParticulierFacultatif, tirerSansCasParticulier } from "../export/casParticulierFacultatif";
import { profilDerivabilite } from "./generateurs56/derivabilite/exportEvaluation";

/** Tirages NEUFS sans cas particulier (« cas particulier facultatif partout », 10/12/2026) ; un `?code=` rejoue sa graine telle quelle. */
const CAS = casParticulierFacultatif("56gen86", profilDerivabilite);

/**
 * `5gen75` — « Dérivable ou non en a ? » (5e ch. 5, § 3 et § 4, processus 2 APPLIQUER ; version
 * modeste : morceaux polynomiaux, |x − a|, √(x − a)). Continuité, nombres dérivés à gauche et à
 * droite, verdict, tangente si dérivable. Cinq puces fixes (le nombre d'écrans ne trahit pas le
 * verdict avant qu'il soit donné). Socle `AppEcransTrigo` ; `?code=` : mêmes fonctions que
 * `generateurs5e/derivabilite/exportEvaluation.ts`.
 * 5e (6h) : trois variantes ajoutées EN FIN de catalogue, sur les MÊMES écrans (c|x² − r²| + b, c√|x − a| + b,
 * c(x − a)|x − a| + mx + p) et le verdict « point de rebroussement » proposé partout ; l'appli tire une variante
 * ajoutée une fois sur trois. Un `?code=` libre rejoue le tirage d'origine (celui de l'adaptateur papier).
 */
const CONFIG: ConfigAppEcrans<ExerciceDerivabilite, PhaseDerivabilite> = {
  id: "56gen86",
  titre: "Dérivable ou non en a ?",
  definition: DEFINITION_DERIVABILITE,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExercice56gen86Libre,
  casParticulier: CAS,
  genererVariante: construireAvecVarianteId,
  nombrePuces: 5,
  sousTitre: "Dérivées et applications",
  eyebrow: "5e (6h) — Entraînement",
};

export function App56gen86() {
  const [premier] = useState(() => {
    const code = lireCodeDepuisUrl();
    return code ? genererAvecCode(code, CATALOGUE_VARIANTES, genererExerciceDerivabilite, construireAvecVarianteId) : tirerSansCasParticulier(undefined, genererExercice56gen86Libre);
  });
  return <AppEcransTrigo config={{ ...CONFIG, premierExercice: premier }} />;
}
