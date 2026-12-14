/**
 * `64gen51` — « Deux droites de l'espace » (6e (4h), « Géométrie analytique de l'espace » ; chantier GÉNÉRATEURS B du
 * 14/12/2026). COPIE SÉPARÉE de `56gen161` (5e (6h)) réduite aux familles du manuel 4h (synthèse 2, remarque : droites
 * parallèles ⟺ vecteurs directeurs colinéaires ; synthèse 7 : droites orthogonales ⟺ vecteurs directeurs orthogonaux,
 * même gauches ; synthèse 8).
 * - Gardées : `position` (ex. 15 e–g : sécantes, gauches, parallèles, confondues), `intersection` (ex. 15 d : point
 *   d'intersection), `orthogonales` (ex. 17 a : valeur de m pour des droites orthogonales).
 * - Retirée : `drones` (trajectoires et collision) — aucun exercice du manuel 4h.
 * - Paramètres du manuel : r pour d₁, s pour d₂ (ex. 15 f) ; textes sans « produit scalaire » ni « u₁ • u₂ » (le manuel
 *   4h écrit la relation entre les composantes de vecteurs orthogonaux). Tirages identiques à l'original pour les
 *   familles gardées (même graine, même instance). Les 56gen d'origine ne changent pas.
 *
 * DÉCOMPOSITION
 * - Raisonnement : (1) vecteurs directeurs colinéaires ? oui → parallèles (confondues si un point de l'une est sur
 *   l'autre) ; (2) non → on cherche un point commun : système de trois équations à deux inconnues r et s (UN paramètre par
 *   droite) ; deux équations donnent r et s, la troisième décide : vérifiée → sécantes (point commun), sinon → gauches ;
 *   (3) orthogonales ⟺ x₁x₂ + y₁y₂ + z₁z₂ = 0 pour les composantes des vecteurs directeurs (même si elles ne se coupent pas).
 * - Pièges : (1) des droites non parallèles qui ne se coupent pas (réflexe du plan) ; (2) le même paramètre pour les deux
 *   droites ; oublier la troisième équation ; (3) confondre orthogonales et perpendiculaires (sécantes).
 * - Écrans : `position` 2 (colinéarité des vecteurs directeurs — choix ; position — choix entre quatre ; sécantes ⁄
 *   gauches ⁄ parallèles ⁄ confondues tirées 3 ⁄ 3 ⁄ 2 ⁄ 1) ; `intersection` 2 (r et s, point commun I) ; `orthogonales` 2
 *   (somme des produits des composantes en fonction de m, m).
 * - Aides : 1) la démarche du cours ; 2) le système posé pour l'instance — jamais le verdict.
 * - Vérification : choix jugés ✗ ⁄ ✓ ; r, s et I exacts ; expression en m coefficient par coefficient.
 */
import type { DroiteE, V3 } from "../../../5e-6h/generateurs56/communAnalytique";
import { add, colineaires, cross, dot, entNonNul, maxAbs, mul, parmi, pointAleatoire, selonPoids, sub, v3, vecteurEntier } from "../../../5e-6h/generateurs56/communAnalytique";

export type FamilleDD = "position" | "intersection" | "orthogonales";
export type PositionDD = "secantes" | "gauches" | "paralleles" | "confondues";
export type VerdictDrones = "collision" | "croisement" | "gauches" | "paralleles";
export const CATALOGUE_VARIANTES: { id: FamilleDD; label: string }[] = [
  { id: "position", label: "Position relative de deux droites" },
  { id: "intersection", label: "Point d'intersection de deux droites sécantes" },
  { id: "orthogonales", label: "Paramètre pour que deux droites soient orthogonales" },
];

export interface ExerciceDD {
  famille: FamilleDD;
  d1: DroiteE;
  d2: DroiteE;
  position: PositionDD;
  /** Point commun et paramètres r (champ `lambda`) et s (champ `mu`) (sécantes). */
  I: V3;
  lambda: number;
  mu: number;
  /** `orthogonales` : position de m dans u₂, valeur attendue. */
  i: number;
  m: number;
  /** Champ de la famille `drones` de l'original (retirée) : inutilisé. */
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
  // Verdict de la famille `drones` de l'original (retirée) : toujours tiré, pour que la même graine donne la même instance.
  // Utilisé dans une condition : un appel nu serait retiré par le minifieur (fonction sans effet visible) et le build de
  // production tirerait une autre instance que Node pour le même `?code=`.
  if (!selonPoids<VerdictDrones>(["collision", "croisement", "gauches", "paralleles"], [30, 30, 25, 15])) throw new Error("64gen51 : tirage");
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
    throw new Error(`64gen51 : famille inconnue ${famille}`);
  }
}

export function construireAvecVarianteId(id: string): ExerciceDD {
  return construire((CATALOGUE_VARIANTES.find((c) => c.id === id)?.id ?? "position") as FamilleDD);
}
export function genererExerciceDD(): ExerciceDD {
  return construire(selonPoids<FamilleDD>(["position", "intersection", "orthogonales"], [40, 30, 30]));
}
