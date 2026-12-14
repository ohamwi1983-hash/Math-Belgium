/**
 * `56gen171` — « Règle de Cramer » (5e (6h), « Géométrie analytique de l'espace » ; manuel : synthèse 23 (11.12, 11.13)
 * et ses deux exemples, exercice 17 série 1). NOUVEAU (chantier GÉNÉRATEURS B, 14/12/2026).
 *
 * DÉCOMPOSITION
 * - Raisonnement : 1) toujours |A| d'abord (A = matrice des coefficients) : |A| ≠ 0 ⇔ système de Cramer ; 2) A_i =
 *   A dont la i-ème COLONNE est remplacée par la colonne des termes indépendants ; 3) x_i = |A_i| ⁄ |A| ; 4) S = {(…)}.
 * - Pièges : 1) |A| oublié ou mal calculé ; 2) termes indépendants mis à la place d'une LIGNE ; colonne de x remplacée
 *   pour calculer y ; 3) |A| ⁄ |A_i| (fraction renversée), signe ; fraction non simplifiée acceptée (valeur exacte).
 * - Écrans : `deux` 4 (|A|, |A₁|, |A₂|, (x ; y)) ; `trois` 5 (|A|, |A₁|, |A₂|, |A₃|, (x ; y ; z)).
 * - Aides : 1) la règle ; 2) la matrice A_i écrite pour l'instance (sans sa valeur) ⁄ la division à faire.
 * - Vérification : entiers et fractions exacts ; messages ciblés (ligne au lieu de colonne, fraction renversée).
 */
import type { Mat } from "../communSystemes";
import { det, ent, entNonNul, produitMatVec, selonPoids } from "../communSystemes";

export type FamilleCR = "deux" | "trois";
export const CATALOGUE_VARIANTES: { id: FamilleCR; label: string }[] = [
  { id: "deux", label: "Deux équations, deux inconnues" },
  { id: "trois", label: "Trois équations, trois inconnues" },
];

export interface ExerciceCR {
  famille: FamilleCR;
  A: Mat;
  b: number[];
}

/** A dont la LIGNE i est remplacée par b (erreur typique). */
export const remplacerLigne = (A: Mat, i: number, b: number[]): Mat => A.map((l, k) => (k === i ? [...b] : [...l]));

function construire(f: FamilleCR): ExerciceCR {
  for (;;) {
    if (f === "deux") {
      const A = [
        [entNonNul(-6, 6), entNonNul(-6, 6)],
        [entNonNul(-6, 6), entNonNul(-6, 6)],
      ];
      const b = [ent(-9, 9), ent(-9, 9)];
      const d = det(A);
      if (d === 0 || b.every((x) => x === 0)) continue;
      return { famille: f, A, b };
    }
    const A = Array.from({ length: 3 }, () => Array.from({ length: 3 }, () => ent(-4, 4)));
    if (A.flat().filter((x) => x === 0).length > 2) continue;
    const s = [ent(-3, 3), ent(-3, 3), ent(-3, 3)];
    if (s.filter((x) => x === 0).length > 1) continue;
    const d = det(A);
    if (d === 0 || Math.abs(d) > 60) continue;
    const b = produitMatVec(A, s);
    if (b.some((x) => Math.abs(x) > 20)) continue;
    return { famille: f, A, b };
  }
}

export const construireAvecVarianteId = (id: string): ExerciceCR => construire((CATALOGUE_VARIANTES.find((c) => c.id === id)?.id ?? "deux") as FamilleCR);
export const genererExerciceCR = (): ExerciceCR => construire(selonPoids<FamilleCR>(["deux", "trois"], [45, 55]));
