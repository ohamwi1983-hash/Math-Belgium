// Copie 5e (6h) de `5e-4h/App5gen76.tsx` (56gen110 ← 5gen76, chapitre « Statistique à deux variables » du 08/12/2026) — copiée pour que les deux années puissent diverger.
import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceLireNuage } from "./generateurs56/lireNuage/core/lireNuage";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceLireNuage } from "./generateurs56/lireNuage";
import { DEFINITION_LIRE_NUAGE } from "./generateurs56/lireNuage/ui/definitionLireNuage";
import type { PhaseLireNuage } from "./generateurs56/lireNuage/ui/formatLireNuage";

/**
 * `5gen76` — « Lire un nuage de points » (5e ch. 6, § 1–2, processus 1 CONNAÎTRE) : forme et sens d'un
 * nuage, sens et intensité d'une corrélation, quatre nuages à associer à leur r. Socle `AppEcransTrigo` ;
 * `?code=` : mêmes fonctions que `generateurs5e/lireNuage/exportEvaluation.ts`.
 */
const CONFIG: ConfigAppEcrans<ExerciceLireNuage, PhaseLireNuage> = {
  id: "56gen110",
  titre: "Lire un nuage de points",
  definition: DEFINITION_LIRE_NUAGE,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceLireNuage,
  genererVariante: construireAvecVarianteId,
  largeurFigure: 360,
  sousTitre: "Statistique à deux variables",
  eyebrow: "5e (6h) — Entraînement",
  figureToujoursVisible: true,
};

export function App56gen110() {
  return <AppEcransTrigo config={CONFIG} />;
}
