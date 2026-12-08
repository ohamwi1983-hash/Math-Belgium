// Copie 5e (6h) de `5e-4h/App5gen36.tsx` (56gen111 ← 5gen36, chapitre « Statistique à deux variables » du 08/12/2026) — copiée pour que les deux années puissent diverger.
import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceDroiteMayer } from "../5e-4h/core5e/droiteMayer";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceDroiteMayer } from "./generateurs56/droiteMayer";
import { DEFINITION_DROITE_MAYER } from "./generateurs56/droiteMayer/ui/definitionDroiteMayer";
import type { PhaseDroiteMayer } from "../5e-4h/ui5e/formatDroiteMayer";

/**
 * `5gen36` — « Droite de Mayer » (5e ch. 6, § 3, processus 2 APPLIQUER) : trier, partager (n pair ou
 * impair), G₁ et G₂, pente, équation, G sur la droite, prévision ; le nuage s'enrichit écran après écran.
 * Socle `AppEcransTrigo` ; `?code=` : mêmes fonctions que `generateurs5e/droiteMayer/exportEvaluation.ts`.
 */
const CONFIG: ConfigAppEcrans<ExerciceDroiteMayer, PhaseDroiteMayer> = {
  id: "56gen111",
  titre: "Droite de Mayer",
  definition: DEFINITION_DROITE_MAYER,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceDroiteMayer,
  genererVariante: construireAvecVarianteId,
  largeurFigure: 360,
  sousTitre: "Statistique à deux variables",
  eyebrow: "5e (6h) — Entraînement",
};

export function App56gen111() {
  return <AppEcransTrigo config={CONFIG} />;
}
