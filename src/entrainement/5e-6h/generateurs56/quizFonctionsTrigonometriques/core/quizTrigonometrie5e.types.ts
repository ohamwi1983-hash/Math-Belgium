// Copie 5e (6h) de `5e-4h/core5e/quizTrigonometrie5e.types.ts` (56gen42 ← 5gen40, chantier D2 du 02/12/2026) — copiée pour que les deux années puissent diverger.
/**
 * Couche core (5e) — contrat pour "Trigonométrie" (quiz vrai/faux, chapitre 2, 5gen40). Réplique
 * mécaniquement le contrat du quiz vrai/faux chapitre 1 (`core5e/quizFonctions5e.types.ts`, 5gen39),
 * adapté aux thèmes propres à ce chapitre 5e — jamais de contrat partagé entre les deux chantiers
 * (CLAUDE.md, "Chantier 5e FWB (4h)"), ni entre deux chapitres du même chantier.
 */
/** 5e (6h), 56gen42 : thèmes « équations », « extremums » et « produit nul / substitution » retirés ; cercle
 * trigonométrique, fonctions sin / cos / tan, angles associés et son / courant / marées ajoutés. */
export type VarianteQuizTrigonometrie5e =
  | "arcsEtSecteurs"
  | "cercleTrigonometrique"
  | "fonctionsTrigonometriques"
  | "anglesAssocies"
  | "parametresSinusoide"
  | "graphesSinusoides"
  | "geometrieEtModelisation"
  | "sonCourantMarees";

export interface QuestionVraiFaux5e {
  enonce: string;
  reponse: boolean;
  justification: string;
}

export interface ExerciceQuizTrigonometrie5e {
  variante: VarianteQuizTrigonometrie5e;
  question: QuestionVraiFaux5e;
}

export type GenerateurExerciceQuizTrigonometrie5e = () => ExerciceQuizTrigonometrie5e;
