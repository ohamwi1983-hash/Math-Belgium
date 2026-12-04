// Copie 5e (6h) de `5e-4h/generateurs5e/quizLimites5e/index.ts` (56gen65 ← 5gen42, chantier D2 « Limites et asymptotes » du 04/12/2026) — copiée pour que les deux années puissent diverger.
/**
 * Couche A (5e) — "Limites et asymptotes" (quiz vrai/faux), 5gen42, chapitre 4. Tire une question
 * dans la banque pré-écrite (`banque.ts`) du thème (variante) actif — jamais de génération
 * procédurale, voir `core5e/quizLimites5e.types.ts`. Structure mécaniquement identique au quiz
 * vrai/faux du chapitre 3 (`generateurs5e/quizSuites5e/index.ts`, 5gen41), du chapitre 2
 * (`generateurs5e/quizTrigonometrie5e/index.ts`, 5gen40), du chapitre 1
 * (`generateurs5e/quizFonctions5e/index.ts`, 5gen39) et au quiz vrai/faux 4e
 * (`generateurs/quizFonctionsReference/index.ts`, gen59-62).
 */
import type { ExerciceQuizLimites5e, GenerateurExerciceQuizLimites5e, QuestionVraiFaux5e, VarianteQuizLimites5e } from "./core/quizLimites5e.types";
import { randomInt } from "./aleatoire";
import { BANQUE_QUIZ_LIMITES_ET_ASYMPTOTES } from "./banque";

/** Copie 5e (6h) : thèmes dans l'ordre des points du chapitre « Limites et asymptotes » (six thèmes nouveaux). */
export const CATALOGUE_VARIANTES: { id: VarianteQuizLimites5e; label: string }[] = [
  { id: "operationsComposition", label: "Opérations sur les fonctions et composition" },
  { id: "gaucheDroiteExistence", label: "Gauche, droite et existence d'une limite" },
  { id: "definitionsFormelles", label: "Définir une limite avec précision (ε et δ)" },
  { id: "sandwichComparaison", label: "Théorème du sandwich et comparaison" },
  { id: "operationsEtFormes", label: "Opérations sur les limites et formes indéterminées" },
  { id: "droiteAcheveeComposee", label: "Calculs dans la droite achevée et limite d'une composée" },
  { id: "reconnaissanceEtCalcul", label: "Limites, reconnaissance et calcul" },
  { id: "limitesTrigonometriques", label: "Limites des fonctions trigonométriques" },
  { id: "asymptoteOblique", label: "Asymptote oblique" },
  { id: "fonctionsIrrationnelles", label: "Asymptotes des fonctions irrationnelles" },
  { id: "lectureGraphique", label: "Limites et asymptotes — lecture graphique" },
  { id: "limitesEnContexte", label: "Limites et asymptotes en contexte" },
  { id: "etudeComplete", label: "Étude complète d'une fonction" },
  { id: "piegesClassiques", label: "Pièges classiques" },
  { id: "transversal", label: "Synthèse transversale du chapitre" },
];

/** Taille RÉELLE de la banque d'un thème (`.claude/rules/quiz-generators.md`, piège du nombre fixe). */
export function nombreQuestions(varianteId: VarianteQuizLimites5e): number {
  return BANQUE_QUIZ_LIMITES_ET_ASYMPTOTES[varianteId].length;
}

/** Bornes min/max des tailles de thèmes, pour un texte d'accueil toujours exact. */
export function etendueNombreQuestions(): { min: number; max: number } {
  const tailles = CATALOGUE_VARIANTES.map((v) => nombreQuestions(v.id));
  return { min: Math.min(...tailles), max: Math.max(...tailles) };
}

function tirerQuestion(varianteId: VarianteQuizLimites5e): QuestionVraiFaux5e {
  const banque = BANQUE_QUIZ_LIMITES_ET_ASYMPTOTES[varianteId];
  return banque[randomInt(0, banque.length - 1)];
}

/** Construit un exercice pour un thème forcé (convention CLAUDE.md, "Catalogue de variantes...").
 * `overrides?.question` permet de forcer aussi la question précise (panneau dev, tests). */
export function construireAvecVarianteId(
  varianteId: VarianteQuizLimites5e,
  overrides?: { question?: QuestionVraiFaux5e },
): ExerciceQuizLimites5e {
  const question = overrides?.question ?? tirerQuestion(varianteId);
  return { variante: varianteId, question };
}

export function genererExerciceQuizLimites5e(): ExerciceQuizLimites5e {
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
 * sans cette précaution, le tirage indépendant habituel (`genererExerciceQuizLimites5e`) pourrait
 * répéter une question avant d'avoir couvert les autres. État interne (file mélangée, ré-mélangée
 * à chaque épuisement) enfermé dans la fermeture, jamais partagé entre deux appels de cette fonction
 * — voir `App5gen42.tsx`, qui en crée une par session démarrée.
 */
export function creerGenerateurSansRepetition(varianteId: VarianteQuizLimites5e): GenerateurExerciceQuizLimites5e {
  const banque = BANQUE_QUIZ_LIMITES_ET_ASYMPTOTES[varianteId];
  let file: QuestionVraiFaux5e[] = [];

  return () => {
    if (file.length === 0) {
      file = melanger(banque);
    }
    const question = file.pop() as QuestionVraiFaux5e;
    return { variante: varianteId, question };
  };
}
