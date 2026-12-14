/**
 * `56gen164` — « Perpendiculaire commune et distance de deux droites gauches » (5e (6h), « Géométrie analytique de
 * l'espace », distances ; manuel : exercices 15 c et 32 ; lien avec « Orthogonalité dans l'espace » : la perpendiculaire
 * commune). NOUVEAU (l'espace seulement). Chantier GÉNÉRATEURS A du 14/12/2026.
 *
 * DÉCOMPOSITION
 * - Raisonnement : (1) un point P de d₁ et un point Q de d₂ s'écrivent avec DEUX paramètres (λ sur d₁, μ sur d₂) ;
 *   (2) la droite PQ est la perpendiculaire commune quand PQ est orthogonal aux deux vecteurs directeurs :
 *   PQ • u₁ = 0 et PQ • u₂ = 0 — deux équations du premier degré en λ et μ ; (3) on résout ce système ; (4) on calcule
 *   P et Q ; (5) la distance des deux droites est |PQ|.
 * - Pièges : (1) le même paramètre pour les deux droites ; (2) PQ écrit « P − Q », produit scalaire avec les points au
 *   lieu des vecteurs directeurs ; (3) erreurs de calcul dans le système ; (5) valeur approchée, carré.
 * - Écrans : 6 — première équation (PQ • u₁ = 0, saisie libre jugée à un facteur près, aperçu KaTeX), seconde équation,
 *   λ et μ, P, Q, distance. Les écrans se suivent : chaque récapitulatif donne la base de l'écran suivant.
 * - Aides : 1) la condition du cours ; 2) les composantes de PQ en fonction de λ et μ pour l'instance — jamais
 *   l'équation réduite ni les valeurs.
 * - Vérification : équations à un facteur près ; λ, μ, P, Q exacts ; distance exacte (√).
 */
import type { DroiteE, V3 } from "../communAnalytique";
import { add, colineaires, cross, maxAbs, mul, norme2, parmi, pointAleatoire, primitif, sub, vecteurEntier } from "../communAnalytique";

export type FamillePC = "systeme";
export const CATALOGUE_VARIANTES: { id: FamillePC; label: string }[] = [{ id: "systeme", label: "Perpendiculaire commune par un système en λ et μ" }];

export interface ExercicePC {
  famille: FamillePC;
  d1: DroiteE;
  d2: DroiteE;
  lambda: number;
  mu: number;
  P: V3;
  Q: V3;
  dist2: number;
}

function construire(): ExercicePC {
  for (;;) {
    const u1 = vecteurEntier(3, 1);
    const u2 = vecteurEntier(3, 1);
    if (colineaires(u1, u2)) continue;
    const n = primitif(cross(u1, u2));
    if (maxAbs(n) > 6) continue;
    const P = pointAleatoire(3);
    const Q = add(P, mul(n, parmi([1, -1, 1, 2])));
    const lambda = parmi([-2, -1, 1, 2]);
    const mu = parmi([-2, -1, 1, 2, 3]);
    const A1 = sub(P, mul(u1, lambda));
    const A2 = sub(Q, mul(u2, mu));
    if (maxAbs(A1) > 10 || maxAbs(A2) > 10 || maxAbs(Q) > 10) continue;
    return { famille: "systeme", d1: { A: A1, u: u1 }, d2: { A: A2, u: u2 }, lambda, mu, P, Q, dist2: norme2(sub(Q, P)) };
  }
}

export function construireAvecVarianteId(id: string): ExercicePC {
  void id;
  return construire();
}
export function genererExercicePC(): ExercicePC {
  return construire();
}
