// Copie (64gen42, 6e (4h) « Calcul vectoriel dans l’espace », chantier GÉNÉRATEURS B du 14/12/2026) du quiz 56gen152 (5e (6h)) — même mécanique, banque propre (`banque.ts`).
/** Contrat du quiz vrai/faux 64gen42 « Calcul vectoriel dans l’espace » (6e (4h)) : un thème par notion du manuel 4h, plus les pièges classiques. */
export type VarianteQuizVecteursEspace64 = "repere" | "distances" | "vecteurs" | "colineaires" | "coplanaires" | "composantes" | "orthogonaux" | "piegesClassiques";

export interface QuestionVraiFaux5e {
  enonce: string;
  reponse: boolean;
  justification: string;
}

export interface ExerciceQuizVecteursEspace64 {
  variante: VarianteQuizVecteursEspace64;
  question: QuestionVraiFaux5e;
}

export type GenerateurExerciceQuizVecteursEspace64 = () => ExerciceQuizVecteursEspace64;
