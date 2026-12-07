// Copie 5e (6h) de `5e-4h/generateurs5e/quizDerivees5e/index.ts` (56gen101 ← 5gen43, chantier D2 « Dérivées et applications » du 07/12/2026) — copiée pour que les deux années puissent diverger.
/**
 * Couche A (5e) — "Dérivées et applications" (quiz vrai/faux), 5gen43, chapitre 5. Tire une question
 * dans la banque pré-écrite (`banque.ts`) du thème (variante) actif — jamais de génération
 * procédurale, voir `core5e/quizDerivees5e.types.ts`. Structure mécaniquement identique au quiz
 * vrai/faux du chapitre 4 (`generateurs5e/quizLimites5e/index.ts`, 5gen42), du chapitre 3
 * (`generateurs5e/quizSuites5e/index.ts`, 5gen41), du chapitre 2
 * (`generateurs5e/quizTrigonometrie5e/index.ts`, 5gen40), du chapitre 1
 * (`generateurs5e/quizFonctions5e/index.ts`, 5gen39) et au quiz vrai/faux 4e
 * (`generateurs/quizFonctionsReference/index.ts`, gen59-62).
 */
import type { ExerciceQuizDerivees5e, GenerateurExerciceQuizDerivees5e, QuestionVraiFaux5e, VarianteQuizDerivees5e } from "./core/quizDerivees5e.types";
import { randomInt } from "./aleatoire";
import { BANQUE_QUIZ_DERIVEES_ET_APPLICATIONS as BANQUE_QUIZ_DERIVEES_5E } from "./banque";

/** Copie 5e (6h) : vingt thèmes dans l'ordre des points du chapitre « Dérivées et applications » (dix thèmes nouveaux). */
export const CATALOGUE_VARIANTES: { id: VarianteQuizDerivees5e; label: string }[] = [
  { id: "calculParDefinition", label: "Calculer f′(a) par la définition" },
  { id: "definitionFormelle", label: "Nombre dérivé : la définition et le domaine de dérivabilité" },
  { id: "tangentes", label: "Tangentes et approximation affine" },
  { id: "exposantsRationnels", label: "Puissances à exposant rationnel et leurs dérivées" },
  { id: "fonctionDerivee", label: "Fonction dérivée — règles de dérivation" },
  { id: "derivableContinue", label: "Dérivable donc continue ; somme, produit, quotient" },
  { id: "composee", label: "Dérivée d'une fonction composée" },
  { id: "pointsNonDerivables", label: "Points où une fonction n'est pas dérivable" },
  { id: "lagrangeRolle", label: "Théorèmes de Lagrange et de Rolle" },
  { id: "reconnaissanceGraphique", label: "Signe de f′ et de f″ — variations et concavité" },
  { id: "etudeLocaleEtGraphique", label: "Étude locale et lecture graphique" },
  { id: "extremaBornes", label: "Extremums sur un intervalle fermé" },
  { id: "concavite", label: "Concavité et point d'inflexion" },
  { id: "etudeComplete", label: "Étudier une fonction" },
  { id: "hospital", label: "La règle de L'Hospital" },
  { id: "newtonRaphson", label: "La méthode de Newton-Raphson" },
  { id: "optimisation", label: "Optimisation géométrique" },
  { id: "economie", label: "Contexte économique" },
  { id: "mouvement", label: "Vitesse et position" },
  { id: "tauxLies", label: "Taux liés : des vitesses qui dépendent l'une de l'autre" },
];

/** Taille RÉELLE de la banque d'un thème (`.claude/rules/quiz-generators.md`, piège du nombre fixe). */
export function nombreQuestions(varianteId: VarianteQuizDerivees5e): number {
  return BANQUE_QUIZ_DERIVEES_5E[varianteId].length;
}

/** Bornes min/max des tailles de thèmes, pour un texte d'accueil toujours exact. */
export function etendueNombreQuestions(): { min: number; max: number } {
  const tailles = CATALOGUE_VARIANTES.map((v) => nombreQuestions(v.id));
  return { min: Math.min(...tailles), max: Math.max(...tailles) };
}

function tirerQuestion(varianteId: VarianteQuizDerivees5e): QuestionVraiFaux5e {
  const banque = BANQUE_QUIZ_DERIVEES_5E[varianteId];
  return banque[randomInt(0, banque.length - 1)];
}

/** Construit un exercice pour un thème forcé (convention CLAUDE.md, "Catalogue de variantes...").
 * `overrides?.question` permet de forcer aussi la question précise (panneau dev, tests). */
export function construireAvecVarianteId(
  varianteId: VarianteQuizDerivees5e,
  overrides?: { question?: QuestionVraiFaux5e },
): ExerciceQuizDerivees5e {
  const question = overrides?.question ?? tirerQuestion(varianteId);
  return { variante: varianteId, question };
}

export function genererExerciceQuizDerivees5e(): ExerciceQuizDerivees5e {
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
 * sans cette précaution, le tirage indépendant habituel (`genererExerciceQuizDerivees5e`) pourrait
 * répéter une question avant d'avoir couvert toutes les autres. État interne (file mélangée, ré-mélangée
 * à chaque épuisement) enfermé dans la fermeture, jamais partagé entre deux appels de cette fonction
 * — voir `App5gen43.tsx`, qui en crée une par session démarrée.
 */
export function creerGenerateurSansRepetition(varianteId: VarianteQuizDerivees5e): GenerateurExerciceQuizDerivees5e {
  const banque = BANQUE_QUIZ_DERIVEES_5E[varianteId];
  let file: QuestionVraiFaux5e[] = [];

  return () => {
    if (file.length === 0) {
      file = melanger(banque);
    }
    const question = file.pop() as QuestionVraiFaux5e;
    return { variante: varianteId, question };
  };
}
