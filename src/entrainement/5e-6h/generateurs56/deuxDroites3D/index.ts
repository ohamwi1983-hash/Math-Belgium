/**
 * `56gen161` — « Deux droites de l'espace » (5e (6h), « Géométrie analytique de l'espace », positions relatives,
 * orthogonalité ; manuel : synthèses 16 et 17, exploration 7 c, exercices 12 d, 12 f, 15 a). COPIE 3D de 4e gen48
 * « Intersection de deux droites », gen95 (paramètre) et gen97 « Trajectoires et rencontre » : dans l'espace, deux droites
 * non parallèles peuvent ne pas se couper (GAUCHES). Chantier GÉNÉRATEURS A du 14/12/2026.
 *
 * DÉCOMPOSITION
 * - Raisonnement : (1) vecteurs directeurs colinéaires ? oui → parallèles (confondues si un point de l'une est sur
 *   l'autre) ; (2) non → on cherche un point commun : système de trois équations à deux inconnues λ et μ (UN paramètre par
 *   droite) ; deux équations donnent λ et μ, la troisième décide : vérifiée → sécantes (point commun), sinon → gauches ;
 *   (3) orthogonales ⟺ u₁ • u₂ = 0 (même si elles ne se coupent pas) ; (4) deux mobiles : trajectoires sécantes, mais ils
 *   ne se rencontrent que s'ils passent au point commun au MÊME instant.
 * - Pièges : (1) des droites non parallèles qui ne se coupent pas (réflexe du plan) ; (2) le même paramètre pour les deux
 *   droites ; oublier la troisième équation ; (3) confondre orthogonales et perpendiculaires (sécantes) ; (4) conclure à
 *   la collision dès que les trajectoires se coupent.
 * - Écrans : `position` 2 (colinéarité des vecteurs directeurs — choix ; position — choix entre quatre ; sécantes ⁄
 *   gauches ⁄ parallèles ⁄ confondues tirées 3 ⁄ 3 ⁄ 2 ⁄ 1) ; `intersection` 2 (λ et μ, point commun I) ; `orthogonales` 2
 *   (u₁ • u₂ en fonction de m, m) ; `drones` 2 (trajectoires sécantes ⁄ parallèles ⁄ gauches ; collision ? — collision,
 *   croisement sans rencontre, gauches, parallèles tirés 30 ⁄ 30 ⁄ 25 ⁄ 15).
 * - Aides : 1) la démarche du cours ; 2) le système posé pour l'instance — jamais le verdict.
 * - Vérification : choix jugés ✗ ⁄ ✓ ; λ, μ et I exacts ; expression en m coefficient par coefficient.
 */
import type { DroiteE, V3 } from "../communAnalytique";
import { add, colineaires, cross, dot, entNonNul, maxAbs, mul, parmi, pointAleatoire, selonPoids, sub, v3, vecteurEntier } from "../communAnalytique";

export type FamilleDD = "position" | "intersection" | "orthogonales" | "drones";
export type PositionDD = "secantes" | "gauches" | "paralleles" | "confondues";
export type VerdictDrones = "collision" | "croisement" | "gauches" | "paralleles";
export const CATALOGUE_VARIANTES: { id: FamilleDD; label: string }[] = [
  { id: "position", label: "Position relative de deux droites" },
  { id: "intersection", label: "Point d'intersection de deux droites sécantes" },
  { id: "orthogonales", label: "Paramètre pour que deux droites soient orthogonales" },
  { id: "drones", label: "Deux drones vont-ils se percuter ?" },
];

export interface ExerciceDD {
  famille: FamilleDD;
  d1: DroiteE;
  d2: DroiteE;
  position: PositionDD;
  /** Point commun et paramètres (sécantes). */
  I: V3;
  lambda: number;
  mu: number;
  /** `orthogonales` : position de m dans u₂, valeur attendue. */
  i: number;
  m: number;
  verdict: VerdictDrones;
}

const triple = (a: V3, b: V3, c: V3) => dot(a, cross(b, c));

function deuxDroites(position: PositionDD): { d1: DroiteE; d2: DroiteE; I: V3; lambda: number; mu: number } | null {
  const u1 = vecteurEntier(3, 1);
  const A1 = pointAleatoire(4);
  if (position === "paralleles" || position === "confondues") {
    const u2 = mul(u1, parmi([-2, -1, 2]));
    const A2 = position === "confondues" ? add(A1, mul(u1, entNonNul(-2, 2))) : add(A1, vecteurEntier(3, 1));
    if (position === "paralleles" && colineaires(sub(A2, A1), u1)) return null;
    return { d1: { A: A1, u: u1 }, d2: { A: A2, u: u2 }, I: A1, lambda: 0, mu: 0 };
  }
  const u2 = vecteurEntier(3, 1);
  if (colineaires(u1, u2)) return null;
  if (position === "secantes") {
    const I = pointAleatoire(4);
    const lambda = parmi([-2, -1, 1, 2, 3]);
    const mu = parmi([-3, -2, -1, 1, 2]);
    const d1 = { A: sub(I, mul(u1, lambda)), u: u1 };
    const d2 = { A: sub(I, mul(u2, mu)), u: u2 };
    if (maxAbs(d1.A) > 12 || maxAbs(d2.A) > 12) return null;
    return { d1, d2, I, lambda, mu };
  }
  const A2 = add(A1, vecteurEntier(4, 1));
  if (Math.abs(triple(sub(A2, A1), u1, u2)) < 1e-9) return null;
  return { d1: { A: A1, u: u1 }, d2: { A: A2, u: u2 }, I: A1, lambda: 0, mu: 0 };
}

function construire(famille: FamilleDD): ExerciceDD {
  const base = { I: v3(0, 0, 0), lambda: 0, mu: 0, i: 0, m: 0, verdict: "collision" as VerdictDrones, position: "secantes" as PositionDD };
  // Verdicts tirés AVANT la boucle de rejet.
  const positionTiree = famille === "intersection" ? "secantes" : selonPoids<PositionDD>(["secantes", "gauches", "paralleles", "confondues"], [3, 3, 2, 1]);
  const verdictTire = selonPoids<VerdictDrones>(["collision", "croisement", "gauches", "paralleles"], [30, 30, 25, 15]);
  for (;;) {
    if (famille === "position" || famille === "intersection") {
      const position = positionTiree;
      const r = deuxDroites(position);
      if (!r) continue;
      return { ...base, famille, ...r, position };
    }
    if (famille === "orthogonales") {
      const u1 = vecteurEntier(4, 0);
      const i = parmi([0, 1, 2]);
      const c = [entNonNul(-4, 4), entNonNul(-4, 4), entNonNul(-4, 4)];
      const uc = [u1.x, u1.y, u1.z];
      const S = c.reduce((s, x, j) => (j === i ? s : s + x * uc[j]), 0);
      const m = -S / uc[i];
      if (!Number.isInteger(m * 2) || m === 0 || Math.abs(m) > 8) continue;
      c[i] = m;
      return { ...base, famille, d1: { A: pointAleatoire(4), u: u1 }, d2: { A: pointAleatoire(4), u: v3(c[0], c[1], c[2]) }, i, m };
    }
    // drones : positions en mètres, t en secondes.
    const verdict = verdictTire;
    const v1 = vecteurEntier(5, 1);
    if (verdict === "paralleles") {
      const r = deuxDroites("paralleles");
      if (!r) continue;
      const P1 = add(mul(r.d1.A, 10), v3(0, 0, 40));
      const P2 = add(mul(r.d2.A, 10), v3(0, 0, 40));
      return { ...base, famille, d1: { A: P1, u: r.d1.u }, d2: { A: P2, u: r.d2.u }, position: "paralleles", verdict };
    }
    const v2 = vecteurEntier(5, 1);
    if (colineaires(v1, v2)) continue;
    if (verdict === "gauches") {
      const P1 = v3(parmi([0, 10, 20]), parmi([0, 10, 20]), parmi([20, 30, 40]));
      const P2 = add(P1, v3(entNonNul(-20, 20), entNonNul(-20, 20), entNonNul(-6, 6)));
      if (Math.abs(triple(sub(P2, P1), v1, v2)) < 1e-9) continue;
      return { ...base, famille, d1: { A: P1, u: v1 }, d2: { A: P2, u: v2 }, position: "gauches", verdict };
    }
    const K = v3(entNonNul(-30, 30), entNonNul(-30, 30), parmi([40, 50, 60]));
    const t1 = parmi([2, 3, 4, 5, 6]);
    const t2 = verdict === "collision" ? t1 : parmi([2, 3, 4, 5, 6, 8].filter((x) => x !== t1));
    const P1 = sub(K, mul(v1, t1));
    const P2 = sub(K, mul(v2, t2));
    if (P1.z < 5 || P2.z < 5) continue;
    return { ...base, famille, d1: { A: P1, u: v1 }, d2: { A: P2, u: v2 }, I: K, lambda: t1, mu: t2, position: "secantes", verdict };
  }
}

export function construireAvecVarianteId(id: string): ExerciceDD {
  return construire((CATALOGUE_VARIANTES.find((c) => c.id === id)?.id ?? "position") as FamilleDD);
}
export function genererExerciceDD(): ExerciceDD {
  return construire(selonPoids<FamilleDD>(["position", "intersection", "orthogonales", "drones"], [30, 25, 25, 20]));
}
