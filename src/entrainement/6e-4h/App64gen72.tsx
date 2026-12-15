// Copie 6e (4h) de `6e-6h/App6gen101.tsx` (64gen72 ← 6gen101, « Analyse combinatoire », chantier GÉNÉRATEURS A du chapitre 6, 14/12/2026) — copiée pour que les deux années puissent diverger.
import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { Exercice101, Phase101 } from "./generateurs64/factorielles64/core/equationsCombinatoires";
import { CATALOGUE_101, construireAvecVariante101, genererExercice101 } from "./generateurs64/factorielles64";
import { DEFINITION_101 } from "./generateurs64/factorielles64/ui/definitionEquationsCombinatoires";

/**
 * `64gen72` (copie AJUSTÉE de `6gen101`) — « Factorielles : simplifier, puis calculer » (« Analyse combinatoire », point
 * `permutations`, processus 2 APPLIQUER) : écrire (n + s)!/(n + s − 2)!, Aₙ² ou Cₙ² comme un polynôme en n, puis en déduire
 * la valeur d'un quotient numérique (ex. 1 a, 1 b du manuel 4h). Les équations combinatoires de 6gen101 (second degré,
 * symétrie) sont retirées : le manuel 4h n'en fait pas. Socle d'écrans partagé (`AppEcransTrigo`) ; `?code=` : mêmes
 * fonctions que l'adaptateur papier.
 */
const CONFIG: ConfigAppEcrans<Exercice101, Phase101> = {
  id: "64gen72",
  titre: "Factorielles : simplifier, puis calculer",
  eyebrow: "6e (4h) — Entraînement",
  sousTitre: "Analyse combinatoire",
  definition: DEFINITION_101,
  catalogue: CATALOGUE_101,
  genererLibre: genererExercice101,
  genererVariante: construireAvecVariante101,
};

export function App64gen72() {
  return <AppEcransTrigo config={CONFIG} />;
}
