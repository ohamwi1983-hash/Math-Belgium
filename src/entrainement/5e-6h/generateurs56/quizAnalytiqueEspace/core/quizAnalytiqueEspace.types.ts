// Copie (56gen176, « Géométrie analytique de l'espace », 14/12/2026) du quiz 56gen152 (`quizProduitScalaire`, lui-même copie de 56gen130 via 56gen65) — même mécanique, banque propre.
/** Contrat du quiz vrai/faux 56gen176 « Géométrie analytique de l'espace » : un thème par point du chapitre, plus les pièges classiques. */
export type VarianteQuizAnalytiqueEspace = "droites" | "plans" | "vecteurNormal" | "positions" | "matrices" | "determinants" | "systemes" | "cramer" | "piegesClassiques";

export interface QuestionVraiFaux5e {
  enonce: string;
  reponse: boolean;
  justification: string;
}

export interface ExerciceQuizAnalytiqueEspace {
  variante: VarianteQuizAnalytiqueEspace;
  question: QuestionVraiFaux5e;
}

export type GenerateurExerciceQuizAnalytiqueEspace = () => ExerciceQuizAnalytiqueEspace;
