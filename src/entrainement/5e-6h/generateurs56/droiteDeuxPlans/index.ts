/**
 * `56gen154` — « Droite donnée par deux plans » (5e (6h), « Géométrie analytique de l'espace », droites ; manuel :
 * synthèse 4 et synthèse 12 (conséquence : une droite = l'intersection de deux plans), exercices 7 série 2 et 2 c).
 * NOUVEAU (l'espace seulement : dans le plan, une droite a UNE équation). Chantier GÉNÉRATEURS A du 14/12/2026.
 *
 * DÉCOMPOSITION
 * - Raisonnement : (1) une droite de l'espace est l'intersection de deux plans non parallèles ; (2) pour passer à des
 *   équations paramétriques, on choisit une coordonnée comme paramètre (z = λ) et on résout le système en x et y
 *   (combinaison ou substitution) ; (3) les coefficients de λ forment un vecteur directeur ; (4) droite perpendiculaire à
 *   un plan : un vecteur normal du plan est un vecteur directeur de la droite (synth. 17).
 * - Pièges : (2) signe en passant λ dans le second membre, résolution du système 2 × 2 ; (3) prendre un vecteur NORMAL
 *   d'un des deux plans pour un vecteur directeur ; (4) prendre un vecteur directeur du plan au lieu du vecteur normal ;
 *   point qui ne vérifie qu'UNE des deux équations.
 * - Écrans : `systeme` 3 (x en fonction de λ, y en fonction de λ, vecteur directeur) ; `planRepere` 3 (un point de d, un
 *   vecteur directeur, des équations paramétriques — ex. 7 série 2 a : d = Oxy ∩ π) ; `orthogonale` 3 (vecteur
 *   directeur, paramétriques, cartésiennes — ex. 7 série 2 b).
 * - Aides : 1) la méthode du cours ; 2) le système réécrit pour l'instance (z remplacé par λ, plan du repère) — jamais
 *   la valeur attendue.
 * - Vérification : x et y comparés coefficient par coefficient (le paramètre peut s'appeler λ, k ou t) ; vecteur
 *   directeur : tout multiple non nul ; un point de d : tout point qui vérifie les DEUX équations ; paramétriques et
 *   cartésiennes : toute écriture juste (`communAnalytique/etapes.ts`).
 */
import type { DroiteE, PlanE, V3 } from "../communAnalytique";
import { colineaires, cross, ent, maxAbs, nbZeros, orthogonalA, parmi, planPar, pointAleatoire, primitif, selonPoids, v3, vecteurEntier } from "../communAnalytique";

export type FamilleDP = "systeme" | "planRepere" | "orthogonale";
export const CATALOGUE_VARIANTES: { id: FamilleDP; label: string }[] = [
  { id: "systeme", label: "Des équations cartésiennes aux équations paramétriques (z = λ)" },
  { id: "planRepere", label: "Intersection d'un plan et d'un plan du repère" },
  { id: "orthogonale", label: "Droite perpendiculaire à un plan, par un point" },
];

export interface ExerciceDP {
  famille: FamilleDP;
  dr: DroiteE;
  p1: PlanE;
  p2: PlanE;
  /** Plan du repère (`planRepere`) : 0 → x = 0 (Oyz), 1 → y = 0 (Oxz), 2 → z = 0 (Oxy). */
  axeNul: number;
}

function construire(famille: FamilleDP): ExerciceDP {
  if (famille === "systeme") {
    for (;;) {
      const A = v3(ent(-4, 4), ent(-4, 4), 0);
      const u = v3(ent(-3, 3), ent(-3, 3), 1);
      if (u.x === 0 && u.y === 0) continue;
      const n1 = orthogonalA(u, 4);
      const n2 = orthogonalA(u, 4);
      if (colineaires(n1, n2) || nbZeros(n1) > 1 || nbZeros(n2) > 1) continue;
      const p1 = planPar(A, n1);
      const p2 = planPar(A, n2);
      if (Math.abs(p1.d) > 20 || Math.abs(p2.d) > 20) continue;
      return { famille, dr: { A, u }, p1, p2, axeNul: 2 };
    }
  }
  if (famille === "planRepere") {
    for (;;) {
      const axeNul = parmi([2, 2, 1, 0]);
      const n = vecteurEntier(5, 0);
      const c = [ent(-4, 4), ent(-4, 4), ent(-4, 4)];
      c[axeNul] = 0;
      const A = v3(c[0], c[1], c[2]);
      const e = [v3(1, 0, 0), v3(0, 1, 0), v3(0, 0, 1)][axeNul];
      const u = primitif(cross(n, e));
      const p1 = planPar(A, e);
      const p2 = planPar(A, n);
      if (Math.abs(p2.d) > 24 || maxAbs(u) > 5) continue;
      return { famille, dr: { A, u }, p1, p2, axeNul };
    }
  }
  // orthogonale : M et π ; d de vecteur directeur n.
  const M = pointAleatoire(5);
  const n = vecteurEntier(5, 1);
  const Q = pointAleatoire(4);
  const p1 = planPar(Q, n);
  return { famille, dr: { A: M, u: n }, p1, p2: p1, axeNul: 2 };
}

export function construireAvecVarianteId(id: string): ExerciceDP {
  return construire((CATALOGUE_VARIANTES.find((c) => c.id === id)?.id ?? "systeme") as FamilleDP);
}
export function genererExerciceDP(): ExerciceDP {
  return construire(selonPoids<FamilleDP>(["systeme", "planRepere", "orthogonale"], [40, 30, 30]));
}
export type { V3 };
