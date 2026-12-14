// Copie 6e (4h) de `src/entrainement/6e-6h/generateurs6e/exponentiellesProblemes/index.ts` (64gen11, « Fonctions exponentielles et logarithmes »).
/**
 * 64gen11 « Problèmes de croissance exponentielle » — copie 6e (4h) de 6gen12, SIX familles sur sept.
 *
 * Décomposition (familles gardées, écrans) — exercices du manuel 4h :
 * - A « évaluer ou dater, Q(t) = Q₀·rᵗ » (2 écrans : modèle, calcul) — ex. 3, 31 (nénuphar, fraction 1/2ᵏ),
 *   33 a et c (intérêts composés, dépréciation), 36 (doublement d'une population), 38 (immobilier) ;
 * - B « modèle complémentaire Q₀(1 − qⁿ) et seuil » (4 écrans : reste, complément, évaluation, seuil) — ex. 35 ;
 * - C « deux points, taux inconnu » (3 écrans : r, Q₀, évaluations) — ex. 4 c, 30, 41, 43 ;
 * - E « optimiser k·tⁿ·e^{−at} » (3 écrans : dérivée factorisée, temps du maximum, maximum) — ex. 39 ;
 * - F « saturation 1 − e^{−kt}, coûts et revenus » (4 écrans : limite, évaluation, personnes, bénéfice) — ex. 40 a ;
 * - G « seuil critique c + e^{k − at}, décision » (3 écrans : évaluations, temps seuil, décision) — ex. 34.
 * Retirée : D « asymptote non nulle, trois mesures » (T = L + C·rᵗ, rapport de deux écarts) — aucun exercice du manuel 4h.
 * Pièges, aides, saisie, corrigé, « Je bloque » et papier : ceux de 6gen12, inchangés.
 */
import type { ExerciceExponentiellesProblemes, FamilleExponentiellesProblemes } from "../../../../../6e-6h/core6e/exponentiellesProblemes.types";
import { construireA } from "./familles/A";
import { construireB } from "./familles/B";
import { construireC } from "./familles/C";
import { construireE } from "./familles/E";
import { construireF } from "./familles/F";
import { construireG } from "./familles/G";
import { tirerParmi } from "./aleatoire";

/** Familles gardées en 6e (4h) (D retirée). */
export type FamilleProblemes64 = Exclude<FamilleExponentiellesProblemes, "D">;

export const CATALOGUE_FAMILLES: { id: FamilleProblemes64; label: string }[] = [
  { id: "A", label: "A — Évaluer ou dater, Q(t) = Q₀·rᵗ" },
  { id: "B", label: "B — Modèle complémentaire (asymptote-objectif)" },
  { id: "C", label: "C — 2 points, taux inconnu" },
  { id: "E", label: "E — Optimisation puissance×exponentielle" },
  { id: "F", label: "F — Saturation donnée, coûts/revenus" },
  { id: "G", label: "G — Seuil critique, décision" },
];

const CONSTRUCTEURS: Record<FamilleProblemes64, () => ExerciceExponentiellesProblemes> = {
  A: construireA,
  B: construireB,
  C: construireC,
  E: construireE,
  F: construireF,
  G: construireG,
};

export function construireAvecFamilleId(id: FamilleProblemes64): ExerciceExponentiellesProblemes {
  return CONSTRUCTEURS[id]();
}

/** Tirage ÉQUIPROBABLE parmi les 6 familles gardées. */
export function genererExerciceExponentiellesProblemes(): ExerciceExponentiellesProblemes {
  return construireAvecFamilleId(tirerParmi(CATALOGUE_FAMILLES.map((c) => c.id)));
}
