/**
 * `64gen50` — « Droite et plan : point de percée, parallélisme » (6e (4h), « Géométrie analytique de l'espace » ; chantier
 * GÉNÉRATEURS B du 14/12/2026). COPIE SÉPARÉE de `56gen160` (5e (6h)) réduite aux familles du manuel 4h (synthèse 8 :
 * droite parallèle à un plan ⟺ vecteur directeur orthogonal à un vecteur normal ; point de percée par substitution).
 * - Gardées : `percee` (ex. 15 b, 16 a : droite donnée par des équations paramétriques, point de percée), `deuxPoints`
 *   (ex. 15 c : droite AB, paramètre k comme le manuel pour une droite par deux points), `position` (ex. 16 a–b :
 *   sécante, strictement parallèle ou incluse).
 * - Retirée : `parametre` (valeur de m pour que la droite soit parallèle au plan) — aucun exercice du manuel 4h.
 * - Paramètres du manuel : r pour une droite (k pour la droite AB) ; textes sans « produit scalaire » ni « u • n » (le
 *   manuel 4h écrit la relation entre les composantes : x_u x_n + y_u y_n + z_u z_n = 0). Tirages identiques à l'original
 *   pour les familles gardées (même graine, même instance). Les 56gen d'origine ne changent pas.
 *
 * DÉCOMPOSITION
 * - Raisonnement : (1) un vecteur directeur u de d et un vecteur normal n de π ; (2) d ∥ π ⟺ u orthogonal à n
 *   (x_u x_n + y_u y_n + z_u z_n = 0) ; alors d est incluse dans π si un de ses points est dans π, strictement parallèle
 *   sinon ; (3) sinon d perce π : on remplace x, y, z par leurs expressions en r dans l'équation de π, on résout en r,
 *   puis on calcule le point de percée I.
 * - Pièges : (2) confondre « u orthogonal à n » (parallèle) et « u colinéaire à n » (perpendiculaire) ; conclure
 *   « parallèle » sans tester un point (incluse) ; (3) erreur de signe en développant, oublier de calculer I (r n'est pas
 *   le point).
 * - Écrans : `percee` 2 (r, I) ; `deuxPoints` 3 (AB, k, I) ; `position` 2 (x_u x_n + y_u y_n + z_u z_n, position — choix
 *   entre trois, tirée au tiers).
 * - Aides : 1) la méthode du cours ; 2) l'équation en r (ou k) posée pour l'instance — jamais la valeur.
 * - Vérification : nombres exacts ; coordonnées de I exactes ; choix jugés ✗ ⁄ ✓.
 */
import type { DroiteE, PlanE, V3 } from "../../../5e-6h/generateurs56/communAnalytique";
import { add, dot, ent, entNonNul, maxAbs, mul, parmi, planPar, pointAleatoire, selonPoids, sub, v3, vecteurEntier } from "../../../5e-6h/generateurs56/communAnalytique";

export type FamilleDPI = "percee" | "deuxPoints" | "position";
export type PositionDP = "secante" | "parallele" | "incluse";
export const CATALOGUE_VARIANTES: { id: FamilleDPI; label: string }[] = [
  { id: "percee", label: "Point de percée d'une droite dans un plan" },
  { id: "deuxPoints", label: "Point de percée de la droite AB" },
  { id: "position", label: "Droite sécante, parallèle ou incluse ?" },
];

export interface ExerciceDPI {
  famille: FamilleDPI;
  dr: DroiteE;
  plan: PlanE;
  /** Second point (`deuxPoints`). */
  B: V3;
  /** Valeur de λ au point de percée, et le point I. */
  lambda: number;
  I: V3;
  position: PositionDP;
  /** Champs de la famille `parametre` de l'original (retirée) : toujours 0. */
  i: number;
  m: number;
}

function construire(famille: FamilleDPI): ExerciceDPI {
  // Verdicts tirés AVANT la boucle de rejet (le second, propre à la famille retirée, reste tiré : même graine, même instance).
  const positionTiree = parmi<PositionDP>(["secante", "parallele", "incluse"]);
  // Utilisé dans une condition : un appel nu serait retiré par le minifieur (Math.random est réputé sans effet) et le
  // build de production tirerait une autre instance que Node pour le même `?code=`.
  if (!(Math.random() >= 0)) throw new Error("64gen50 : tirage");
  const base = { B: v3(0, 0, 0), lambda: 0, I: v3(0, 0, 0), position: "secante" as PositionDP, i: 0, m: 0 };
  for (;;) {
    if (famille === "percee" || famille === "deuxPoints") {
      const n = vecteurEntier(4, 1);
      const I = pointAleatoire(4);
      const plan = planPar(I, n);
      if (Math.abs(plan.d) > 30) continue;
      if (famille === "percee") {
        const u = vecteurEntier(4, 1);
        if (dot(u, n) === 0) continue;
        const lambda = parmi([-3, -2, -1, 1, 2, 3]);
        const A = sub(I, mul(u, lambda));
        if (maxAbs(A) > 12) continue;
        return { ...base, famille, dr: { A, u }, plan, lambda, I };
      }
      const A = pointAleatoire(4);
      const lambda = parmi([2, -1, 3, -2, 0.5, 1.5]);
      // B = A + (I − A)/λ entier : I = A + λ·AB.
      const ab = mul(sub(I, A), 1 / lambda);
      if ([ab.x, ab.y, ab.z].some((c) => !Number.isInteger(c)) || maxAbs(ab) === 0 || dot(ab, n) === 0) continue;
      const B = add(A, ab);
      if (maxAbs(B) > 9) continue;
      return { ...base, famille, dr: { A, u: ab }, plan, B, lambda, I };
    }
    if (famille === "position") {
      const position = positionTiree;
      const n = vecteurEntier(4, 1);
      const A = pointAleatoire(4);
      let u = vecteurEntier(4, 1);
      if (position !== "secante") {
        const w = vecteurEntier(2, 1);
        u = v3(n.y * w.z - n.z * w.y, n.z * w.x - n.x * w.z, n.x * w.y - n.y * w.x);
        if (maxAbs(u) === 0 || maxAbs(u) > 6) continue;
      } else if (dot(u, n) === 0) continue;
      const d = dot(n, A) + (position === "parallele" ? entNonNul(-5, 5) : position === "incluse" ? 0 : ent(-5, 5));
      if (Math.abs(d) > 30) continue;
      return { ...base, famille, dr: { A, u }, plan: { n, d }, position };
    }
    // `parametre` (famille de l'original) : retirée.
    throw new Error(`64gen50 : famille inconnue ${famille}`);
  }
}

export function construireAvecVarianteId(id: string): ExerciceDPI {
  return construire((CATALOGUE_VARIANTES.find((c) => c.id === id)?.id ?? "percee") as FamilleDPI);
}
export function genererExerciceDPI(): ExerciceDPI {
  return construire(selonPoids<FamilleDPI>(["percee", "deuxPoints", "position"], [35, 25, 40]));
}
