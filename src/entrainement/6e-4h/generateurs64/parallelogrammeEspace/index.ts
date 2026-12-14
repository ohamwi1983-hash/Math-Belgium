// Copie 6e (4h) de `5e-6h/generateurs56/parallelogrammeEspace/index.ts` (64gen31 ← 56gen141, chantier GÉNÉRATEURS A du chapitre 3 « Calcul vectoriel dans l'espace », 14/12/2026) — copiée pour que les deux années puissent diverger.
/**
 * `64gen31` — « Parallélogramme dans l'espace » (6e (4h), « Calcul vectoriel dans l'espace », vecteurs égaux ; manuel 4h :
 * synthèse 3 (3.3 : deux vecteurs non nuls AB et CD sont égaux si et seulement si ABDC est un parallélogramme), synthèses
 * 4 et 5 (composantes, distance), exercices 12 b (« calculer l'aire du quadrilatère HIBJ » : c'est un losange) et 13 b
 * (« démontrer que MNPQ est un rectangle »)). Copie de 56gen141 (5e (6h)), lui-même copie 3D de 4e gen84 « Nature d'un
 * quadrilatère ». Il colle au manuel 4h : vecteurs égaux par les composantes (3.3, 3.6), longueurs par la formule de la
 * distance (3.10) ; les DEUX familles sont gardées (`verifier` : 3.3 ; `nature` : ex. 12 b et 13 b). Le rectangle est
 * reconnu par ses diagonales égales. Chantier GÉNÉRATEURS A du 14/12/2026.
 *
 * DÉCOMPOSITION
 * - Raisonnement : ABCD est un parallélogramme si et seulement si AB = DC (ou AD = BC) ; D = A + BC ; nature : côtés
 *   consécutifs égaux ⟹ losange, diagonales égales ⟹ rectangle, les deux ⟹ carré.
 * - Pièges : AB = CD (c'est ABDC qui est un parallélogramme : l'ordre des lettres), D = B + C − A (point d'un autre
 *   parallélogramme), la cote oubliée ; nature conclue sur une seule propriété (un losange n'est pas un carré).
 * - Écrans : `verifier` 3 (AB, DC, verdict — tiré une fois sur deux, dont la moitié des « non » sont des ABDC) ;
 *   `nature` 4 (D, |AB|² et |AD|², |AC|² et |BD|², nature — tirée au quart).
 * - Aides : 1) la propriété ; 2) posée pour l'instance.
 */
import type { V3 } from "../../../5e-6h/generateurs56/communVectorielle";
import { add, dot, entNonNul, melanger, norme2, parmi, pointAleatoire, selonPoids, sub, v3, vecteurAleatoire } from "../../../5e-6h/generateurs56/communVectorielle";

export type FamillePG = "verifier" | "nature";
export const CATALOGUE_VARIANTES: { id: FamillePG; label: string }[] = [
  { id: "verifier", label: "ABCD est-il un parallélogramme ?" },
  { id: "nature", label: "Quatrième sommet, puis nature du parallélogramme" },
];

export type NaturePG = "quelconque" | "losange" | "rectangle" | "carre";
export type VerdictPG = "oui" | "abdc" | "decale";

export interface ExercicePG {
  famille: FamillePG;
  A: V3;
  B: V3;
  C: V3;
  D: V3;
  verdict: VerdictPG | null;
  nature: NaturePG | null;
}

/** Paires (u, v) de vecteurs entiers selon la nature voulue de ABCD (AB = u, AD = v). */
function paire(nature: NaturePG): [V3, V3] {
  const perm = melanger([0, 1, 2]);
  const sg = [0, 1, 2].map(() => (Math.random() < 0.5 ? -1 : 1));
  const p = (w: V3) => {
    const c = [w.x, w.y, w.z];
    return v3(sg[0] * c[perm[0]], sg[1] * c[perm[1]], sg[2] * c[perm[2]]);
  };
  for (;;) {
    let u: V3;
    let w: V3;
    if (nature === "carre") [u, w] = parmi<[V3, V3]>([[v3(1, 2, 2), v3(2, 1, -2)], [v3(2, 2, 1), v3(1, -2, 2)], [v3(3, 0, 0), v3(0, 3, 0)], [v3(2, 1, 2), v3(-2, 2, 1)], [v3(1, 2, 0), v3(-2, 1, 0)]]);
    else {
      u = vecteurAleatoire(3, 1);
      w = vecteurAleatoire(3, 1);
    }
    const n2u = norme2(u);
    const n2w = norme2(w);
    const ortho = dot(u, w) === 0;
    const colin = norme2({ x: u.y * w.z - u.z * w.y, y: u.z * w.x - u.x * w.z, z: u.x * w.y - u.y * w.x }) === 0;
    if (colin) continue;
    const ok = nature === "carre" ? ortho && n2u === n2w : nature === "rectangle" ? ortho && n2u !== n2w : nature === "losange" ? !ortho && n2u === n2w : !ortho && n2u !== n2w;
    if (ok) return [p(u), p(w)];
  }
}

function construire(famille: FamillePG): ExercicePG {
  const A = pointAleatoire(4);
  if (famille === "verifier") {
    const [u, w] = paire(parmi<NaturePG>(["quelconque", "quelconque", "rectangle", "losange"]));
    const B = add(A, u);
    const D0 = add(A, w);
    const C = add(B, w);
    const verdict = selonPoids<VerdictPG>(["oui", "abdc", "decale"], [50, 25, 25]);
    let D = D0;
    if (verdict === "abdc") D = add(C, u); // AB = CD : c'est ABDC qui est un parallélogramme.
    if (verdict === "decale") {
      const i = Math.random() < 0.6 ? 2 : parmi([0, 1]);
      const c = [D0.x, D0.y, D0.z];
      c[i] += entNonNul(-2, 2);
      D = v3(c[0], c[1], c[2]);
    }
    return { famille, A, B, C, D, verdict, nature: null };
  }
  const nature = parmi<NaturePG>(["quelconque", "losange", "rectangle", "carre"]);
  const [u, w] = paire(nature);
  const B = add(A, u);
  const C = add(B, w);
  return { famille, A, B, C, D: add(A, w), verdict: null, nature };
}

export function construireAvecVarianteId(id: string): ExercicePG {
  return construire((CATALOGUE_VARIANTES.find((c) => c.id === id)?.id ?? "verifier") as FamillePG);
}
export function genererExercicePG(): ExercicePG {
  return construire(selonPoids<FamillePG>(["verifier", "nature"], [50, 50]));
}

export const estParallelogramme = (e: ExercicePG) => {
  const ab = sub(e.B, e.A);
  const dc = sub(e.C, e.D);
  return ab.x === dc.x && ab.y === dc.y && ab.z === dc.z;
};
