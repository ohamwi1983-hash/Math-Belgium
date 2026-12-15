// Copie 6e (4h) de `6e-6h/App6gen100.tsx` (64gen71 ← 6gen100, « Analyse combinatoire », chantier GÉNÉRATEURS A du chapitre 6, 14/12/2026) — copiée pour que les deux années puissent diverger.
import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { Exercice100, Phase100 } from "./generateurs64/quelleFormule64/core/quelleFormule";
import { CATALOGUE_100, construireAvecVariante100, genererExercice100 } from "./generateurs64/quelleFormule64";
import { DEFINITION_100 } from "./generateurs64/quelleFormule64/ui/definitionQuelleFormule";

/**
 * `64gen71` (copie 6e (4h) de `6gen100`) — « Quelle formule ? Reconnaître le groupement » (« Analyse combinatoire »,
 * processus 2 APPLIQUER) : l'ordre compte-t-il ? (si oui : répétition ? tous utilisés ?) puis le type parmi les CINQ du
 * schéma du manuel 4h (fig. 1) et le calcul — ex. 4 a–l. Type tiré à parts égales. Socle d'écrans partagé
 * (`AppEcransTrigo`) ; `?code=` : mêmes fonctions que l'adaptateur papier ; cinq puces (questions 2 et 3 sautées sans ordre).
 */
const CONFIG: ConfigAppEcrans<Exercice100, Phase100> = {
  id: "64gen71",
  titre: "Quelle formule ? Reconnaître le groupement",
  eyebrow: "6e (4h) — Entraînement",
  sousTitre: "Analyse combinatoire",
  definition: DEFINITION_100,
  catalogue: CATALOGUE_100,
  genererLibre: genererExercice100,
  genererVariante: construireAvecVariante100,
  nombrePuces: 5,
};

export function App64gen71() {
  return <AppEcransTrigo config={CONFIG} />;
}
