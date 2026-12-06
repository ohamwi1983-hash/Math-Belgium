// Copie (56gen81, « Continuité », 06/12/2026) de la copie 5e (6h) du quiz 56gen65 (`quizLimitesAsymptotes`) — même mécanique, banque propre.
/** Contrat du quiz vrai/faux 56gen81 « Continuité » : un thème par point du chapitre, plus les pièges classiques. */
export type VarianteQuizContinuite = "continuiteReel" | "critereEpsilonDelta" | "continuiteIntervalle" | "partieEntiere" | "valeursIntermediaires" | "piegesClassiques";

export interface QuestionVraiFaux5e {
  enonce: string;
  reponse: boolean;
  justification: string;
}

export interface ExerciceQuizContinuite {
  variante: VarianteQuizContinuite;
  question: QuestionVraiFaux5e;
}

export type GenerateurExerciceQuizContinuite = () => ExerciceQuizContinuite;
