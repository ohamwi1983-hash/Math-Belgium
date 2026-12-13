// Copie (56gen130, « Orthogonalité dans l’espace », 13/12/2026) de la copie 5e (6h) du quiz 56gen65 (`quizLimitesAsymptotes`, via 56gen81) — même mécanique, banque propre.
/** Contrat du quiz vrai/faux 56gen130 « Orthogonalité dans l’espace » : un thème par point du chapitre, plus les pièges classiques. */
export type VarianteQuizOrthogonalite = "droitesOrthogonales" | "droitePlan" | "plansPerpendiculaires" | "perpendiculaireCommune" | "distances" | "planMediateur" | "piegesClassiques";

export interface QuestionVraiFaux5e {
  enonce: string;
  reponse: boolean;
  justification: string;
}

export interface ExerciceQuizOrthogonalite {
  variante: VarianteQuizOrthogonalite;
  question: QuestionVraiFaux5e;
}

export type GenerateurExerciceQuizOrthogonalite = () => ExerciceQuizOrthogonalite;
