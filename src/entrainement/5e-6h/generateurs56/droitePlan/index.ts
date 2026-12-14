/**
 * `56gen160` — « Droite et plan : point de percée, parallélisme » (5e (6h), « Géométrie analytique de l'espace », point de
 * percée et parallélisme droite ⁄ plan ; manuel : synthèses 16, 17 et 19, exploration 7 a, b, e, exercices 12 a–c, 14 b–d,
 * 20 a–c). COPIE 3D de 4e gen48 « Intersection de deux droites » (substituer les équations paramétriques dans l'équation
 * cartésienne, résoudre en λ) et de gen95 (paramètre). Chantier GÉNÉRATEURS A du 14/12/2026.
 *
 * DÉCOMPOSITION
 * - Raisonnement : (1) un vecteur directeur u de d et un vecteur normal n de π ; (2) d ∥ π ⟺ u • n = 0 (u orthogonal à
 *   n) ; alors d est incluse dans π si un de ses points est dans π, strictement parallèle sinon ; (3) sinon d perce π :
 *   on remplace x, y, z par leurs expressions en λ dans l'équation de π, on résout en λ, puis on calcule le point de
 *   percée I ; (4) avec un paramètre m : u • n(m) = 0 donne m, puis on regarde un point de d.
 * - Pièges : (2) confondre « u • n = 0 » (parallèle) et « u colinéaire à n » (perpendiculaire) ; conclure « parallèle »
 *   sans tester un point (incluse) ; (3) erreur de signe en développant, oublier de calculer I (λ n'est pas le point) ;
 *   (4) m calculé avec le second membre.
 * - Écrans : `percee` 2 (λ, I) ; `deuxPoints` 3 (AB, λ, I — ex. 12 c) ; `position` 2 (u • n, position — choix entre
 *   trois, tirée au tiers) ; `parametre` 2 (m, puis strictement parallèle ou incluse — tiré une fois sur deux).
 * - Aides : 1) la méthode du cours ; 2) l'équation en λ (ou en m) posée pour l'instance — jamais la valeur.
 * - Vérification : nombres exacts ; coordonnées de I exactes ; choix jugés ✗ ⁄ ✓.
 */
import type { DroiteE, PlanE, V3 } from "../communAnalytique";
import { add, dot, ent, entNonNul, maxAbs, mul, parmi, planPar, pointAleatoire, selonPoids, sub, v3, vecteurEntier } from "../communAnalytique";

export type FamilleDPI = "percee" | "deuxPoints" | "position" | "parametre";
export type PositionDP = "secante" | "parallele" | "incluse";
export const CATALOGUE_VARIANTES: { id: FamilleDPI; label: string }[] = [
  { id: "percee", label: "Point de percée d'une droite dans un plan" },
  { id: "deuxPoints", label: "Point de percée de la droite AB" },
  { id: "position", label: "Droite sécante, parallèle ou incluse ?" },
  { id: "parametre", label: "Paramètre pour qu'une droite soit parallèle à un plan" },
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
  /** `parametre` : position de m dans le vecteur normal et valeur attendue. */
  i: number;
  m: number;
}

function construire(famille: FamilleDPI): ExerciceDPI {
  // Verdicts tirés AVANT la boucle de rejet.
  const positionTiree = parmi<PositionDP>(["secante", "parallele", "incluse"]);
  const incluseTiree = Math.random() < 0.5;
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
    // parametre : n = (…, m, …) ; u • n = 0 donne m.
    const u = vecteurEntier(3, 0);
    const i = parmi([0, 1, 2]);
    const c = [entNonNul(-4, 4), entNonNul(-4, 4), entNonNul(-4, 4)];
    const uc = [u.x, u.y, u.z];
    const S = c.reduce((s, x, j) => (j === i ? s : s + x * uc[j]), 0);
    const m = -S / uc[i];
    if (!Number.isInteger(m * 2) || m === 0 || Math.abs(m) > 8) continue;
    c[i] = m;
    const n = v3(c[0], c[1], c[2]);
    const A = pointAleatoire(4);
    const incluse = incluseTiree;
    const d = dot(n, A) + (incluse ? 0 : entNonNul(-4, 4));
    if (!Number.isInteger(d) || Math.abs(d) > 30) continue;
    return { ...base, famille, dr: { A, u }, plan: { n, d }, position: incluse ? "incluse" : "parallele", i, m };
  }
}

export function construireAvecVarianteId(id: string): ExerciceDPI {
  return construire((CATALOGUE_VARIANTES.find((c) => c.id === id)?.id ?? "percee") as FamilleDPI);
}
export function genererExerciceDPI(): ExerciceDPI {
  return construire(selonPoids<FamilleDPI>(["percee", "deuxPoints", "position", "parametre"], [30, 20, 30, 20]));
}
