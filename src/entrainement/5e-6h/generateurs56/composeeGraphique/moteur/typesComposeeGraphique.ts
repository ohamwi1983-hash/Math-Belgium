// Copie 5e (6h) de `5e-4h/moteur5e/typesComposeeGraphique.ts` (56gen55 ← 5gen4, chantier D1 « Limites et asymptotes » du 04/12/2026) — copiée pour que les deux années puissent diverger.
import type { ExerciceComposeeGraphique, GenerateurExerciceComposeeGraphique, QuestionComposeeGraphique } from "../../../../5e-4h/core5e/composeeGraphique.types";
import type { ReglagesSession5e } from "../../../../5e-4h/core5e/session5e.types";
import type { EtatEtapeTentatives } from "../../../../5e-4h/moteur/etapeTentatives";

export interface ResultatQuestionComposeeGraphique {
  question: QuestionComposeeGraphique;
  score: number;
  revele: boolean;
}

export interface ResultatExerciceComposeeGraphique {
  exercice: ExerciceComposeeGraphique;
  resultatsQuestions: ResultatQuestionComposeeGraphique[];
}

export interface EtatSessionComposeeGraphique {
  reglages: ReglagesSession5e;
  generateur: GenerateurExerciceComposeeGraphique;
  exerciceCourant: ExerciceComposeeGraphique;
  indexQuestion: number;
  etapeCourante: EtatEtapeTentatives;
  niveauAide: number;
  resultatsQuestionsExercice: ResultatQuestionComposeeGraphique[];
  indexExercice: number;
  resultats: ResultatExerciceComposeeGraphique[];
  terminee: boolean;
}
