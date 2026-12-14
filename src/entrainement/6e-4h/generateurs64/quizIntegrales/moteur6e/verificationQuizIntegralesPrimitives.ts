// Copie 6e (4h) de `src/entrainement/6e-6h/moteur6e/verificationQuizIntegralesPrimitives.ts` (64gen27, « Intégrales et primitives »).
/**
 * Couche B (6e) — vérification pour "Intégrales et primitives" (quiz vrai/faux). Aussi simple que
 * possible : une comparaison booléenne directe, aucun statut à 3 valeurs (choix Vrai/Faux à 2
 * boutons, pas un champ de saisie libre) — même principe que 6gen64/6gen65/6gen66.
 */
import type { QuestionVraiFaux } from "../core6e/quizIntegralesPrimitives.types";

export function verifierReponseVraiFaux(question: QuestionVraiFaux, reponse: boolean): boolean {
  return reponse === question.reponse;
}
