/**
 * `56gen137` — « Points coplanaires, vecteurs coplanaires » (5e (6h), « Géométrie vectorielle du plan et de l'espace » ;
 * manuel : 10.8 (2), 10.9, exercices 3 b–c et 11 b). NOUVEAU (la notion n'existe pas dans le plan) ; la recherche de r et
 * s reprend l'écran « en composantes : poser et résoudre le système » de 4e gen82. Chantier GÉNÉRATEURS A du 13/12/2026.
 *
 * DÉCOMPOSITION
 * - Raisonnement : quatre points A, B, C (non alignés), D sont coplanaires si et seulement s'il existe r et s tels que
 *   AD = r·AB + s·AC (10.8) ; trois vecteurs u, v, w sont coplanaires s'il existe r et s tels que w = r·u + s·v (10.9).
 *   On TROUVE r et s avec deux composantes (un système de deux équations), puis on CONTRÔLE la troisième.
 * - Piège propre à l'espace : conclure « coplanaires » dès que r et s existent pour deux composantes — avec deux
 *   équations, on trouve presque toujours r et s ; c'est la troisième composante qui décide. Autres : composantes
 *   « origine − extrémité », erreur de signe dans le système, inconnue m oubliée dans la troisième équation.
 * - Écrans : `parametre` 4 (AB, AC, r et s, m) — exercice 3 c ; `vecteurs` 2 (r et s par les deux premières composantes,
 *   puis le verdict, choix fermé tiré une fois sur deux).
 * - Aides : 1) la propriété ; 2) le système posé pour l'instance — jamais la solution.
 * - Vérification : r, s, m exacts (fractions possibles pour m) ; verdict = choix fermé (une tentative).
 */
import type { V3 } from "../communVectorielle";
import { add, cross, entNonNul, estNul, mul, parmi, pointAleatoire, selonPoids, sub, v3, vecteurAleatoire } from "../communVectorielle";

export type FamilleCP = "parametre" | "vecteurs";
export const CATALOGUE_VARIANTES: { id: FamilleCP; label: string }[] = [
  { id: "parametre", label: "Paramètre pour que D soit dans le plan ABC" },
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
  /** Axe de l'inconnue m (parametre) ou axe de contrôle (vecteurs : toujours z). */
  axe: number;
  m: number;
  coplanaires: boolean;
}

const det2 = (a: number, b: number, c: number, d: number) => a * d - b * c;

function construire(famille: FamilleCP): ExerciceCP {
  for (;;) {
    const u = vecteurAleatoire(3, 1);
    const v = vecteurAleatoire(3, 1);
    if (estNul(cross(u, v))) continue;
    const r = entNonNul(-3, 3);
    const s = entNonNul(-3, 3);
    if (famille === "parametre") {
      const axe = parmi([2, 2, 1, 0]);
      const autres = [0, 1, 2].filter((i) => i !== axe);
      const cu = [u.x, u.y, u.z];
      const cv = [v.x, v.y, v.z];
      // Le système des deux composantes connues doit avoir une seule solution.
      if (det2(cu[autres[0]], cv[autres[0]], cu[autres[1]], cv[autres[1]]) === 0) continue;
      const A = pointAleatoire(3);
      const B = add(A, u);
      const C = add(A, v);
      const D = add(A, add(mul(u, r), mul(v, s)));
      if ([D.x, D.y, D.z].some((c) => Math.abs(c) > 12)) continue;
      return { famille, A, B, C, D, u, v, w: sub(D, A), r, s, axe, m: [D.x, D.y, D.z][axe], coplanaires: true };
    }
    if (det2(u.x, v.x, u.y, v.y) === 0) continue;
    const coplanaires = Math.random() < 0.5;
    let w = add(mul(u, r), mul(v, s));
    if (!coplanaires) w = v3(w.x, w.y, w.z + entNonNul(-3, 3));
    if ([w.x, w.y, w.z].some((c) => Math.abs(c) > 15) || estNul(w)) continue;
    return { famille, A: v3(0, 0, 0), B: u, C: v, D: w, u, v, w, r, s, axe: 2, m: 0, coplanaires };
  }
}

export function construireAvecVarianteId(id: string): ExerciceCP {
  return construire((CATALOGUE_VARIANTES.find((c) => c.id === id)?.id ?? "parametre") as FamilleCP);
}
export function genererExerciceCP(): ExerciceCP {
  return construire(selonPoids<FamilleCP>(["parametre", "vecteurs"], [55, 45]));
}
