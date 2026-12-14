// Copie 6e (4h) de `5e-6h/generateurs56/droiteDeuxPlans/index.ts` (64gen44 ← 56gen154, chantier GÉNÉRATEURS A du chapitre 4 « Géométrie analytique de l'espace », 14/12/2026) — copiée pour que les deux années puissent diverger.
/**
 * `64gen44` — « Droite donnée par deux plans » (6e (4h), « Géométrie analytique de l'espace », intersection de deux plans ;
 * manuel 4h : synthèse 9 (la droite commune de deux plans sécants, système de deux équations), remarque de la synthèse 3
 * (les équations cartésiennes d'une droite sont celles de deux plans), synthèse 8 (droite perpendiculaire à un plan),
 * exercices 3 c, 10 série 3 a et d, 15 a). Copie de 56gen154 (5e (6h)). Paramètre du manuel : r (« on pose z = r »),
 * jamais λ (`commun64/parametresManuel64.ts`). Plans du repère nommés comme le manuel : xOy, yOz, xOz.
 *
 * Familles :
 * - `systeme` GARDÉE (ex. 15 a : équations paramétriques de la droite d'intersection de deux plans) ; `planRepere` GARDÉE
 *   (ex. 10 série 3 a : « d'intersection des plans xOy et π ») ; `orthogonale` GARDÉE (ex. 10 série 3 d : « comprenant le
 *   point M et orthogonale au plan π ») — tirages identiques à 56gen154 ;
 * - `pointsConnus` AJOUTÉE par petit ajustement de `systeme` (ex. 3 c : « d ≡ {x − 2y + 3z = 6 ; 2x + y − 4z = −3},
 *   calculer les points A d'abscisse 1, B d'ordonnée −2, C de cote 3 ») : même droite, même système ; une coordonnée est
 *   donnée (un nombre au lieu de r) et on résout le système en les deux autres — trois écrans, un par point.
 *
 * DÉCOMPOSITION
 * - Raisonnement : (1) une droite de l'espace est l'intersection de deux plans non parallèles ; (2) pour passer à des
 *   équations paramétriques, on choisit une coordonnée comme paramètre (z = r) et on résout le système en x et y
 *   (combinaison ou substitution) ; (3) les coefficients de r forment un vecteur directeur ; (4) droite perpendiculaire à un
 *   plan : un vecteur normal du plan est un vecteur directeur de la droite ; (5) point de coordonnée donnée : on remplace
 *   cette coordonnée dans les deux équations et on résout le système 2 × 2 qui reste.
 * - Pièges : (2) signe en passant r dans le second membre, résolution du système 2 × 2 ; (3) prendre un vecteur NORMAL d'un
 *   des deux plans pour un vecteur directeur ; (4) prendre un vecteur directeur du plan au lieu du vecteur normal ; point
 *   qui ne vérifie qu'UNE des deux équations ; (5) coordonnées échangées.
 * - Écrans : `systeme` 3 (x en fonction de r, y en fonction de r, vecteur directeur) ; `planRepere` 3 (un point de d, un
 *   vecteur directeur, des équations paramétriques) ; `orthogonale` 3 (vecteur directeur, paramétriques, cartésiennes) ;
 *   `pointsConnus` 3 (A, B, C : les deux coordonnées inconnues de chacun).
 * - Aides : 1) la méthode du cours ; 2) le système réécrit pour l'instance — jamais la valeur attendue.
 * - Vérification : x et y comparés coefficient par coefficient (le paramètre peut s'appeler r, k, t ou λ) ; vecteur
 *   directeur : tout multiple non nul ; un point de d : tout point qui vérifie les DEUX équations ; paramétriques et
 *   cartésiennes : toute écriture juste (`communAnalytique/etapes.ts`) ; points connus : valeurs exactes.
 */
import type { DroiteE, PlanE, V3 } from "../../../5e-6h/generateurs56/communAnalytique";
import { add, colineaires, cross, ent, maxAbs, melanger, mul, nbZeros, orthogonalA, parmi, planPar, pointAleatoire, primitif, selonPoids, v3, vecteurEntier } from "../../../5e-6h/generateurs56/communAnalytique";

export type FamilleDP64 = "systeme" | "planRepere" | "orthogonale" | "pointsConnus";
export const CATALOGUE_VARIANTES: { id: FamilleDP64; label: string }[] = [
  { id: "systeme", label: "Des équations cartésiennes aux équations paramétriques (z = r)" },
  { id: "planRepere", label: "Intersection d'un plan et d'un plan du repère" },
  { id: "orthogonale", label: "Droite perpendiculaire à un plan, par un point" },
  { id: "pointsConnus", label: "Points de la droite dont on connaît une coordonnée" },
];

export interface ExerciceDP64 {
  famille: FamilleDP64;
  dr: DroiteE;
  p1: PlanE;
  p2: PlanE;
  /** Plan du repère (`planRepere`) : 0 → x = 0 (yOz), 1 → y = 0 (xOz), 2 → z = 0 (xOy). */
  axeNul: number;
  /** `pointsConnus` : les points A (abscisse donnée), B (ordonnée donnée), C (cote donnée). */
  points: V3[];
}

/** Deux plans non parallèles qui contiennent la droite (A, u) — u de cote 1, A de cote 0 (famille `systeme`, 56gen154). */
function droiteSysteme(exigerXY: boolean): { dr: DroiteE; p1: PlanE; p2: PlanE } {
  for (;;) {
    const A = v3(ent(-4, 4), ent(-4, 4), 0);
    const u = v3(ent(-3, 3), ent(-3, 3), 1);
    if (u.x === 0 && u.y === 0) continue;
    if (exigerXY && (u.x === 0 || u.y === 0)) continue;
    const n1 = orthogonalA(u, 4);
    const n2 = orthogonalA(u, 4);
    if (colineaires(n1, n2) || nbZeros(n1) > 1 || nbZeros(n2) > 1) continue;
    const p1 = planPar(A, n1);
    const p2 = planPar(A, n2);
    if (Math.abs(p1.d) > 20 || Math.abs(p2.d) > 20) continue;
    return { dr: { A, u }, p1, p2 };
  }
}

function construire(famille: FamilleDP64): ExerciceDP64 {
  if (famille === "systeme") return { famille, ...droiteSysteme(false), axeNul: 2, points: [] };
  if (famille === "pointsConnus") {
    // Abscisse donnée : u.x ≠ 0 ; ordonnée donnée : u.y ≠ 0 (sinon la coordonnée ne désigne pas UN point).
    for (;;) {
      const s = droiteSysteme(true);
      const ts = melanger([-3, -2, -1, 1, 2, 3]).slice(0, 3);
      const points = ts.map((t) => add(s.dr.A, mul(s.dr.u, t)));
      if (points.some((p) => maxAbs(p) > 14)) continue;
      return { famille, ...s, axeNul: 2, points };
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
      return { famille, dr: { A, u }, p1, p2, axeNul, points: [] };
    }
  }
  // orthogonale : M et π ; d de vecteur directeur n.
  const M = pointAleatoire(5);
  const n = vecteurEntier(5, 1);
  const Q = pointAleatoire(4);
  const p1 = planPar(Q, n);
  return { famille, dr: { A: M, u: n }, p1, p2: p1, axeNul: 2, points: [] };
}

export function construireAvecVarianteId(id: string): ExerciceDP64 {
  return construire((CATALOGUE_VARIANTES.find((c) => c.id === id)?.id ?? "systeme") as FamilleDP64);
}
export function genererExerciceDP64(): ExerciceDP64 {
  return construire(selonPoids<FamilleDP64>(["systeme", "planRepere", "orthogonale", "pointsConnus"], [30, 25, 25, 20]));
}
export type { V3 };
