/**
 * `56gen132` — « Point défini par une relation vectorielle » (5e (6h), « Géométrie vectorielle du plan et de l'espace »,
 * composantes ; manuel : exploration 4 f, synthèse 3, exercice 10 b). COPIE 3D de 4e gen20 « Point vectoriel » (image par
 * une translation, symétrique d'un point) et gen21 « Relation vectorielle » (point M tel que AM = k·BC) : mêmes étapes,
 * vecteurs à trois composantes. Chantier GÉNÉRATEURS A du 13/12/2026.
 *
 * DÉCOMPOSITION
 * - Raisonnement : (1) traduire la relation en composantes (AB = B − A ; k·u : chaque composante multipliée par k) ;
 *   (2) M = point de départ + composantes du vecteur.
 * - Pièges : « origine − extrémité » (vecteur opposé), soustraire au lieu d'ajouter, partir du mauvais point (B au lieu
 *   de A pour AM = k·BC), oublier le coefficient, oublier la cote z ou la recopier ; symétrique : prendre le milieu, ou le
 *   symétrique de l'autre point (2A − B).
 * - Écrans : translation 1 (A′) ; symétrique 2 (AB, A′) ; relation 3 (BC, k·BC, M).
 * - Aides : 1) la règle en formule ; 2) posée pour l'instance (première coordonnée calculée) — jamais tout le résultat.
 * - Vérification : trois coordonnées exactes (demis possibles avec k = ±½, ±3⁄2).
 */
import type { V3 } from "../communVectorielle";
import { add, ent, mul, parmi, pointAleatoire, selonPoids, sub, vecteurAleatoire } from "../communVectorielle";

export type FamillePR = "translation" | "symetrique" | "relation";
export const CATALOGUE_VARIANTES: { id: FamillePR; label: string }[] = [
  { id: "translation", label: "Image d'un point par une translation" },
  { id: "symetrique", label: "Symétrique d'un point par rapport à un autre" },
  { id: "relation", label: "Point M tel que AM = k·BC" },
];

export interface ExercicePR {
  famille: FamillePR;
  A: V3;
  B: V3;
  C: V3;
  /** Vecteur de la translation. */
  u: V3;
  k: number;
  /** Nom des points (relation : M défini à partir de A, B, C ; peut être « BM = k·AC » comme l'exercice 10 b). */
  noms: { depart: string; v1: string; v2: string };
}

function construire(famille: FamillePR): ExercicePR {
  const A = pointAleatoire(5);
  let B = pointAleatoire(5);
  while (sub(B, A).x === 0 && sub(B, A).y === 0) B = pointAleatoire(5);
  const C = pointAleatoire(5);
  const u = vecteurAleatoire(6, 1);
  const k = parmi([2, 3, -1, -2, -3, 0.5, -0.5, 1.5]);
  // Relation : « AM = k·BC » ou « BM = k·AC » (exercice 10 b).
  const noms = parmi([
    { depart: "A", v1: "B", v2: "C" },
    { depart: "B", v1: "A", v2: "C" },
    { depart: "C", v1: "A", v2: "B" },
  ]);
  void ent;
  return { famille, A, B, C, u, k, noms };
}

export function construireAvecVarianteId(id: string): ExercicePR {
  return construire((CATALOGUE_VARIANTES.find((c) => c.id === id)?.id ?? "translation") as FamillePR);
}
export function genererExercicePR(): ExercicePR {
  return construire(selonPoids<FamillePR>(["translation", "symetrique", "relation"], [30, 30, 40]));
}

export const pt = (e: ExercicePR, n: string): V3 => (n === "A" ? e.A : n === "B" ? e.B : e.C);
/** Vecteur de la relation (v2 − v1) et point M. */
export const vecteurRelation = (e: ExercicePR) => sub(pt(e, e.noms.v2), pt(e, e.noms.v1));
export const pointM = (e: ExercicePR): V3 => {
  if (e.famille === "translation") return add(e.A, e.u);
  if (e.famille === "symetrique") return sub(mul(e.B, 2), e.A);
  return add(pt(e, e.noms.depart), mul(vecteurRelation(e), e.k));
};
