// Copie 6e (4h) de `6e-6h/App6gen103.tsx` (64gen73 ← 6gen103, « Analyse combinatoire », chantier GÉNÉRATEURS A du chapitre 6, 14/12/2026) — copiée pour que les deux années puissent diverger.
import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { Exercice103, Phase103 } from "./generateurs64/anagrammesContraintes64/core/anagrammesContraintes";
import { CATALOGUE_103, construireAvecVariante103, genererExercice103 } from "./generateurs64/anagrammesContraintes64";
import { DEFINITION_103 } from "./generateurs64/anagrammesContraintes64/ui/definitionAnagrammesContraintes";
import { casParticulierFacultatif } from "../export/casParticulierFacultatif";
import { profil103 } from "./generateurs64/anagrammesContraintes64/exportEvaluation";

/**
 * `64gen73` (copie 6e (4h) de `6gen103`) — « Anagrammes et contraintes » (« Analyse combinatoire », point
 * `permutations-repetitions`, processus 2 APPLIQUER) : mots réels à lettres répétées ; anagrammes (− 1), commence par…,
 * voyelles groupées (« jamais côte à côte » retirée : pas au manuel 4h).
 * Socle d'écrans partagé (`AppEcransTrigo`) ; `?code=` : mêmes fonctions que l'adaptateur papier.
 */
const CONFIG: ConfigAppEcrans<Exercice103, Phase103> = {
  id: "64gen73",
  titre: "Anagrammes et contraintes",
  eyebrow: "6e (4h) — Entraînement",
  sousTitre: "Analyse combinatoire",
  definition: DEFINITION_103,
  catalogue: CATALOGUE_103,
  genererLibre: genererExercice103,
  genererVariante: construireAvecVariante103,
  // Tirages NEUFS sans cas particulier (« cas particulier facultatif partout », 10/12/2026).
  casParticulier: casParticulierFacultatif("64gen73", profil103),
};

export function App64gen73() {
  return <AppEcransTrigo config={CONFIG} />;
}
