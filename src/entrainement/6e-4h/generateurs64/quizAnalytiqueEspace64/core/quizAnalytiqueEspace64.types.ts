// Copie (64gen56, 6e (4h) « Géométrie analytique de l'espace », chantier GÉNÉRATEURS B du 14/12/2026) du quiz 56gen176 (5e (6h)) — même mécanique, banque propre (`banque.ts`).
/** Contrat du quiz vrai/faux 64gen56 « Géométrie analytique de l'espace » (6e (4h)) : un thème par notion du manuel 4h, plus les pièges classiques. */
export type VarianteQuizAnalytiqueEspace64 = "droites" | "plans" | "vecteurNormal" | "positions" | "troisPlans" | "systemes" | "piegesClassiques";

export interface QuestionVraiFaux5e {
  enonce: string;
  reponse: boolean;
  justification: string;
}

export interface ExerciceQuizAnalytiqueEspace64 {
  variante: VarianteQuizAnalytiqueEspace64;
  question: QuestionVraiFaux5e;
}

export type GenerateurExerciceQuizAnalytiqueEspace64 = () => ExerciceQuizAnalytiqueEspace64;
