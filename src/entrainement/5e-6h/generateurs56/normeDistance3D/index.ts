/**
 * `56gen138` — « Norme et distance dans l'espace » (5e (6h), « Géométrie vectorielle du plan et de l'espace », norme ;
 * manuel : 10.15, exploration 1 c, exploration 4 c, exercices 9 b et 10 a). COPIE 3D de 4e gen26 « Norme et distance »
 * (norme d'un vecteur, distance de deux points, nature d'un triangle, paramètre pour une norme donnée). Chantier
 * GÉNÉRATEURS A du 13/12/2026.
 *
 * DÉCOMPOSITION
 * - Raisonnement : ‖u‖ = √(x² + y² + z²) ; |AB| = ‖AB‖ ; nature d'un triangle par les CARRÉS des côtés (égaux : isocèle ;
 *   réciproque de Pythagore : rectangle) ; paramètre : (m − a)² = N² − (autres carrés), deux, une ou aucune solution.
 * - Pièges : deux carrés seulement (oubli de la cote), somme des composantes, carré d'un négatif, racine oubliée,
 *   valeur approchée ; triangle : comparer des longueurs approchées, oublier un cas (rectangle ET isocèle, équilatéral) ;
 *   paramètre : une seule des deux solutions, ou « aucune » oubliée.
 * - Écrans : `distance` 2 (AB, |AB|) ; `norme` 1 (‖u‖) ; `triangle` 2 (les trois carrés, la nature — choix fermé, nature
 *   tirée au cinquième) ; `parametre` 2 (le carré (m − a)², puis les valeurs de m : « Aucune ⁄ Au moins une valeur »).
 * - Aides : 1) la formule ; 2) posée pour l'instance — jamais le résultat.
 */
import type { V3 } from "../communVectorielle";
import { add, dot, ent, entNonNul, melanger, norme2, parmi, pointAleatoire, selonPoids, sub, v3, vecteurAleatoire } from "../communVectorielle";

export type FamilleND = "distance" | "norme" | "triangle" | "parametre";
export const CATALOGUE_VARIANTES: { id: FamilleND; label: string }[] = [
  { id: "distance", label: "Distance de deux points" },
  { id: "norme", label: "Norme d'un vecteur" },
  { id: "triangle", label: "Nature d'un triangle de l'espace" },
  { id: "parametre", label: "Paramètre pour une distance donnée" },
];

export type Nature = "quelconque" | "isocele" | "rectangle" | "rectangleIsocele" | "equilateral";

export interface ExerciceND {
  famille: FamilleND;
  A: V3;
  B: V3;
  C: V3;
  u: V3;
  nature: Nature | null;
  /** Paramètre : axe de m, distance visée N (|AB| = N, N entier), solutions. */
  axe: number;
  N: number;
  solutions: number[];
}

/** Nature d'un triangle d'après les carrés de ses côtés. */
export function natureDe(a2: number, b2: number, c2: number): Nature {
  const t = [a2, b2, c2].sort((x, y) => x - y);
  const rect = t[0] + t[1] === t[2];
  const iso = t[0] === t[1] || t[1] === t[2];
  if (t[0] === t[2]) return "equilateral";
  if (rect && iso) return "rectangleIsocele";
  if (rect) return "rectangle";
  if (iso) return "isocele";
  return "quelconque";
}

function permuter(p: V3, perm: number[], signes: number[]): V3 {
  const c = [p.x, p.y, p.z];
  return v3(signes[0] * c[perm[0]], signes[1] * c[perm[1]], signes[2] * c[perm[2]]);
}

/** Triangle de nature donnée, coordonnées entières petites. */
function triangle(nature: Nature): [V3, V3, V3] {
  const perm = melanger([0, 1, 2]);
  const signes = [0, 1, 2].map(() => (Math.random() < 0.5 ? -1 : 1));
  for (;;) {
    let u: V3;
    let w: V3;
    if (nature === "equilateral") {
      const k = ent(1, 3);
      u = v3(k, k, 0);
      w = v3(k, 0, k);
    } else if (nature === "rectangleIsocele") {
      [u, w] = parmi<[V3, V3]>([
        [v3(1, 2, 2), v3(2, 1, -2)],
        [v3(2, 2, 1), v3(1, -2, 2)],
        [v3(1, 2, 0), v3(-2, 1, 0)],
        [v3(2, 1, 2), v3(-2, 2, 1)],
      ]);
      if (dot(u, w) !== 0 || norme2(u) !== norme2(w)) continue;
    } else {
      u = vecteurAleatoire(3, 1);
      w = vecteurAleatoire(3, 1);
    }
    const A = pointAleatoire(3);
    const B = add(A, permuter(u, perm, signes));
    const C = add(A, permuter(w, perm, signes));
    const n = natureDe(norme2(sub(B, C)), norme2(sub(A, C)), norme2(sub(A, B)));
    if (norme2(sub(A, B)) === 0 || norme2(sub(A, C)) === 0 || norme2(sub(B, C)) === 0) continue;
    if (n !== nature) continue;
    // Le sommet de l'angle particulier n'est pas toujours A : on renomme au hasard.
    const ordre = melanger([A, B, C]);
    return [ordre[0], ordre[1], ordre[2]];
  }
}

function construire(famille: FamilleND): ExerciceND {
  const base = { A: v3(0, 0, 0), B: v3(0, 0, 0), C: v3(0, 0, 0), u: v3(0, 0, 0), nature: null, axe: 0, N: 0, solutions: [] as number[] };
  if (famille === "distance" || famille === "norme") {
    const A = pointAleatoire(5);
    let u = vecteurAleatoire(6, 0);
    while (Math.abs(u.x) + Math.abs(u.y) + Math.abs(u.z) < 4) u = vecteurAleatoire(6, 0);
    return { ...base, famille, A, B: add(A, u), u };
  }
  if (famille === "triangle") {
    const nature = parmi<Nature>(["quelconque", "isocele", "rectangle", "rectangleIsocele", "equilateral"]);
    const [A, B, C] = triangle(nature);
    return { ...base, famille, A, B, C, nature };
  }
  // parametre : B a une coordonnée inconnue m ; |AB| = N. Deux solutions (70 %), une (15 %), aucune (15 %).
  // Le cas est tiré UNE fois, avant les nombres (sinon les cas faciles à construire l'emportent).
  const cas = selonPoids(["deux", "une", "aucune"], [70, 15, 15]);
  for (;;) {
    const A = pointAleatoire(4);
    const axe = parmi([0, 1, 2]);
    const autres = [0, 1, 2].filter((i) => i !== axe).map(() => entNonNul(-4, 4));
    const somme = autres[0] ** 2 + autres[1] ** 2;
    let N: number;
    let solutions: number[];
    const a = [A.x, A.y, A.z][axe];
    if (cas === "deux") {
      const d = ent(1, 6);
      N = Math.sqrt(somme + d * d);
      if (!Number.isInteger(N)) continue;
      solutions = [a - d, a + d];
    } else if (cas === "une") {
      N = Math.sqrt(somme);
      if (!Number.isInteger(N)) continue;
      solutions = [a];
    } else {
      N = Math.floor(Math.sqrt(somme)) - ent(0, 1);
      if (N < 1 || N * N >= somme) continue;
      solutions = [];
    }
    const comps = [0, 0, 0];
    const idx = [0, 1, 2].filter((i) => i !== axe);
    comps[idx[0]] = autres[0];
    comps[idx[1]] = autres[1];
    comps[axe] = solutions.length > 0 ? solutions[0] - a : 0;
    const B = add(A, v3(comps[0], comps[1], comps[2]));
    return { ...base, famille, A, B, axe, N, solutions };
  }
}

export function construireAvecVarianteId(id: string): ExerciceND {
  return construire((CATALOGUE_VARIANTES.find((c) => c.id === id)?.id ?? "distance") as FamilleND);
}
export function genererExerciceND(): ExerciceND {
  return construire(selonPoids<FamilleND>(["distance", "norme", "triangle", "parametre"], [25, 20, 30, 25]));
}
