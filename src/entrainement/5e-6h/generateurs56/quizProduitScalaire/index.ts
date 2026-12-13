// Copie (56gen152, « Géométrie vectorielle du plan et de l’espace », 13/12/2026) du quiz 56gen130 (`quizOrthogonalite`, lui-même copie de 56gen65 via 56gen81) — même mécanique, banque propre.
/**
 * Quiz vrai/faux 56gen152 « Géométrie vectorielle du plan et de l’espace » : tire une affirmation de la banque pré-écrite (`banque.ts`) du thème actif —
 * jamais de génération procédurale. Mécanique identique au quiz 56gen65 (`quizLimitesAsymptotes`, via 56gen81).
 */
import type { ExerciceQuizProduitScalaire, GenerateurExerciceQuizProduitScalaire, QuestionVraiFaux5e, VarianteQuizProduitScalaire } from "./core/quizProduitScalaire.types";
import { randomInt } from "./aleatoire";
import { BANQUE_QUIZ_PRODUIT_SCALAIRE } from "./banque";

/** Thèmes de la partie « produit scalaire » du chapitre « Géométrie vectorielle du plan et de l'espace », dans l'ordre du
 * cours, puis les pièges classiques. */
export const CATALOGUE_VARIANTES: { id: VarianteQuizProduitScalaire; label: string }[] = [
  { id: "nombreOuVecteur", label: "Nombre ou vecteur ?" },
  { id: "definition", label: "Définition et signe" },
  { id: "projection", label: "Projection orthogonale" },
  { id: "proprietes", label: "Propriétés du produit scalaire" },
  { id: "composantes", label: "Dans un repère orthonormé" },
  { id: "orthogonalite", label: "Vecteurs orthogonaux" },
  { id: "alKashi", label: "Théorème d'Al Kashi" },
  { id: "travail", label: "Travail d'une force" },
  { id: "piegesClassiques", label: "Pièges classiques" },
]

/** Taille RÉELLE de la banque d'un thème (`.claude/rules/quiz-generators.md`, piège du nombre fixe). */
export function nombreQuestions(varianteId: VarianteQuizProduitScalaire): number {
  return BANQUE_QUIZ_PRODUIT_SCALAIRE[varianteId].length;
}

/** Bornes min/max des tailles de thèmes, pour un texte d'accueil toujours exact. */
export function etendueNombreQuestions(): { min: number; max: number } {
  const tailles = CATALOGUE_VARIANTES.map((v) => nombreQuestions(v.id));
  return { min: Math.min(...tailles), max: Math.max(...tailles) };
}

function tirerQuestion(varianteId: VarianteQuizProduitScalaire): QuestionVraiFaux5e {
  const banque = BANQUE_QUIZ_PRODUIT_SCALAIRE[varianteId];
  return banque[randomInt(0, banque.length - 1)];
}

/** Construit un exercice pour un thème forcé (convention CLAUDE.md, "Catalogue de variantes...").
 * `overrides?.question` permet de forcer aussi la question précise (panneau dev, tests). */
export function construireAvecVarianteId(
  varianteId: VarianteQuizProduitScalaire,
  overrides?: { question?: QuestionVraiFaux5e },
): ExerciceQuizProduitScalaire {
  const question = overrides?.question ?? tirerQuestion(varianteId);
  return { variante: varianteId, question };
}

export function genererExerciceQuizProduitScalaire(): ExerciceQuizProduitScalaire {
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
 * sans cette précaution, le tirage indépendant habituel (`genererExerciceQuizProduitScalaire`) pourrait
 * répéter une question avant d'avoir couvert les autres. État interne (file mélangée, ré-mélangée
 * à chaque épuisement) enfermé dans la fermeture, jamais partagé entre deux appels de cette fonction
 * — voir `App5gen42.tsx`, qui en crée une par session démarrée.
 */
export function creerGenerateurSansRepetition(varianteId: VarianteQuizProduitScalaire): GenerateurExerciceQuizProduitScalaire {
  const banque = BANQUE_QUIZ_PRODUIT_SCALAIRE[varianteId];
  let file: QuestionVraiFaux5e[] = [];

  return () => {
    if (file.length === 0) {
      file = melanger(banque);
    }
    const question = file.pop() as QuestionVraiFaux5e;
    return { variante: varianteId, question };
  };
}
