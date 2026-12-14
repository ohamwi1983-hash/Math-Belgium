/**
 * `56gen162` — « Distance d'un point à un plan » (5e (6h), « Géométrie analytique de l'espace », distances ; manuel :
 * synthèse 19 a (fig. 23), exercices 4 b, 16 a–c, h–j, 26 c, 27 b). COPIE 3D de 4e gen47 « Distance point-droite »
 * (méthode de synthèse : perpendiculaire, pied, distance — puis la formule) et de gen96 « Projeté orthogonal, symétrique ».
 * Chantier GÉNÉRATEURS A du 14/12/2026.
 *
 * DÉCOMPOSITION
 * - Raisonnement : (1) la droite d menée par P perpendiculairement à π a pour vecteur directeur un vecteur normal n de π ;
 *   (2) son point de percée Q dans π (substitution, λ) est la projection orthogonale de P ; (3) dist(P ; π) = |PQ| ;
 *   (4) formule (ex. 4 b) : |ax_P + by_P + cz_P − d| ⁄ √(a² + b² + c²) ; (5) deux plans parallèles : la distance d'un point
 *   de l'un à l'autre ; (6) symétrique de P : P′ = 2Q − P (Q milieu de [PP′]).
 * - Pièges : (1) vecteur directeur du plan au lieu du normal ; (2) erreur de signe dans l'équation en λ ; (3) valeur
 *   approchée ; carré de la distance ; (4) oublier la valeur absolue ou la racine ; (6) prendre Q pour le symétrique.
 * - Écrans : `projection` 4 (paramétriques de la perpendiculaire, λ, Q, distance) ; `formule` 2 (numérateur signé,
 *   distance) ; `paralleles` 2 (un point de α, distance) ; `symetrique` 2 (projection Q, symétrique P′).
 * - Aides : 1) la méthode du cours ; 2) les données de l'instance placées dans la formule — jamais la valeur.
 * - Vérification : paramétriques (tout point, tout multiple) ; nombres et coordonnées exacts ; distance exacte (√ ⁄ sqrt),
 *   décimal proche refusé sans tentative.
 */
import type { PlanE, V3 } from "../communAnalytique";
import { add, dot, entNonNul, maxAbs, mul, norme2, parmi, planPar, pointAleatoire, selonPoids, v3, vecteurEntier } from "../communAnalytique";

export type FamilleDPP = "projection" | "formule" | "paralleles" | "symetrique";
export const CATALOGUE_VARIANTES: { id: FamilleDPP; label: string }[] = [
  { id: "projection", label: "Distance par la projection orthogonale (point de percée)" },
  { id: "formule", label: "Distance par la formule" },
  { id: "paralleles", label: "Distance entre deux plans parallèles" },
  { id: "symetrique", label: "Projection et symétrique d'un point par rapport à un plan" },
];

export interface ExerciceDPP {
  famille: FamilleDPP;
  plan: PlanE;
  /** Second plan (`paralleles`). */
  plan2: PlanE;
  P: V3;
  Q: V3;
  k: number;
  /** Distance au carré (exacte) et distance. */
  dist2: number;
  dist: number;
}

function construire(famille: FamilleDPP): ExerciceDPP {
  for (;;) {
    const n = vecteurEntier(4, famille === "paralleles" ? 0 : 1);
    const Q = pointAleatoire(4);
    const plan = planPar(Q, n);
    const k = parmi([-2, -1, 1, 2]);
    const P = add(Q, mul(n, k));
    if (maxAbs(P) > 12 || Math.abs(plan.d) > 30) continue;
    const dist2 = k * k * norme2(n);
    if (Math.sqrt(dist2) === Math.round(Math.sqrt(dist2)) && Math.random() < 0.5) continue;
    const plan2 = { n, d: plan.d + k * norme2(n) };
    if (famille === "paralleles" && Math.abs(plan2.d) > 40) continue;
    void entNonNul;
    void dot;
    return { famille, plan, plan2, P, Q, k, dist2, dist: Math.sqrt(dist2) };
  }
}

export function construireAvecVarianteId(id: string): ExerciceDPP {
  return construire((CATALOGUE_VARIANTES.find((c) => c.id === id)?.id ?? "projection") as FamilleDPP);
}
export function genererExerciceDPP(): ExerciceDPP {
  return construire(selonPoids<FamilleDPP>(["projection", "formule", "paralleles", "symetrique"], [35, 25, 20, 20]));
}
export type { V3 };
export const zero = v3(0, 0, 0);
