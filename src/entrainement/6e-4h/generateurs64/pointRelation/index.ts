// Copie 6e (4h) de `5e-6h/generateurs56/pointRelation/index.ts` (64gen32 ← 56gen132, chantier GÉNÉRATEURS A du chapitre 3 « Calcul vectoriel dans l'espace », 14/12/2026) — copiée pour que les deux années puissent diverger.
/**
 * `64gen32` — « Point défini par une relation vectorielle » (6e (4h), « Calcul vectoriel dans l'espace », composantes de
 * AB, opérations sur les composantes ; manuel 4h : synthèse 4 (3.7, 3.8), exercices 6 b 2 (« P tel que OP = ¼·OB ») et
 * 8 b (« M tel que BM = ½·AC »)). Copie de 56gen132 (5e (6h)), lui-même copie 3D de 4e gen20 ⁄ gen21. Chantier
 * GÉNÉRATEURS A du 14/12/2026.
 *
 * Familles : `relation` GARDÉE (« AM = k·BC » ou « BM = k·AC », ex. 8 b ; coefficient ¼ AJOUTÉ aux coefficients tirés —
 * petit ajustement de la copie pour l'ex. 6 b 2) ; `translation` et `symetrique` RETIRÉES (image par une translation,
 * symétrique d'un point : aucun exercice du manuel 4h).
 *
 * DÉCOMPOSITION
 * - Raisonnement : (1) traduire la relation en composantes (AB = B − A ; k·u : chaque composante multipliée par k) ;
 *   (2) M = point de départ + composantes du vecteur.
 * - Pièges : « origine − extrémité » (vecteur opposé), soustraire au lieu d'ajouter, partir du mauvais point (B au lieu
 *   de A pour AM = k·BC), oublier le coefficient, oublier la cote z ou la recopier.
 * - Écrans : TROIS (BC, k·BC, M).
 * - Aides : 1) la règle en formule ; 2) posée pour l'instance (première coordonnée calculée) — jamais tout le résultat.
 * - Vérification : trois coordonnées exactes (demis et quarts possibles avec k = ±½, 3⁄2, ¼ ; k ∈ {±2, ±3, ±½, 3⁄2, ¼}).
 */
import type { V3 } from "../../../5e-6h/generateurs56/communVectorielle";
import { add, ent, mul, parmi, pointAleatoire, sub } from "../../../5e-6h/generateurs56/communVectorielle";

export type FamillePR = "relation";
export const CATALOGUE_VARIANTES: { id: FamillePR; label: string }[] = [{ id: "relation", label: "Point M tel que AM = k·BC" }];

export interface ExercicePR {
  famille: FamillePR;
  A: V3;
  B: V3;
  C: V3;
  k: number;
  /** Nom des points (relation : M défini à partir de A, B, C ; peut être « BM = k·AC » comme l'exercice 10 b). */
  noms: { depart: string; v1: string; v2: string };
}

function construire(famille: FamillePR): ExercicePR {
  const A = pointAleatoire(5);
  let B = pointAleatoire(5);
  while (sub(B, A).x === 0 && sub(B, A).y === 0) B = pointAleatoire(5);
  const C = pointAleatoire(5);
  // ¼ : ex. 6 b 2 du manuel 4h (OP = ¼·OB). −1 retiré de la copie : 56gen132 écrivait alors « CM = −1 AB » (et l'écran
  // « −1·AB ») au lieu de « CM = −AB » — défaut d'écriture de l'original, non corrigé en 5e (6h).
  const k = parmi([2, 3, -2, -3, 0.5, -0.5, 1.5, 0.25]);
  // Relation : « AM = k·BC » ou « BM = k·AC » (exercice 10 b).
  const noms = parmi([
    { depart: "A", v1: "B", v2: "C" },
    { depart: "B", v1: "A", v2: "C" },
    { depart: "C", v1: "A", v2: "B" },
  ]);
  void ent;
  return { famille, A, B, C, k, noms };
}

export function construireAvecVarianteId(id: string): ExercicePR {
  return construire((CATALOGUE_VARIANTES.find((c) => c.id === id)?.id ?? "relation") as FamillePR);
}
export function genererExercicePR(): ExercicePR {
  return construire("relation");
}

export const pt = (e: ExercicePR, n: string): V3 => (n === "A" ? e.A : n === "B" ? e.B : e.C);
/** Vecteur de la relation (v2 − v1) et point M. */
export const vecteurRelation = (e: ExercicePR) => sub(pt(e, e.noms.v2), pt(e, e.noms.v1));
export const pointM = (e: ExercicePR): V3 => add(pt(e, e.noms.depart), mul(vecteurRelation(e), e.k));
