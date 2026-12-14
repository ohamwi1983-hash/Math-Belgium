/**
 * `64gen49` — « Deux plans : parallèles, perpendiculaires » (6e (4h), « Géométrie analytique de l'espace » ; chantier
 * GÉNÉRATEURS B du 14/12/2026). COPIE SÉPARÉE de `56gen159` (5e (6h)) : les trois familles sont celles du manuel 4h
 * (synthèse 8, conséquences 1 et 2 : plans parallèles ⟺ coefficients proportionnels, confondus si d = kd′ ;
 * perpendiculaires ⟺ aa′ + bb′ + cc′ = 0).
 * - Gardées : `position` (ex. 14 : parmi des équations, lesquelles donnent des plans parallèles, perpendiculaires),
 *   `parametrePerp` (ex. 17 b : π₁ ≡ x + my − z + 5 = 0, π₂ ≡ 2mx − y + 2z = 0 — m dans les deux plans), `parametrePara`
 *   (ex. 16 c : valeur de m pour des plans parallèles, troisième coefficient en contrôle).
 * - Retirée : aucune. Textes réécrits sans « produit scalaire » ni « n₁ • n₂ » : le manuel 4h écrit aa′ + bb′ + cc′
 *   (relation entre les composantes de vecteurs orthogonaux). Tirages identiques à l'original (même graine, même instance).
 * Les 56gen d'origine ne changent pas.
 *
 * DÉCOMPOSITION
 * - Raisonnement : (1) lire un vecteur normal de chaque plan (coefficients de x, y, z) ; (2) parallèles ⟺ vecteurs
 *   normaux colinéaires (n₁ = k·n₂) — confondus si les équations entières sont proportionnelles (seconds membres
 *   compris), parallèles distincts sinon, sécants si les normales ne sont pas colinéaires ; (3) perpendiculaires (repère
 *   orthonormé) ⟺ aa′ + bb′ + cc′ = 0 ; (4) avec un paramètre m : écrire la condition (aa′ + bb′ + cc′ en fonction de m, ou
 *   le rapport k lu sur deux coefficients connus) puis résoudre — éventuellement AUCUNE valeur (le troisième rapport ne suit pas).
 * - Pièges : (2) comparer les seconds membres pour décider du parallélisme, oublier les confondus ; (3) somme des produits
 *   calculée avec les seconds membres ; (4) une seule paire de coefficients vérifiée.
 * - Écrans : `position` 2 (position — choix entre trois : parallèles, confondus, sécants tirés ¼ ⁄ ¼ ⁄ ½ ; perpendiculaires ? —
 *   oui pour 60 % des plans sécants) ; `parametrePerp` 2 (aa′ + bb′ + cc′ en fonction de m, aperçu KaTeX ; m) ;
 *   `parametrePara` 2 (rapport k, valeur(s) de m — « Aucune valeur ⁄ Au moins une valeur » ; aucune une fois sur trois).
 * - Aides : 1) le critère du cours ; 2) les vecteurs normaux de l'instance — jamais le verdict ni la valeur.
 * - Vérification : choix jugés ✗ ⁄ ✓ ; expression en m comparée coefficient par coefficient ; m exact.
 */
import type { PlanE, V3 } from "../../../5e-6h/generateurs56/communAnalytique";
import { colineaires, dot, ent, entNonNul, maxAbs, mul, orthogonalA, parmi, selonPoids, v3, vecteurEntier } from "../../../5e-6h/generateurs56/communAnalytique";

export type FamilleDPl = "position" | "parametrePerp" | "parametrePara";
export type PositionPlans = "paralleles" | "confondus" | "secants";
export const CATALOGUE_VARIANTES: { id: FamilleDPl; label: string }[] = [
  { id: "position", label: "Position relative de deux plans" },
  { id: "parametrePerp", label: "Paramètre pour que deux plans soient perpendiculaires" },
  { id: "parametrePara", label: "Paramètre pour que deux plans soient parallèles" },
];

export interface ExerciceDPl {
  famille: FamilleDPl;
  p1: PlanE;
  p2: PlanE;
  position: PositionPlans;
  perpendiculaires: boolean;
  /** Paramètre : position de m dans n₁ (i) et dans n₂ (j, `parametrePerp`) ; coefficient de m dans n₂ ; valeur attendue
   * (`null` : aucune). Les composantes de p1.n ⁄ p2.n à ces positions sont celles pour m = valeur (ou 0). */
  i: number;
  j: number;
  km: number;
  m: number | null;
  /** `parametrePara` : rapport k (n₁ = k·n₂) lu sur la composante `jk`. */
  k: number;
  jk: number;
}

function construire(famille: FamilleDPl): ExerciceDPl {
  const base = { i: 0, j: 0, km: 0, m: null as number | null, k: 0, jk: 0, perpendiculaires: false, position: "secants" as PositionPlans };
  if (famille === "position") {
    // Verdicts tirés AVANT la boucle de rejet (position au tiers, perpendiculaires une fois sur deux).
    const position = selonPoids<PositionPlans>(["paralleles", "confondus", "secants"], [1, 1, 2]);
    const perp = Math.random() < 0.6;
    for (;;) {
      const n1 = vecteurEntier(5, 1);
      const d1 = ent(-9, 9);
      if (position !== "secants") {
        const k = parmi([-2, -1, 2, 3]);
        const n2 = mul(n1, k);
        if (maxAbs(n2) > 12) continue;
        const d2 = position === "confondus" ? k * d1 : k * d1 + entNonNul(-6, 6);
        return { ...base, famille, p1: { n: n1, d: d1 }, p2: { n: n2, d: d2 }, position, perpendiculaires: false };
      }
      const n2 = perp ? orthogonalA(n1, 6) : vecteurEntier(5, 1);
      if (colineaires(n1, n2) || (!perp && dot(n1, n2) === 0)) continue;
      return { ...base, famille, p1: { n: n1, d: d1 }, p2: { n: n2, d: ent(-9, 9) }, position, perpendiculaires: perp };
    }
  }
  if (famille === "parametrePerp") {
    for (;;) {
      const i = parmi([0, 1, 2]);
      const j = parmi([0, 1, 2].filter((x) => x !== i));
      const km = parmi([1, -1, 2, -2]);
      const c1 = [entNonNul(-4, 4), entNonNul(-4, 4), entNonNul(-4, 4)];
      const c2 = [entNonNul(-4, 4), entNonNul(-4, 4), entNonNul(-4, 4)];
      // n₁ = c1 sauf c1[i] = m ; n₂ = c2 sauf c2[j] = km·m. n₁ • n₂ = A·m + B.
      const l = 3 - i - j;
      const A = c2[i] + c1[j] * km;
      const B = c1[l] * c2[l];
      if (A === 0) continue;
      const m = -B / A;
      if (Math.abs(m * 2 - Math.round(m * 2)) > 1e-9 || m === 0 || Math.abs(m) > 8) continue;
      const n1 = [...c1];
      n1[i] = m;
      const n2 = [...c2];
      n2[j] = km * m;
      return { ...base, famille, p1: { n: v3(n1[0], n1[1], n1[2]), d: ent(-6, 6) }, p2: { n: v3(n2[0], n2[1], n2[2]), d: ent(-6, 6) }, i, j, km, m, position: "secants", perpendiculaires: true };
    }
  }
  const aucune = Math.random() < 1 / 3;
  for (;;) {
    const n2 = vecteurEntier(4, 0);
    const k = parmi([-3, -2, -1, 2, 3]);
    const i = parmi([0, 1, 2]);
    const jk = [0, 1, 2].find((x) => x !== i)!;
    const n1 = [k * n2.x, k * n2.y, k * n2.z];
    const m = n1[i];
    if (aucune) {
      const l = 3 - i - jk;
      n1[l] += parmi([1, -1, 2]);
      if (n1[l] === 0) continue;
    }
    const d2 = ent(-6, 6);
    const d1 = k * d2 + entNonNul(-5, 5);
    const n1m = [...n1];
    n1m[i] = aucune ? 0 : m;
    return { ...base, famille, p1: { n: v3(n1m[0], n1m[1], n1m[2]), d: d1 }, p2: { n: n2, d: d2 }, i, jk, k, m: aucune ? null : m, position: aucune ? "secants" : "paralleles" };
  }
}

export function construireAvecVarianteId(id: string): ExerciceDPl {
  return construire((CATALOGUE_VARIANTES.find((c) => c.id === id)?.id ?? "position") as FamilleDPl);
}
export function genererExerciceDPl(): ExerciceDPl {
  return construire(selonPoids<FamilleDPl>(["position", "parametrePerp", "parametrePara"], [45, 30, 25]));
}
export type { V3 };
