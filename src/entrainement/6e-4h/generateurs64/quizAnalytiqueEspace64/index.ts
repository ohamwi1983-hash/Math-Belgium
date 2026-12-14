// Copie (64gen56, 6e (4h) « Géométrie analytique de l'espace », chantier GÉNÉRATEURS B du 14/12/2026) du quiz 56gen176 (5e (6h)) — même mécanique, banque propre (`banque.ts`).
/**
 * Quiz vrai/faux 64gen56 « Géométrie analytique de l'espace » (6e (4h)) : tire une affirmation de la banque pré-écrite (`banque.ts`) du
 * thème actif — jamais de génération procédurale. Mécanique identique au quiz 56gen176 (lui-même copie de 56gen152).
 */
import type { ExerciceQuizAnalytiqueEspace64, GenerateurExerciceQuizAnalytiqueEspace64, QuestionVraiFaux5e, VarianteQuizAnalytiqueEspace64 } from "./core/quizAnalytiqueEspace64.types";
import { randomInt } from "./aleatoire";
import { BANQUE_QUIZ_ANALYTIQUE_ESPACE_64 } from "./banque";

/** Thèmes du chapitre « Géométrie analytique de l'espace » (6e (4h)), dans l'ordre de la synthèse du manuel, puis les pièges
 * classiques. */
export const CATALOGUE_VARIANTES: { id: VarianteQuizAnalytiqueEspace64; label: string }[] = [
  { id: "droites", label: "Vecteur directeur, équations d'une droite" },
  { id: "plans", label: "Équations d'un plan, traces" },
  { id: "vecteurNormal", label: "Vecteur normal" },
  { id: "positions", label: "Parallélisme et orthogonalité" },
  { id: "troisPlans", label: "Intersection de plans, positions de trois plans" },
  { id: "systemes", label: "Méthode de Gauss et interprétation" },
  { id: "piegesClassiques", label: "Pièges classiques" },
];

/** Taille RÉELLE de la banque d'un thème (`.claude/rules/quiz-generators.md`, piège du nombre fixe). */
export function nombreQuestions(varianteId: VarianteQuizAnalytiqueEspace64): number {
  return BANQUE_QUIZ_ANALYTIQUE_ESPACE_64[varianteId].length;
}

/** Bornes min/max des tailles de thèmes, pour un texte d'accueil toujours exact. */
export function etendueNombreQuestions(): { min: number; max: number } {
  const tailles = CATALOGUE_VARIANTES.map((v) => nombreQuestions(v.id));
  return { min: Math.min(...tailles), max: Math.max(...tailles) };
}

function tirerQuestion(varianteId: VarianteQuizAnalytiqueEspace64): QuestionVraiFaux5e {
  const banque = BANQUE_QUIZ_ANALYTIQUE_ESPACE_64[varianteId];
  return banque[randomInt(0, banque.length - 1)];
}

/** Construit un exercice pour un thème forcé (convention CLAUDE.md, "Catalogue de variantes...").
 * `overrides?.question` permet de forcer aussi la question précise (panneau dev, tests). */
export function construireAvecVarianteId(
  varianteId: VarianteQuizAnalytiqueEspace64,
  overrides?: { question?: QuestionVraiFaux5e },
): ExerciceQuizAnalytiqueEspace64 {
  const question = overrides?.question ?? tirerQuestion(varianteId);
  return { variante: varianteId, question };
}

export function genererExerciceQuizAnalytiqueEspace64(): ExerciceQuizAnalytiqueEspace64 {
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
 * sans cette précaution, le tirage indépendant habituel (`genererExerciceQuizAnalytiqueEspace64`) pourrait
 * répéter une question avant d'avoir couvert les autres. État interne (file mélangée, ré-mélangée
 * à chaque épuisement) enfermé dans la fermeture, jamais partagé entre deux appels de cette fonction
 * — voir `App5gen42.tsx`, qui en crée une par session démarrée.
 */
export function creerGenerateurSansRepetition(varianteId: VarianteQuizAnalytiqueEspace64): GenerateurExerciceQuizAnalytiqueEspace64 {
  const banque = BANQUE_QUIZ_ANALYTIQUE_ESPACE_64[varianteId];
  let file: QuestionVraiFaux5e[] = [];

  return () => {
    if (file.length === 0) {
      file = melanger(banque);
    }
    const question = file.pop() as QuestionVraiFaux5e;
    return { variante: varianteId, question };
  };
}
