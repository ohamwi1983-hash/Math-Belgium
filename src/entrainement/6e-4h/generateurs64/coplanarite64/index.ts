/**
 * `64gen39` — « Points coplanaires, vecteurs coplanaires » (6e (4h), « Calcul vectoriel dans l'espace » ; chantier
 * GÉNÉRATEURS B du 14/12/2026). COPIE SÉPARÉE de `56gen137` (5e (6h)) ajustée au manuel 4h : synthèse 3 (3.5, vecteurs
 * coplanaires, points coplanaires), exercices 5 b, 12 a (H, I, J, B coplanaires), 13 a (M, N, P, Q coplanaires), 14 c.
 * Condition du cours écrite JUSTE (le manuel 4h dit « non simultanément nuls » et « non tous alignés », imprécisions à ne
 * pas recopier) : u⃗, v⃗ non colinéaires ; w⃗ coplanaire à u⃗ et v⃗ ⇔ il existe r et s réels tels que w⃗ = r u⃗ + s v⃗ ;
 * A, B, C non alignés : D ∈ plan ABC ⇔ AD⃗ = r AB⃗ + s AC⃗.
 * - Gardée : `vecteurs` (r et s par deux composantes, puis le verdict par la troisième).
 * - Ajustée : `parametre` (valeur de m pour que D soit dans le plan ABC) devient `points` — mêmes données et mêmes trois
 *   premiers écrans (AB, AC, r et s), mais le dernier écran est le VERDICT (« quatre points sont-ils coplanaires ? »,
 *   comme les exercices 12 a, 13 a, 14 c) au lieu de la valeur de m, qu'aucun exercice du manuel 4h ne demande.
 * Les 56gen d'origine ne changent pas.
 *
 * DÉCOMPOSITION
 * - Raisonnement : on TROUVE r et s avec deux composantes (un système de deux équations), puis on CONTRÔLE la troisième.
 * - Piège propre à l'espace : conclure « coplanaires » dès que r et s existent pour deux composantes — avec deux
 *   équations, on trouve presque toujours r et s ; c'est la troisième composante qui décide. Autres : composantes
 *   « origine − extrémité », erreur de signe dans le système, r et s échangés.
 * - Écrans : `points` 4 (AB, AC, r et s, verdict) ; `vecteurs` 2 (r et s par les deux premières composantes, puis le
 *   verdict). Verdict = choix fermé, tiré une fois sur deux AVANT les nombres.
 * - Aides : 1) la propriété ; 2) le système posé pour l'instance — jamais la solution.
 * - Vérification : r, s exacts ; verdict = choix fermé (une tentative).
 */
import type { V3 } from "../../../5e-6h/generateurs56/communVectorielle";
import { add, cross, entNonNul, estNul, mul, parmi, pointAleatoire, selonPoids, sub, v3, vecteurAleatoire } from "../../../5e-6h/generateurs56/communVectorielle";

export type FamilleCP = "points" | "vecteurs";
export const CATALOGUE_VARIANTES: { id: FamilleCP; label: string }[] = [
  { id: "points", label: "Quatre points sont-ils coplanaires ?" },
  { id: "vecteurs", label: "Trois vecteurs sont-ils coplanaires ?" },
];

export interface ExerciceCP {
  famille: FamilleCP;
  A: V3;
  B: V3;
  C: V3;
  D: V3;
  u: V3;
  v: V3;
  w: V3;
  r: number;
  s: number;
  /** Axe de contrôle (la composante qui décide ; `vecteurs` : toujours z). */
  axe: number;
  coplanaires: boolean;
}

const det2 = (a: number, b: number, c: number, d: number) => a * d - b * c;

function construire(famille: FamilleCP): ExerciceCP {
  // Verdict tiré une fois, AVANT les nombres (sinon les cas faciles à construire l'emportent).
  const coplanaires = Math.random() < 0.5;
  for (;;) {
    const u = vecteurAleatoire(3, 1);
    const v = vecteurAleatoire(3, 1);
    if (estNul(cross(u, v))) continue;
    const r = entNonNul(-3, 3);
    const s = entNonNul(-3, 3);
    if (famille === "points") {
      const axe = parmi([2, 2, 1, 0]);
      const autres = [0, 1, 2].filter((i) => i !== axe);
      const cu = [u.x, u.y, u.z];
      const cv = [v.x, v.y, v.z];
      // Le système des deux autres composantes doit avoir une seule solution.
      if (det2(cu[autres[0]], cv[autres[0]], cu[autres[1]], cv[autres[1]]) === 0) continue;
      const A = pointAleatoire(3);
      const B = add(A, u);
      const C = add(A, v);
      let D = add(A, add(mul(u, r), mul(v, s)));
      if (!coplanaires) {
        const c = [D.x, D.y, D.z];
        c[axe] += entNonNul(-3, 3);
        D = v3(c[0], c[1], c[2]);
      }
      if ([D.x, D.y, D.z].some((c) => Math.abs(c) > 12)) continue;
      return { famille, A, B, C, D, u, v, w: sub(D, A), r, s, axe, coplanaires };
    }
    if (det2(u.x, v.x, u.y, v.y) === 0) continue;
    let w = add(mul(u, r), mul(v, s));
    if (!coplanaires) w = v3(w.x, w.y, w.z + entNonNul(-3, 3));
    if ([w.x, w.y, w.z].some((c) => Math.abs(c) > 15) || estNul(w)) continue;
    return { famille, A: v3(0, 0, 0), B: u, C: v, D: w, u, v, w, r, s, axe: 2, coplanaires };
  }
}

export function construireAvecVarianteId(id: string): ExerciceCP {
  return construire((CATALOGUE_VARIANTES.find((c) => c.id === id)?.id ?? "points") as FamilleCP);
}
export function genererExerciceCP(): ExerciceCP {
  return construire(selonPoids<FamilleCP>(["points", "vecteurs"], [55, 45]));
}
