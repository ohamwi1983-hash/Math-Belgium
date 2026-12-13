// Copie (56gen152, « Géométrie vectorielle du plan et de l’espace », 13/12/2026) du quiz 56gen130 (`quizOrthogonalite`, lui-même copie de 56gen65 via 56gen81) — même mécanique, banque propre.
/**
 * Couche B (5e) — types de session pour "Limites et asymptotes" (quiz vrai/faux, chapitre 4, 5gen42).
 * Structure identique au quiz vrai/faux du chapitre 3 (`moteur5e/typesQuizSuites5e.ts`, 5gen41), du
 * chapitre 2 (`moteur5e/typesQuizTrigonometrie5e.ts`, 5gen40) et du chapitre 1
 * (`moteur5e/typesQuizFonctions5e.ts`, 5gen39) : **mono-écran, une seule tentative** (jamais de
 * `niveauAide` : avec 2 réponses possibles, aucune aide progressive n'a de sens ici — CLAUDE.md,
 * "Aide progressive additive... max=0 → pas de bouton"). `ReglagesSession5e`
 * (`core5e/session5e.types.ts`), jamais le `ReglagesSession` du 4e.
 */
import type { ExerciceQuizProduitScalaire, GenerateurExerciceQuizProduitScalaire, QuestionVraiFaux5e, VarianteQuizProduitScalaire } from "../core/quizProduitScalaire.types";
import type { ReglagesSession5e } from "../../../../5e-4h/core5e/session5e.types";
import type { EtatEtapeTentatives } from "../../../../5e-4h/moteur/etapeTentatives";

export interface ResultatExerciceQuizProduitScalaire {
  variante: VarianteQuizProduitScalaire;
  question: QuestionVraiFaux5e;
  reponseChoisie: boolean;
  score: number;
  revele: boolean;
}

export interface EtatSessionQuizProduitScalaire {
  reglages: ReglagesSession5e;
  generateur: GenerateurExerciceQuizProduitScalaire;
  indexExercice: number;
  exerciceCourant: ExerciceQuizProduitScalaire;
  etapeCourante: EtatEtapeTentatives;
  resultats: ResultatExerciceQuizProduitScalaire[];
  terminee: boolean;
}
