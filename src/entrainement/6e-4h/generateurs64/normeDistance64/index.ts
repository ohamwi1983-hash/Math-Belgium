/**
 * `64gen36` — « Norme et distance dans l'espace » (6e (4h), « Calcul vectoriel dans l'espace » ; chantier GÉNÉRATEURS B du
 * 14/12/2026). COPIE SÉPARÉE de `56gen138` (5e (6h)) réduite aux familles du manuel 4h : synthèse 2 (3.1, distance d'un
 * point à l'origine) et synthèse 5 (3.10, distance entre deux points, norme) ; exercices 1 d (distance de P et Q à
 * l'origine), 11 (longueur d'une poutre), 12 b et 13 c (longueurs des côtés et des diagonales d'une section de cube, pour
 * en reconnaître la nature et l'aire).
 * - Gardées : `distance`, `norme`, `triangle` (nature par les carrés des côtés : ex. 12 b, 13 b–c).
 * - Ajoutée par petit ajustement de `distance` : `origine` (|OP| d'un point P donné, un seul écran : ex. 1 d, 3.1).
 * - Retirée : `parametre` (coordonnée inconnue pour une distance donnée) — aucun exercice du manuel 4h.
 * Les 56gen d'origine ne changent pas.
 *
 * DÉCOMPOSITION
 * - Raisonnement : |OP| = √(x² + y² + z²) (Pythagore deux fois) ; ‖u‖ = √(x² + y² + z²) ; |AB| = ‖AB‖ ; nature d'un
 *   triangle par les CARRÉS des côtés (égaux : isocèle ; réciproque de Pythagore : rectangle).
 * - Pièges : deux carrés seulement (oubli de la cote), somme des composantes, carré d'un négatif, racine oubliée,
 *   valeur approchée ; triangle : comparer des longueurs approchées, oublier un cas (rectangle ET isocèle, équilatéral).
 * - Écrans : `origine` 1 (|OP|) ; `distance` 2 (AB, |AB|) ; `norme` 1 (‖u‖) ; `triangle` 2 (les trois carrés, la nature —
 *   choix fermé, nature tirée au cinquième).
 * - Aides : 1) la formule ; 2) posée pour l'instance — jamais le résultat.
 */
import type { V3 } from "../../../5e-6h/generateurs56/communVectorielle";
import { add, dot, ent, melanger, norme2, parmi, pointAleatoire, selonPoids, sub, v3, vecteurAleatoire } from "../../../5e-6h/generateurs56/communVectorielle";

export type FamilleND = "origine" | "distance" | "norme" | "triangle";
export const CATALOGUE_VARIANTES: { id: FamilleND; label: string }[] = [
  { id: "origine", label: "Distance d'un point à l'origine" },
  { id: "distance", label: "Distance de deux points" },
  { id: "norme", label: "Norme d'un vecteur" },
  { id: "triangle", label: "Nature d'un triangle de l'espace" },
];

export type Nature = "quelconque" | "isocele" | "rectangle" | "rectangleIsocele" | "equilateral";

export interface ExerciceND {
  famille: FamilleND;
  A: V3;
  B: V3;
  C: V3;
  u: V3;
  nature: Nature | null;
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
  const base = { A: v3(0, 0, 0), B: v3(0, 0, 0), C: v3(0, 0, 0), u: v3(0, 0, 0), nature: null };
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
  // origine (ajustement de `distance`, ex. 1 d) : P quelconque, au moins deux coordonnées non nulles ; A = O.
  let P = pointAleatoire(5);
  while ([P.x, P.y, P.z].filter((c) => c !== 0).length < 2 || Math.abs(P.x) + Math.abs(P.y) + Math.abs(P.z) < 4) P = pointAleatoire(5);
  return { ...base, famille, B: P, u: P };
}

export function construireAvecVarianteId(id: string): ExerciceND {
  return construire((CATALOGUE_VARIANTES.find((c) => c.id === id)?.id ?? "distance") as FamilleND);
}
export function genererExerciceND(): ExerciceND {
  return construire(selonPoids<FamilleND>(["origine", "distance", "norme", "triangle"], [20, 30, 20, 30]));
}
