// Copie 5e (6h) de `5e-4h/App5gen79.tsx` (56gen113 ← 5gen79, chapitre « Statistique à deux variables » du 08/12/2026) — copiée pour que les deux années puissent diverger.
import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceMeilleurAjustement } from "./generateurs56/meilleurAjustement/core/meilleurAjustement";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceMeilleurAjustement } from "./generateurs56/meilleurAjustement";
import { DEFINITION_MEILLEUR_AJUSTEMENT } from "./generateurs56/meilleurAjustement/ui/definitionMeilleurAjustement";
import type { PhaseMeilleur } from "./generateurs56/meilleurAjustement/ui/formatMeilleurAjustement";

/**
 * `5gen79` — « Quel est le meilleur ajustement ? » (5e ch. 6, § 4, processus 3 TRANSFÉRER) : deux droites
 * comparées par la somme des carrés des écarts, Mayer ou moindres carrés (droites données sans leur
 * nom), ou un point aberrant retiré. Socle `AppEcransTrigo` ; `?code=` : mêmes fonctions que
 * `generateurs5e/meilleurAjustement/exportEvaluation.ts`.
 */
const CONFIG: ConfigAppEcrans<ExerciceMeilleurAjustement, PhaseMeilleur> = {
  id: "56gen113",
  titre: "Quel est le meilleur ajustement ?",
  definition: DEFINITION_MEILLEUR_AJUSTEMENT,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceMeilleurAjustement,
  genererVariante: construireAvecVarianteId,
  largeurFigure: 400,
  sousTitre: "Statistique à deux variables",
  eyebrow: "5e (6h) — Entraînement",
};

export function App56gen113() {
  return <AppEcransTrigo config={CONFIG} />;
}
