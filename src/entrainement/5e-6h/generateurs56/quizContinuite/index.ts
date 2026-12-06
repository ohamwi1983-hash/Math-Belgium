// Copie (56gen81, « Continuité », 06/12/2026) de la copie 5e (6h) du quiz 56gen65 (`quizLimitesAsymptotes`) — même mécanique, banque propre.
/**
 * Quiz vrai/faux 56gen81 « Continuité » : tire une affirmation de la banque pré-écrite (`banque.ts`) du thème actif —
 * jamais de génération procédurale. Mécanique identique au quiz 56gen65 (`quizLimitesAsymptotes`).
 */
import type { ExerciceQuizContinuite, GenerateurExerciceQuizContinuite, QuestionVraiFaux5e, VarianteQuizContinuite } from "./core/quizContinuite.types";
import { randomInt } from "./aleatoire";
import { BANQUE_QUIZ_CONTINUITE } from "./banque";

/** Thèmes dans l'ordre des points du chapitre « Continuité », puis les pièges classiques. */
export const CATALOGUE_VARIANTES: { id: VarianteQuizContinuite; label: string }[] = [
  { id: "continuiteReel", label: "Continuité en un réel" },
  { id: "critereEpsilonDelta", label: "Le critère ε–δ" },
  { id: "continuiteIntervalle", label: "Continuité sur un intervalle" },
  { id: "partieEntiere", label: "La fonction partie entière" },
  { id: "valeursIntermediaires", label: "Valeurs intermédiaires et Bolzano" },
  { id: "piegesClassiques", label: "Pièges classiques" },
];

/** Taille RÉELLE de la banque d'un thème (`.claude/rules/quiz-generators.md`, piège du nombre fixe). */
export function nombreQuestions(varianteId: VarianteQuizContinuite): number {
  return BANQUE_QUIZ_CONTINUITE[varianteId].length;
}

/** Bornes min/max des tailles de thèmes, pour un texte d'accueil toujours exact. */
export function etendueNombreQuestions(): { min: number; max: number } {
  const tailles = CATALOGUE_VARIANTES.map((v) => nombreQuestions(v.id));
  return { min: Math.min(...tailles), max: Math.max(...tailles) };
}

function tirerQuestion(varianteId: VarianteQuizContinuite): QuestionVraiFaux5e {
  const banque = BANQUE_QUIZ_CONTINUITE[varianteId];
  return banque[randomInt(0, banque.length - 1)];
}

/** Construit un exercice pour un thème forcé (convention CLAUDE.md, "Catalogue de variantes...").
 * `overrides?.question` permet de forcer aussi la question précise (panneau dev, tests). */
export function construireAvecVarianteId(
  varianteId: VarianteQuizContinuite,
  overrides?: { question?: QuestionVraiFaux5e },
): ExerciceQuizContinuite {
  const question = overrides?.question ?? tirerQuestion(varianteId);
  return { variante: varianteId, question };
}

export function genererExerciceQuizContinuite(): ExerciceQuizContinuite {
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
 * unique et compte autant d'exercices que de questions dans la banque de ce thème (`nombreQuestions`) :
 * sans cette précaution, le tirage indépendant habituel (`genererExerciceQuizContinuite`) pourrait
 * répéter une question avant d'avoir couvert les autres. État interne (file mélangée, ré-mélangée
 * à chaque épuisement) enfermé dans la fermeture, jamais partagé entre deux appels de cette fonction
 * — voir `App5gen42.tsx`, qui en crée une par session démarrée.
 */
export function creerGenerateurSansRepetition(varianteId: VarianteQuizContinuite): GenerateurExerciceQuizContinuite {
  const banque = BANQUE_QUIZ_CONTINUITE[varianteId];
  let file: QuestionVraiFaux5e[] = [];

  return () => {
    if (file.length === 0) {
      file = melanger(banque);
    }
    const question = file.pop() as QuestionVraiFaux5e;
    return { variante: varianteId, question };
  };
}
