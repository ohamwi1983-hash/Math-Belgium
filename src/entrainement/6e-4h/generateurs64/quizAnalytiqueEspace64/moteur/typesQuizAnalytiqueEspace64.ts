// Copie (64gen56, 6e (4h) « Géométrie analytique de l'espace », chantier GÉNÉRATEURS B du 14/12/2026) du quiz 56gen176 (5e (6h)) — même mécanique, banque propre (`banque.ts`).
/**
 * Couche B (5e) — types de session pour "Limites et asymptotes" (quiz vrai/faux, chapitre 4, 5gen42).
 * Structure identique au quiz vrai/faux du chapitre 3 (`moteur5e/typesQuizSuites5e.ts`, 5gen41), du
 * chapitre 2 (`moteur5e/typesQuizTrigonometrie5e.ts`, 5gen40) et du chapitre 1
 * (`moteur5e/typesQuizFonctions5e.ts`, 5gen39) : **mono-écran, une seule tentative** (jamais de
 * `niveauAide` : avec 2 réponses possibles, aucune aide progressive n'a de sens ici — CLAUDE.md,
 * "Aide progressive additive... max=0 → pas de bouton"). `ReglagesSession5e`
 * (`core5e/session5e.types.ts`), jamais le `ReglagesSession` du 4e.
 */
import type { ExerciceQuizAnalytiqueEspace64, GenerateurExerciceQuizAnalytiqueEspace64, QuestionVraiFaux5e, VarianteQuizAnalytiqueEspace64 } from "../core/quizAnalytiqueEspace64.types";
import type { ReglagesSession5e } from "../../../../5e-4h/core5e/session5e.types";
import type { EtatEtapeTentatives } from "../../../../5e-4h/moteur/etapeTentatives";

export interface ResultatExerciceQuizAnalytiqueEspace64 {
  variante: VarianteQuizAnalytiqueEspace64;
  question: QuestionVraiFaux5e;
  reponseChoisie: boolean;
  score: number;
  revele: boolean;
}

export interface EtatSessionQuizAnalytiqueEspace64 {
  reglages: ReglagesSession5e;
  generateur: GenerateurExerciceQuizAnalytiqueEspace64;
  indexExercice: number;
  exerciceCourant: ExerciceQuizAnalytiqueEspace64;
  etapeCourante: EtatEtapeTentatives;
  resultats: ResultatExerciceQuizAnalytiqueEspace64[];
  terminee: boolean;
}
