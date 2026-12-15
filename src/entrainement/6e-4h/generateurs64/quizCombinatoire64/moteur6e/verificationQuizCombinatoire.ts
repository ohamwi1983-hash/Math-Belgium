// Copie 6e (4h) de `src/entrainement/6e-6h/moteur6e/verificationQuizCombinatoire.ts` (64gen80, « Analyse combinatoire », chantier GÉNÉRATEURS B du 14/12/2026).
/**
 * Couche B (6e) — vérification pour "Analyse combinatoire" (quiz vrai/faux). Aussi simple que
 * possible : une comparaison booléenne directe, aucun statut à 3 valeurs (choix Vrai/Faux à 2
 * boutons, pas un champ de saisie libre) — même principe que 6gen64/65/66/67/68/69.
 */
import type { QuestionVraiFaux } from "../core6e/quizCombinatoire.types";

export function verifierReponseVraiFaux(question: QuestionVraiFaux, reponse: boolean): boolean {
  return reponse === question.reponse;
}
