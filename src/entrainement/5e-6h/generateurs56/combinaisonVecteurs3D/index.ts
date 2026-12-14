/**
 * `56gen133` — « Combinaison de vecteurs de l'espace » (5e (6h), « Géométrie vectorielle du plan et de l'espace »,
 * composantes ; manuel : synthèse 3, exercice 10 a). COPIE 3D de 4e gen22 « Combinaison de vecteurs » (réduire une
 * expression vectorielle, puis calculer ses composantes) : mêmes étapes, vecteurs à trois composantes. Chantier
 * GÉNÉRATEURS A du 13/12/2026.
 *
 * DÉCOMPOSITION
 * - Raisonnement : (1) composantes de chaque vecteur (donné par deux points : extrémité − origine) ou RÉDUCTION de
 *   l'expression (distributivité, regroupement : a·u + b·v + c·w) ; (2) composantes de la combinaison, composante par
 *   composante (k·u : × k ; u + v : on additionne).
 * - Pièges : coefficient non distribué à toute la parenthèse, signe « − » devant une parenthèse, vecteur répété oublié ;
 *   composantes « origine − extrémité », troisième composante oubliée, coefficient d'un seul vecteur appliqué.
 * - Écrans : `points` 3 (u = AB, v = CD, combinaison) ; `parentheses` 2 (coefficients a, b, c ; composantes).
 * - Aides : 1) la règle ; 2) posée pour l'instance (première composante) — jamais le résultat.
 * - Vérification : nombres exacts (fractions avec ½ ou ⅔, comme l'exercice 10 a : −½u + ⅔v).
 */
import type { V3 } from "../communVectorielle";
import { add, entNonNul, melanger, mul, parmi, pointAleatoire, selonPoids, sub, vecteurAleatoire } from "../communVectorielle";

export type FamilleCV = "points" | "parentheses";
export const CATALOGUE_VARIANTES: { id: FamilleCV; label: string }[] = [
  { id: "points", label: "Vecteurs donnés par des points, puis combinaison" },
  { id: "parentheses", label: "Réduire une expression avec parenthèses, puis composantes" },
];

/** Un terme a·(b₁·u + b₂·v + b₃·w) de l'expression (famille `parentheses`). */
export interface Groupe {
  facteur: number;
  coefs: [number, number, number];
}

export interface ExerciceCV {
  famille: FamilleCV;
  A: V3;
  B: V3;
  C: V3;
  D: V3;
  /** Vecteurs u, v, w (points : u = AB, v = CD ; w inutilisé). */
  u: V3;
  v: V3;
  w: V3;
  /** Coefficients de la combinaison (points) — ou coefficients RÉDUITS (parentheses). */
  coefs: [number, number, number];
  groupes: Groupe[];
}

function construire(famille: FamilleCV): ExerciceCV {
  if (famille === "points") {
    // Coefficients entiers, ou en demis ⁄ tiers avec des composantes qui s'y prêtent (exercice 10 a : −½u + ⅔v).
    const paire = parmi<[number, number]>([
      [2, -3],
      [3, 1],
      [-1, 2],
      [2, 1],
      [-2, 3],
      [1, -2],
      [-0.5, 2],
      [3, -0.5],
    ]);
    const A = pointAleatoire(4);
    const C = pointAleatoire(4);
    let u = vecteurAleatoire(4, 1);
    let v = vecteurAleatoire(4, 1);
    if (!Number.isInteger(paire[0])) u = mul(vecteurAleatoire(2, 1), 2);
    if (!Number.isInteger(paire[1])) v = mul(vecteurAleatoire(2, 1), 2);
    return { famille, A, B: add(A, u), C, D: add(C, v), u, v, w: { x: 0, y: 0, z: 0 }, coefs: [paire[0], paire[1], 0], groupes: [] };
  }
  // parentheses : 2 ou 3 groupes, un vecteur répété, un « − » devant une parenthèse.
  const u = vecteurAleatoire(4, 1);
  const v = vecteurAleatoire(4, 1);
  const w = vecteurAleatoire(4, 1);
  for (;;) {
    const groupes: Groupe[] = [];
    const n = parmi([2, 3]);
    for (let i = 0; i < n; i++) {
      const facteur = i === 0 ? parmi([2, 3, -2]) : parmi([-1, 2, -3, 3, 1]);
      const vecs = melanger([0, 1, 2]).slice(0, parmi([1, 2]));
      const coefs: [number, number, number] = [0, 0, 0];
      for (const j of vecs) coefs[j] = entNonNul(-2, 2);
      groupes.push({ facteur, coefs });
    }
    const red: [number, number, number] = [0, 1, 2].map((j) => groupes.reduce((s, g) => s + g.facteur * g.coefs[j], 0)) as [number, number, number];
    // Un vecteur au moins apparaît deux fois, la réduction n'est pas nulle, coefficients raisonnables.
    const apparitions = [0, 1, 2].map((j) => groupes.filter((g) => g.coefs[j] !== 0).length);
    if (!apparitions.some((x) => x >= 2)) continue;
    if (red.every((c) => c === 0) || red.some((c) => Math.abs(c) > 9)) continue;
    if (red.filter((c) => c !== 0).length < 2) continue;
    const r = add(add(mul(u, red[0]), mul(v, red[1])), mul(w, red[2]));
    if (Math.abs(r.x) + Math.abs(r.y) + Math.abs(r.z) === 0) continue;
    return { famille, A: u, B: u, C: u, D: u, u, v, w, coefs: red, groupes };
  }
}

export function construireAvecVarianteId(id: string): ExerciceCV {
  return construire((CATALOGUE_VARIANTES.find((c) => c.id === id)?.id ?? "points") as FamilleCV);
}
export function genererExerciceCV(): ExerciceCV {
  return construire(selonPoids<FamilleCV>(["points", "parentheses"], [50, 50]));
}

export const resultat = (e: ExerciceCV): V3 => add(add(mul(e.u, e.coefs[0]), mul(e.v, e.coefs[1])), mul(e.w, e.coefs[2]));
void sub;
