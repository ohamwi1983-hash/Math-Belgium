// Copie 6e (4h) de `6e-6h/App6gen112.tsx` (64gen86 ← 6gen112, « Variables aléatoires et lois de probabilités », chantier GÉNÉRATEURS A du chapitre 7, 15/12/2026) — copiée pour que les deux années puissent diverger.
import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { Exercice112, Phase112 } from "./generateurs64/fonctionRepartition64/core/fonctionRepartition";
import { CATALOGUE_112, construireAvecVariante112, genererExercice112 } from "./generateurs64/fonctionRepartition64";
import { DEFINITION_112 } from "./generateurs64/fonctionRepartition64/ui/definitionFonctionRepartition";

/**
 * `6gen112` — « Fonction de répartition » (6e ch. 8, § 1 et § 3, processus 2 APPLIQUER) : escalier
 * d'une loi discrète (intervalle, complément) ou fonction continue (laquelle est une fonction de
 * répartition ? probabilités, f = F′). Socle d'écrans partagé (`AppEcransTrigo`) ; `?code=` : mêmes
 * fonctions que l'adaptateur.
 */
const CONFIG: ConfigAppEcrans<Exercice112, Phase112> = {
  id: "64gen86",
  titre: "Fonction de répartition",
  eyebrow: "6e (4h) — Entraînement",
  sousTitre: "Variables aléatoires et lois de probabilités",
  definition: DEFINITION_112,
  catalogue: CATALOGUE_112,
  genererLibre: genererExercice112,
  genererVariante: construireAvecVariante112,
};

export function App64gen86() {
  return <AppEcransTrigo config={CONFIG} />;
}
