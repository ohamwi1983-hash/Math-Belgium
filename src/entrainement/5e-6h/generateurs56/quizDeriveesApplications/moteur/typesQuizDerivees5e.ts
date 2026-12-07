// Copie 5e (6h) de `5e-4h/moteur5e/typesQuizDerivees5e.ts` (56gen101 ← 5gen43, chantier D2 « Dérivées et applications » du 07/12/2026) — copiée pour que les deux années puissent diverger.
/**
 * Couche B (5e) — types de session pour "Dérivées et applications" (quiz vrai/faux, chapitre 5,
 * 5gen43). Structure identique au quiz vrai/faux du chapitre 4 (`moteur5e/typesQuizLimites5e.ts`,
 * 5gen42), du chapitre 3 (`moteur5e/typesQuizSuites5e.ts`, 5gen41), du chapitre 2
 * (`moteur5e/typesQuizTrigonometrie5e.ts`, 5gen40) et du chapitre 1
 * (`moteur5e/typesQuizFonctions5e.ts`, 5gen39) : **mono-écran, une seule tentative** (jamais de
 * `niveauAide` : avec 2 réponses possibles, aucune aide progressive n'a de sens ici — CLAUDE.md,
 * "Aide progressive additive... max=0 → pas de bouton"). `ReglagesSession5e`
 * (`core5e/session5e.types.ts`), jamais le `ReglagesSession` du 4e.
 */
import type { ExerciceQuizDerivees5e, GenerateurExerciceQuizDerivees5e, QuestionVraiFaux5e, VarianteQuizDerivees5e } from "../core/quizDerivees5e.types";
import type { ReglagesSession5e } from "../../../../5e-4h/core5e/session5e.types";
import type { EtatEtapeTentatives } from "../../../../5e-4h/moteur/etapeTentatives";

export interface ResultatExerciceQuizDerivees5e {
  variante: VarianteQuizDerivees5e;
  question: QuestionVraiFaux5e;
  reponseChoisie: boolean;
  score: number;
  revele: boolean;
}

export interface EtatSessionQuizDerivees5e {
  reglages: ReglagesSession5e;
  generateur: GenerateurExerciceQuizDerivees5e;
  indexExercice: number;
  exerciceCourant: ExerciceQuizDerivees5e;
  etapeCourante: EtatEtapeTentatives;
  resultats: ResultatExerciceQuizDerivees5e[];
  terminee: boolean;
}
