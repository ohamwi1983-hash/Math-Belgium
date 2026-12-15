// Copie 6e (4h) de `src/entrainement/6e-6h/generateurs6e/quizVariablesAleatoires/index.ts` (64gen97, « Variables aléatoires et lois de probabilités », chantier GÉNÉRATEURS B du 15/12/2026).
/**
 * Décomposition 6e (4h) — `64gen97` « Variables aléatoires et lois de probabilités — vrai ou faux » (copie de la mécanique
 * de `6gen71`, chantier GÉNÉRATEURS B du 15/12/2026) : un thème par point du cours 4h, banque TRIÉE ⁄ réécrite `banque.ts`
 * (matière 4h seulement, sources annotées) ; session = toutes les affirmations du thème (`nombreQuestions` = taille
 * réelle), sans répétition.
 *
 * Couche A — "Variables aléatoires et lois de probabilités" (quiz vrai/faux), 6gen71, chapitre 8
 * de 6e (6h). Tire une question dans la banque pré-écrite (`banque.ts`) du thème
 * (variante) actif — jamais de génération procédurale, voir `core6e/quizVariablesAleatoires.types.ts`.
 * Structure identique à 6gen70 (`quizCombinatoire`) et 6gen69/68/67/66/65.
 */
import type {
  ExerciceQuizVariablesAleatoires,
  GenerateurExerciceQuizVariablesAleatoires,
  QuestionVraiFaux,
  VarianteQuizVariablesAleatoires,
} from "../../core6e/quizVariablesAleatoires.types";
import { randomInt } from "./aleatoire";
import { BANQUE_QUIZ_LOIS_64 as BANQUE_QUIZ_VARIABLES_ALEATOIRES } from "./banque";

export const CATALOGUE_VARIANTES: { id: VarianteQuizVariablesAleatoires; label: string }[] = [
  { id: "variableDiscrete", label: "Variable aléatoire discrète et sa loi" },
  { id: "esperanceVariance", label: "Espérance, variance et écart-type" },
  { id: "loiUniformeDiscrete", label: "Loi uniforme discrète" },
  { id: "loiBinomiale", label: "Loi binomiale" },
  { id: "variableContinue", label: "Variable aléatoire continue et densité" },
  { id: "discreteOuContinue", label: "Discrète ou continue ?" },
  { id: "loiUniformeContinue", label: "Loi uniforme continue" },
  { id: "loiNormale", label: "Loi normale et courbe de Gauss" },
  { id: "calculerLoiNormale", label: "Calculer une probabilité avec la loi normale" },
  { id: "suitLoiNormale", label: "Une série suit-elle une loi normale ?" },
  { id: "approximationNormale", label: "Approcher une loi binomiale par une loi normale" },
  { id: "loiPoisson", label: "Loi de Poisson (complément)" },
];

/** Taille RÉELLE de la banque d'un thème (jamais une constante : `.claude/rules/quiz-generators.md`). */
export function nombreQuestions(varianteId: VarianteQuizVariablesAleatoires): number {
  return BANQUE_QUIZ_VARIABLES_ALEATOIRES[varianteId].length;
}

/** Bornes min/max des tailles de thèmes, pour un texte d'accueil toujours exact. */
export function etendueNombreQuestions(): { min: number; max: number } {
  const tailles = CATALOGUE_VARIANTES.map((v) => nombreQuestions(v.id));
  return { min: Math.min(...tailles), max: Math.max(...tailles) };
}

function tirerQuestion(varianteId: VarianteQuizVariablesAleatoires): QuestionVraiFaux {
  const banque = BANQUE_QUIZ_VARIABLES_ALEATOIRES[varianteId];
  return banque[randomInt(0, banque.length - 1)];
}

/** Construit un exercice pour un thème forcé (convention CLAUDE.md, "Catalogue de variantes...").
 * `overrides?.question` permet de forcer aussi la question précise (panneau dev, tests). */
export function construireAvecVarianteId(
  varianteId: VarianteQuizVariablesAleatoires,
  overrides?: { question?: QuestionVraiFaux },
): ExerciceQuizVariablesAleatoires {
  const question = overrides?.question ?? tirerQuestion(varianteId);
  return { variante: varianteId, question };
}

export function genererExerciceQuizVariablesAleatoires(): ExerciceQuizVariablesAleatoires {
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
 * cette précaution, le tirage indépendant habituel (`genererExerciceQuizVariablesAleatoires`)
 * pourrait répéter une question avant d'avoir couvert les autres. État interne (file mélangée,
 * ré-mélangée à chaque épuisement) enfermé dans la fermeture, jamais partagé entre deux appels de
 * cette fonction — voir `App6gen71.tsx`, qui en crée une par session démarrée.
 */
export function creerGenerateurSansRepetition(
  varianteId: VarianteQuizVariablesAleatoires,
): GenerateurExerciceQuizVariablesAleatoires {
  const banque = BANQUE_QUIZ_VARIABLES_ALEATOIRES[varianteId];
  let file: QuestionVraiFaux[] = [];

  return () => {
    if (file.length === 0) {
      file = melanger(banque);
    }
    const question = file.pop() as QuestionVraiFaux;
    return { variante: varianteId, question };
  };
}
