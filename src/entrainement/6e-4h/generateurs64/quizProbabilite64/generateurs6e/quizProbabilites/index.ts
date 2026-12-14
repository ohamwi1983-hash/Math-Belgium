// Copie 6e (4h) de `src/entrainement/6e-6h/generateurs6e/quizProbabilites/index.ts` (64gen67, « Probabilité », chantier GÉNÉRATEURS B du 14/12/2026).
/**
 * 64gen67 « Probabilité — vrai ou faux » (6e (4h)) : mécanique copiée de 6gen69, banque TRIÉE ⁄ RÉÉCRITE (`banque.ts`), un
 * thème par point du cours 4h ; `nombreExercices` = taille réelle du thème.
 *
 * Couche A — "Probabilités" (quiz vrai/faux), 6gen69, ajout ultérieur au chapitre 6. Tire une
 * question dans la banque pré-écrite (`banque.ts`) du thème (variante) actif — jamais de génération
 * procédurale, voir `core6e/quizProbabilites.types.ts`. Structure identique à 6gen68
 * (`quizNombresComplexes`) et 6gen67/66/65/64.
 */
import type {
  ExerciceQuizProbabilites,
  GenerateurExerciceQuizProbabilites,
  QuestionVraiFaux,
  VarianteQuizProbabilites,
} from "../../core6e/quizProbabilites.types";
import { randomInt } from "./aleatoire";
import { BANQUE_QUIZ_PROBABILITE_64 as BANQUE_QUIZ_PROBABILITES } from "./banque";

/** Thèmes = points du cours « Probabilité » de la 6e (4h), dans l'ordre de la synthèse (ids du plan du COURS entre
 * parenthèses) : experience-aleatoire, operations-evenements, frequence-probabilite, proprietes, equiprobabilite,
 * arbre-pondere, venn-tableau, probabilite-conditionnelle. */
export const CATALOGUE_VARIANTES: { id: VarianteQuizProbabilites; label: string }[] = [
  { id: "experienceAleatoire", label: "Expérience aléatoire et événements" },
  { id: "operations", label: "Opérations sur les événements, incompatibles, indépendants" },
  { id: "frequence", label: "Fréquence et probabilité" },
  { id: "proprietes", label: "Propriétés des probabilités" },
  { id: "equiprobabilite", label: "Équiprobabilité" },
  { id: "arbre", label: "Arbre pondéré" },
  { id: "vennTableau", label: "Diagramme de Venn et tableau à double entrée" },
  { id: "conditionnelle", label: "Probabilité conditionnelle" },
];

/** Taille RÉELLE de la banque d'un thème (`.claude/rules/quiz-generators.md`, piège du nombre fixe). */
export function nombreQuestions(varianteId: VarianteQuizProbabilites): number {
  return BANQUE_QUIZ_PROBABILITES[varianteId].length;
}

/** Bornes min/max des tailles de thèmes, pour un texte d'accueil toujours exact. */
export function etendueNombreQuestions(): { min: number; max: number } {
  const tailles = CATALOGUE_VARIANTES.map((v) => nombreQuestions(v.id));
  return { min: Math.min(...tailles), max: Math.max(...tailles) };
}

function tirerQuestion(varianteId: VarianteQuizProbabilites): QuestionVraiFaux {
  const banque = BANQUE_QUIZ_PROBABILITES[varianteId];
  return banque[randomInt(0, banque.length - 1)];
}

/** Construit un exercice pour un thème forcé (convention CLAUDE.md, "Catalogue de variantes...").
 * `overrides?.question` permet de forcer aussi la question précise (panneau dev, tests). */
export function construireAvecVarianteId(
  varianteId: VarianteQuizProbabilites,
  overrides?: { question?: QuestionVraiFaux },
): ExerciceQuizProbabilites {
  const question = overrides?.question ?? tirerQuestion(varianteId);
  return { variante: varianteId, question };
}

export function genererExerciceQuizProbabilites(): ExerciceQuizProbabilites {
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
 * cette précaution, le tirage indépendant habituel (`genererExerciceQuizProbabilites`) pourrait
 * répéter une question avant d'avoir couvert les 34 autres. État interne (file mélangée,
 * ré-mélangée à chaque épuisement) enfermé dans la fermeture, jamais partagé entre deux appels de
 * cette fonction — voir `App6gen69.tsx`, qui en crée une par session démarrée.
 */
export function creerGenerateurSansRepetition(
  varianteId: VarianteQuizProbabilites,
): GenerateurExerciceQuizProbabilites {
  const banque = BANQUE_QUIZ_PROBABILITES[varianteId];
  let file: QuestionVraiFaux[] = [];

  return () => {
    if (file.length === 0) {
      file = melanger(banque);
    }
    const question = file.pop() as QuestionVraiFaux;
    return { variante: varianteId, question };
  };
}
