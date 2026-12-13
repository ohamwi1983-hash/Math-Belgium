/**
 * `56gen146` — « Produit scalaire par les composantes » (5e (6h), « Géométrie vectorielle du plan et de l'espace » ;
 * manuel : exploration 8, synthèse 6 (10.14, 10.15), exercices 16 d, 17 a–b). Chantier GÉNÉRATEURS B du 13/12/2026.
 * NOUVEAU (la 4e calcule xx′ + yy′ pour l'orthogonalité sans le nommer : gen25).
 *
 * DÉCOMPOSITION
 * - Raisonnement : dans un repère orthonormé, u⃗ • v⃗ = x·x′ + y·y′ (+ z·z′ dans l'espace) et ‖u⃗‖ = √(u⃗ • u⃗) =
 *   √(x² + y² + z²). Avec des points : composantes AB⃗ = B − A (arrivée moins départ), puis la formule. Point d'une
 *   droite (ex. 17 b 2) : E ∈ AB ⇔ AE⃗ = t·AB⃗, alors AE⃗ • AB⃗ = t·‖AB⃗‖², d'où t, puis E = A + t·AB⃗.
 * - Pièges : oublier la troisième composante ; additionner au lieu de multiplier ; signe d'un produit de deux
 *   négatifs ; oublier la racine de la norme ; A − B au lieu de B − A ; t = ‖AB⃗‖² ⁄ k (fraction à l'envers) ; donner t
 *   pour une coordonnée.
 * - Écrans : `plan` ⁄ `espace` : u⃗ • v⃗, puis ‖u⃗‖ et ‖v⃗‖ (valeurs exactes) ; `points` : composantes de AB⃗ (trois
 *   champs), de CD⃗ (trois champs), puis AB⃗ • CD⃗ ; `pointDroite` : AB⃗ • AB⃗, puis t, puis les coordonnées de E.
 * - Aides : 1) la formule ; 2) posée pour l'instance (les produits à écrire, la composante à ne pas oublier) — jamais la
 *   valeur.
 * - Vérification : valeurs exactes (√, fractions) à 10⁻⁹ près ; décimal proche d'une norme irrationnelle = approchée
 *   SANS tentative ; composantes champ par champ.
 * - Situations : composantes entières de −6 à 6 (au moins une négative, jamais nulles toutes deux dans un même vecteur),
 *   produit jamais nul (l'orthogonalité est le sujet de 56gen148) ; points de −5 à 5 ; `pointDroite` : t ∈ {±1⁄2, 2,
 *   −1, 3⁄2, 1⁄3, 2⁄3, 3} avec k = t·‖AB⃗‖² entier.
 */
import type { Vec } from "../communProduitScalaire";
import { entier, moins, norme2, parmi, plus, fois, scal, selonPoids, vec } from "../communProduitScalaire";

export type FamillePC = "plan" | "espace" | "points" | "pointDroite";

export const CATALOGUE_VARIANTES: { id: FamillePC; label: string }[] = [
  { id: "plan", label: "Deux vecteurs du plan" },
  { id: "espace", label: "Deux vecteurs de l'espace" },
  { id: "points", label: "Vecteurs donnés par des points" },
  { id: "pointDroite", label: "Un point d'une droite" },
];

export interface ExercicePC {
  famille: FamillePC;
  dim: 2 | 3;
  u: Vec;
  v: Vec;
  /** Points (familles `points` : A, B, C, D ; `pointDroite` : A, B). */
  A: Vec;
  B: Vec;
  C: Vec;
  D: Vec;
  /** `pointDroite` : AE⃗ • AB⃗ = k, t = k ⁄ ‖AB⃗‖² (numérateur ⁄ dénominateur), E. */
  k: number;
  t: [number, number];
  E: Vec;
}

const T_POSSIBLES: [number, number][] = [
  [1, 2],
  [-1, 2],
  [2, 1],
  [-1, 1],
  [3, 2],
  [1, 3],
  [2, 3],
  [3, 1],
];

function vecteur(dim: 2 | 3, max = 6): Vec {
  for (;;) {
    const v = vec(entier(-max, max), entier(-max, max), dim === 3 ? entier(-max, max) : 0);
    const nonNuls = [v.x, v.y, v.z].filter((c) => c !== 0).length;
    if (nonNuls >= dim - (dim === 3 ? 1 : 0)) return v;
  }
}
const point = () => vec(entier(-5, 5), entier(-5, 5), entier(-5, 5));
const O = vec(0, 0, 0);

function construire(famille: FamillePC): ExercicePC {
  const vide = { A: O, B: O, C: O, D: O, k: 0, t: [0, 1] as [number, number], E: O };
  if (famille === "plan" || famille === "espace") {
    const dim = famille === "plan" ? 2 : 3;
    for (;;) {
      const u = vecteur(dim);
      const v = vecteur(dim);
      const negatif = [u.x, u.y, u.z, v.x, v.y, v.z].some((c) => c < 0);
      if (scal(u, v) !== 0 && negatif) return { famille, dim, u, v, ...vide };
    }
  }
  if (famille === "points") {
    for (;;) {
      const A = point();
      const B = point();
      const C = point();
      const D = point();
      const u = moins(B, A);
      const v = moins(D, C);
      if ([u, v].some((w) => [w.x, w.y, w.z].filter((c) => c !== 0).length < 2)) continue;
      if (scal(u, v) === 0 || Math.max(...[u, v].flatMap((w) => [Math.abs(w.x), Math.abs(w.y), Math.abs(w.z)])) > 7) continue;
      return { famille, dim: 3, u, v, A, B, C, D, k: 0, t: [0, 1], E: O };
    }
  }
  for (;;) {
    const A = point();
    const u = vecteur(3, 4);
    const B = plus(A, u);
    if ([B.x, B.y, B.z].some((c) => Math.abs(c) > 7)) continue;
    const t = parmi(T_POSSIBLES);
    const N = norme2(u);
    const k = (t[0] * N) / t[1];
    if (!Number.isInteger(k)) continue;
    const E = plus(A, fois(u, t[0] / t[1]));
    return { famille, dim: 3, u, v: u, A, B, C: O, D: O, k, t, E };
  }
}

export function construireAvecVarianteId(id: string): ExercicePC {
  return construire((CATALOGUE_VARIANTES.find((c) => c.id === id)?.id ?? "espace") as FamillePC);
}

/** Tirage libre : plan 20 %, espace 30 %, points 30 %, point d'une droite 20 %. */
export function genererExercicePC(): ExercicePC {
  return construire(selonPoids<FamillePC>(["plan", "espace", "points", "pointDroite"], [20, 30, 30, 20]));
}
