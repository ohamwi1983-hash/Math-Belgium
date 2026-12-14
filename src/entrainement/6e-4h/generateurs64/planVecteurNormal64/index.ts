// Copie 6e (4h) de `5e-6h/generateurs56/planVecteurNormal/index.ts` (64gen46 ← 56gen156, chantier GÉNÉRATEURS A du chapitre 4 « Géométrie analytique de l'espace », 14/12/2026) — copiée pour que les deux années puissent diverger.
/**
 * `64gen46` — « Plan et vecteur normal » (6e (4h), « Géométrie analytique de l'espace », vecteur normal ; manuel 4h :
 * synthèse 5 (4.2 vecteur normal ; π ≡ a(x − x_A) + b(y − y_A) + c(z − z_A) = 0, par la relation entre les composantes de
 * vecteurs orthogonaux ; exemple → x − 2y + 3z = −11), synthèse 8 (plans parallèles ⁄ droite perpendiculaire à un plan),
 * exercices 7 b, 11 série 1 c et série 2 a–c). Copie de 56gen156 (5e (6h)). Jamais « produit scalaire » ni « n • AP » :
 * le manuel 4h dit « n est orthogonal à AP » et écrit la relation des composantes.
 *
 * Familles :
 * - `pointNormal` GARDÉE (ex. 11 série 2 a, puis D appartient-il à π ?) ; `perpendiculaireDroite` GARDÉE (ex. 11 série 2 b) ;
 *   `parallelePlan` GARDÉE (ex. 11 série 1 c) — tirages identiques à 56gen156 ;
 * - `orthogonalAB` AJUSTÉE à partir de `mediateur` (RETIRÉE : le plan médiateur n'est pas au manuel 4h) pour coller à
 *   l'ex. 11 série 2 c (« passant par A et orthogonal à la droite AB ») : même vecteur normal AB, mais le plan passe par A
 *   (l'écran « milieu » disparaît) ;
 * - `normalParam` RETIRÉE (vecteur normal d'un plan donné par des équations paramétriques : aucun exercice du manuel 4h ne
 *   le demande seul ; la méthode est celle des aides de 64gen45).
 *
 * DÉCOMPOSITION
 * - Raisonnement : (1) trouver un vecteur normal : donné ; vecteur directeur d'une droite perpendiculaire au plan ; normal
 *   d'un plan parallèle ; le vecteur AB d'une droite orthogonale au plan ; (2) P ∈ π ⟺ n orthogonal à AP ⟺
 *   a(x − x_A) + b(y − y_A) + c(z − z_A) = 0 ; (3) un point appartient au plan s'il vérifie l'équation.
 * - Pièges : (1) prendre les coordonnées du point de la droite pour son vecteur directeur, le vecteur nul ; (2) signes de
 *   x − x_A, second membre ; (3) un seul membre calculé.
 * - Écrans : `pointNormal` 2 (équation, D ∈ π ? — tiré une fois sur deux) ; `perpendiculaireDroite` 2 (vecteur normal,
 *   équation) ; `parallelePlan` 2 (vecteur normal, équation) ; `orthogonalAB` 2 (vecteur normal AB, équation).
 * - Aides : 1) la propriété du cours ; 2) appliquée à l'instance — jamais l'équation ni le vecteur attendu.
 * - Vérification : vecteur normal = tout multiple non nul ; équation à un facteur près.
 */
import type { PlanE, V3 } from "../../../5e-6h/generateurs56/communAnalytique";
import { add, cross, dot, entNonNul, maxAbs, mul, parmi, planPar, pointAleatoire, selonPoids, sub, v3, vecteurEntier } from "../../../5e-6h/generateurs56/communAnalytique";

export type FamilleVN64 = "pointNormal" | "perpendiculaireDroite" | "parallelePlan" | "orthogonalAB";
export const CATALOGUE_VARIANTES: { id: FamilleVN64; label: string }[] = [
  { id: "pointNormal", label: "Plan donné par un point et un vecteur normal" },
  { id: "perpendiculaireDroite", label: "Plan perpendiculaire à une droite" },
  { id: "parallelePlan", label: "Plan parallèle à un plan donné" },
  { id: "orthogonalAB", label: "Plan par A orthogonal à la droite AB" },
];

export interface ExerciceVN64 {
  famille: FamilleVN64;
  A: V3;
  /** Vecteur normal attendu (tel que l'élève le trouve : donné, u de la droite, n′, AB). */
  n: V3;
  plan: PlanE;
  /** Données : droite (B, u), plan π′, point B (`orthogonalAB`, alors A est le point du plan). */
  B: V3;
  u: V3;
  plan2: PlanE;
  D: V3;
  dansPlan: boolean;
}

function construire(famille: FamilleVN64): ExerciceVN64 {
  // Verdict tiré AVANT la boucle de rejet : sa fréquence reste ½ – ½.
  const verdictDans = Math.random() < 0.5;
  for (;;) {
    let A = pointAleatoire(5);
    const vide = v3(0, 0, 0);
    let n = vecteurEntier(6, 1);
    let B = vide;
    let u = vide;
    let plan2: PlanE = { n: vide, d: 0 };
    if (famille === "perpendiculaireDroite") {
      B = pointAleatoire(4);
      u = n;
    } else if (famille === "parallelePlan") {
      plan2 = { n, d: dot(n, A) + entNonNul(-9, 9) };
      if (Math.abs(plan2.d) > 30) continue;
    } else if (famille === "orthogonalAB") {
      // Comme le plan médiateur de 56gen156 (W, X = W + k·w), mais le plan passe par A = W.
      const W = pointAleatoire(4);
      const w = vecteurEntier(3, 1);
      const X = add(W, mul(w, parmi([2, 2, 1])));
      A = W;
      B = X;
      n = sub(X, W);
    }
    const plan = planPar(A, n);
    if (Math.abs(plan.d) > 60) continue;
    let D = A;
    let dansPlan = false;
    if (famille === "pointNormal") {
      dansPlan = verdictDans;
      const t = cross(n, vecteurEntier(2, 1));
      if (maxAbs(t) === 0 || maxAbs(t) > 8) continue;
      D = add(A, t);
      if (!dansPlan) D = add(D, [v3(1, 0, 0), v3(0, 1, 0), v3(0, 0, 1)][parmi([0, 1, 2])]);
      if (dansPlan !== Math.abs(dot(n, D) - plan.d) < 1e-9) continue;
      if (maxAbs(D) > 12) continue;
    }
    return { famille, A, n, plan, B, u, plan2, D, dansPlan };
  }
}

export function construireAvecVarianteId(id: string): ExerciceVN64 {
  return construire((CATALOGUE_VARIANTES.find((c) => c.id === id)?.id ?? "pointNormal") as FamilleVN64);
}
export function genererExerciceVN64(): ExerciceVN64 {
  return construire(selonPoids<FamilleVN64>(["pointNormal", "perpendiculaireDroite", "parallelePlan", "orthogonalAB"], [30, 25, 20, 25]));
}
