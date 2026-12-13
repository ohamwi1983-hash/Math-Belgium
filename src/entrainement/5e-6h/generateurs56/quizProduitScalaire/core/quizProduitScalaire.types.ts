// Copie (56gen152, « Géométrie vectorielle du plan et de l’espace », 13/12/2026) du quiz 56gen130 (`quizOrthogonalite`, lui-même copie de 56gen65 via 56gen81) — même mécanique, banque propre.
/** Contrat du quiz vrai/faux 56gen152 « Géométrie vectorielle du plan et de l’espace » : un thème par point du chapitre, plus les pièges classiques. */
export type VarianteQuizProduitScalaire = "nombreOuVecteur" | "definition" | "projection" | "proprietes" | "composantes" | "orthogonalite" | "alKashi" | "travail" | "piegesClassiques";

export interface QuestionVraiFaux5e {
  enonce: string;
  reponse: boolean;
  justification: string;
}

export interface ExerciceQuizProduitScalaire {
  variante: VarianteQuizProduitScalaire;
  question: QuestionVraiFaux5e;
}

export type GenerateurExerciceQuizProduitScalaire = () => ExerciceQuizProduitScalaire;
