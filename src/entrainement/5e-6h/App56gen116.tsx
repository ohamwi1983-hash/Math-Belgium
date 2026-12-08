// Copie 5e (6h) de `5e-4h/App5gen80.tsx` (56gen116 ← 5gen80, chapitre « Statistique à deux variables » du 08/12/2026) — copiée pour que les deux années puissent diverger.
import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceCorrelationCausalite } from "./generateurs56/correlationCausalite";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceCorrelationCausalite } from "./generateurs56/correlationCausalite";
import { DEFINITION_CORRELATION_CAUSALITE } from "./generateurs56/correlationCausalite/ui/formatCorrelationCausalite";
import type { PhaseCorrelation } from "./generateurs56/correlationCausalite/ui/formatCorrelationCausalite";

/**
 * `5gen80` — « Corrélation ou causalité ? » (5e ch. 6, § 6, processus 3 TRANSFÉRER) : une situation
 * rédigée (banque relue de 45 situations), le type d'explication puis l'explication précise (choix
 * fermés, une tentative). Socle `AppEcransTrigo` ; `?code=` : mêmes fonctions que
 * `generateurs5e/correlationCausalite/exportEvaluation.ts`.
 */
const CONFIG: ConfigAppEcrans<ExerciceCorrelationCausalite, PhaseCorrelation> = {
  id: "56gen116",
  titre: "Corrélation ou causalité ?",
  definition: DEFINITION_CORRELATION_CAUSALITE,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceCorrelationCausalite,
  genererVariante: construireAvecVarianteId,
  sousTitre: "Statistique à deux variables",
  eyebrow: "5e (6h) — Entraînement",
};

export function App56gen116() {
  return <AppEcransTrigo config={CONFIG} />;
}
