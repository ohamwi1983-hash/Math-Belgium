/**
 * `56gen163` — « Distance d'un point à une droite » (5e (6h), « Géométrie analytique de l'espace », distances ; manuel :
 * synthèse 19 b (fig. 24), exploration 8 d, exercices 16 d–g, 27 c). COPIE 3D de 4e gen47 « Distance point-droite »
 * (méthode de synthèse) et de gen96 « Projeté orthogonal, symétrique » : dans l'espace, la perpendiculaire à d menée par P
 * n'est pas unique — on passe par le PLAN perpendiculaire à d mené par P. Chantier GÉNÉRATEURS A du 14/12/2026.
 *
 * DÉCOMPOSITION
 * - Raisonnement : (1) le plan π mené par P perpendiculairement à d a pour vecteur normal un vecteur directeur u de d ;
 *   (2) le point de percée Q de d dans π (substitution, λ) est la projection orthogonale de P sur d ; (3) dist(P ; d) =
 *   |PQ| ; (4) symétrique de P par rapport à d : P′ = 2Q − P.
 * - Pièges : (1) chercher « la » perpendiculaire à d par P (une infinité dans l'espace), vecteur normal = point de d ;
 *   (2) signe dans l'équation en λ ; (3) carré, valeur approchée ; (4) Q pris pour P′.
 * - Écrans : `plan` 4 (équation de π, λ, Q, distance) ; `symetrique` 2 (Q, P′).
 * - Aides : 1) la méthode (synth. 19 b) ; 2) les données de l'instance — jamais la valeur.
 * - Vérification : équation à un facteur près ; nombres et coordonnées exacts ; distance exacte (√).
 */
import type { DroiteE, PlanE, V3 } from "../communAnalytique";
import { add, dot, maxAbs, mul, norme2, orthogonalA, parmi, pointAleatoire, selonPoids, sub, vecteurEntier } from "../communAnalytique";

export type FamilleDPD = "plan" | "symetrique";
export const CATALOGUE_VARIANTES: { id: FamilleDPD; label: string }[] = [
  { id: "plan", label: "Distance par le plan perpendiculaire (point de percée)" },
  { id: "symetrique", label: "Projection et symétrique d'un point par rapport à une droite" },
];

export interface ExerciceDPD {
  famille: FamilleDPD;
  dr: DroiteE;
  P: V3;
  Q: V3;
  lambda: number;
  /** Plan perpendiculaire à d mené par P. */
  plan: PlanE;
  dist2: number;
}

function construire(famille: FamilleDPD): ExerciceDPD {
  for (;;) {
    const u = vecteurEntier(3, 1);
    const A = pointAleatoire(4);
    const lambda = parmi([-2, -1, 1, 2, 3]);
    const Q = add(A, mul(u, lambda));
    const w = mul(orthogonalA(u, 3), parmi([1, 1, 2, -1]));
    const P = add(Q, w);
    if (maxAbs(P) > 12 || maxAbs(Q) > 12) continue;
    const plan = { n: u, d: dot(u, P) };
    if (Math.abs(plan.d) > 40) continue;
    return { famille, dr: { A, u }, P, Q, lambda, plan, dist2: norme2(sub(P, Q)) };
  }
}

export function construireAvecVarianteId(id: string): ExerciceDPD {
  return construire((CATALOGUE_VARIANTES.find((c) => c.id === id)?.id ?? "plan") as FamilleDPD);
}
export function genererExerciceDPD(): ExerciceDPD {
  return construire(selonPoids<FamilleDPD>(["plan", "symetrique"], [70, 30]));
}
