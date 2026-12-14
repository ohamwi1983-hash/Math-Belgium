// Copie (56gen152, « Géométrie vectorielle du plan et de l’espace », 13/12/2026) du quiz 56gen130 (`quizOrthogonalite`, lui-même copie de 56gen65 via 56gen81) — même mécanique, banque propre.
/**
 * Couche B (5e) — vérification pour "Limites et asymptotes" (quiz vrai/faux, 5gen42). Aussi simple
 * que possible : une comparaison booléenne directe, aucun statut à 3 valeurs (choix Vrai/Faux à 2
 * boutons, pas un champ de saisie libre) — même principe que `moteur5e/verificationQuizSuites5e.ts`
 * (chapitre 3, 5gen41), `moteur5e/verificationQuizTrigonometrie5e.ts` (chapitre 2, 5gen40) et
 * `moteur/verificationQuizFonctionsReference.ts` (4e).
 */
import type { QuestionVraiFaux5e } from "../core/quizProduitScalaire.types";

export function verifierReponseVraiFaux5e(question: QuestionVraiFaux5e, reponse: boolean): boolean {
  return reponse === question.reponse;
}
