// Copie 6e (4h) de `src/entrainement/6e-6h/generateurs6e/quizIntegralesPrimitives/index.ts` (64gen27, « Intégrales et primitives »).
/**
 * 64gen27 — quiz vrai ⁄ faux « Intégrales et primitives » (6e (4h)) : copie de 6gen67 (même appli, mêmes écrans :
 * « Vrai » / « Faux », une tentative, justification), sur la banque TRIÉE `banqueChapitre.ts` (matière 4h seulement,
 * thèmes dans l'ordre du cours). Ex. 3, 4, 20 et synthèse 3 du manuel : thèmes « intégrale définie, propriétés » et
 * « calcul d'aires ».
 */
/**
 * Couche A — "Intégrales et primitives" (quiz vrai/faux), 6gen67, ajout ultérieur au chapitre 4.
 * Tire une question dans la banque pré-écrite (`banque.ts`) du thème (variante) actif — jamais de
 * génération procédurale, voir `core6e/quizIntegralesPrimitives.types.ts`. Structure identique à
 * 6gen66 (`quizFonctionsLogarithmes`) et 6gen65.
 */
import type {
  ExerciceQuizIntegralesPrimitives,
  GenerateurExerciceQuizIntegralesPrimitives,
  QuestionVraiFaux,
  VarianteQuizIntegralesPrimitives,
} from "../../core6e/quizIntegralesPrimitives.types";
import { randomInt } from "./aleatoire";
import { BANQUE_QUIZ_INTEGRALES_64 as BANQUE_QUIZ_INTEGRALES_PRIMITIVES, THEMES_QUIZ_INTEGRALES_64 } from "./banqueChapitre";

/** Dans l'ordre des points du cours (thèmes de 6gen67 gardés pour la 6e (4h)). */
export const CATALOGUE_VARIANTES: { id: VarianteQuizIntegralesPrimitives; label: string }[] = THEMES_QUIZ_INTEGRALES_64;

/** Taille réelle de la banque d'un thème — jamais une constante en dur (convention
 * `.claude/rules/quiz-generators.md`) : une session parcourt exactement toutes les questions du
 * thème sans répétition. */
export function nombreQuestions(varianteId: VarianteQuizIntegralesPrimitives): number {
  return BANQUE_QUIZ_INTEGRALES_PRIMITIVES[varianteId].length;
}

/** Bornes min/max des tailles de thèmes, pour un texte d'accueil toujours exact. */
export function etendueNombreQuestions(): { min: number; max: number } {
  const tailles = CATALOGUE_VARIANTES.map((v) => nombreQuestions(v.id));
  return { min: Math.min(...tailles), max: Math.max(...tailles) };
}

function tirerQuestion(varianteId: VarianteQuizIntegralesPrimitives): QuestionVraiFaux {
  const banque = BANQUE_QUIZ_INTEGRALES_PRIMITIVES[varianteId];
  return banque[randomInt(0, banque.length - 1)];
}

/** Construit un exercice pour un thème forcé (convention CLAUDE.md, "Catalogue de variantes...").
 * `overrides?.question` permet de forcer aussi la question précise (panneau dev, tests). */
export function construireAvecVarianteId(
  varianteId: VarianteQuizIntegralesPrimitives,
  overrides?: { question?: QuestionVraiFaux },
): ExerciceQuizIntegralesPrimitives {
  const question = overrides?.question ?? tirerQuestion(varianteId);
  return { variante: varianteId, question };
}

export function genererExerciceQuizIntegralesPrimitives(): ExerciceQuizIntegralesPrimitives {
  const varianteId = CATALOGUE_VARIANTES[randomInt(0, CATALOGUE_VARIANTES.length - 1)].id;
  return construireAvecVarianteId(varianteId);
}

function melanger<T>(items: readonly T[]): T[] {
  const copie = [...items];
  for (let i = copie.length - 1; i > 0; i--) {
    const j = randomInt(0, i);
    [copie[i], copie[j]] = [copie[j], copie[i]];
  }
  return copie;
}

/**
 * Générateur SANS RÉPÉTITION pour un thème donné — chaque session étudiant porte sur un thème
 * unique et compte autant d'exercices que de questions dans la banque de ce thème (`nombreQuestions`) : sans
 * cette précaution, le tirage indépendant habituel
 * (`genererExerciceQuizIntegralesPrimitives`) pourrait répéter une question avant d'avoir couvert
 * toutes les autres. État interne (file mélangée, ré-mélangée à chaque épuisement) enfermé dans la
 * fermeture, jamais partagé entre deux appels de cette fonction — voir `App6gen67.tsx`, qui en crée
 * une par session démarrée.
 */
export function creerGenerateurSansRepetition(
  varianteId: VarianteQuizIntegralesPrimitives,
): GenerateurExerciceQuizIntegralesPrimitives {
  const banque = BANQUE_QUIZ_INTEGRALES_PRIMITIVES[varianteId];
  let file: QuestionVraiFaux[] = [];

  return () => {
    if (file.length === 0) {
      file = melanger(banque);
    }
    const question = file.pop() as QuestionVraiFaux;
    return { variante: varianteId, question };
  };
}
