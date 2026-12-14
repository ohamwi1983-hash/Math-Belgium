/**
 * `56gen166` — « Déterminant d'ordre 2, règle de Sarrus » (5e (6h), « Géométrie analytique de l'espace » ; manuel :
 * synthèse 9 (11.4), exercice 8 « si cela a un sens »). NOUVEAU (chantier GÉNÉRATEURS B, 14/12/2026).
 *
 * DÉCOMPOSITION
 * - Raisonnement : 1) un déterminant n'existe que pour une matrice CARRÉE ; 2) ordre 2 : |a b ; c d| = ad − cb (produit
 *   de la diagonale descendante moins produit de la diagonale montante) ; 3) ordre 3, règle de Sarrus : on recopie les
 *   deux premières colonnes à droite, on additionne les trois produits « descendants », 4) on additionne les trois
 *   produits « montants », 5) |A| = (somme descendante) − (somme montante).
 * - Pièges : 1) « déterminant » d'une matrice 2 × 3 ; 2) ad + cb, cb − ad (signe), ab − cd (lignes au lieu des
 *   diagonales) ; 3) une seule diagonale descendante (colonnes non recopiées) ; 4) signes des facteurs négatifs ;
 *   5) somme descendante PLUS somme montante (signe des diagonales montantes oublié).
 * - Écrans : `ordre2` 1 ; `sarrus` 3 (somme descendante, somme montante, |A|) ; `sens` 2 (deux matrices, « N'existe
 *   pas ⁄ Existe » puis la valeur — carrée ou non tiré une fois sur deux pour chacune).
 * - Aides : 1) la règle ; 2) la règle posée sur l'instance sans le résultat (produits écrits, pas calculés).
 * - Vérification : valeurs exactes ; messages ciblés (somme au lieu de différence, signe, diagonale unique).
 */
import type { Mat } from "../communSystemes";
import { ent, entNonNul, parmi, selonPoids } from "../communSystemes";

export type FamilleDC = "ordre2" | "sarrus" | "sens";
export const CATALOGUE_VARIANTES: { id: FamilleDC; label: string }[] = [
  { id: "ordre2", label: "Déterminant d'ordre 2" },
  { id: "sarrus", label: "Déterminant d'ordre 3 par la règle de Sarrus" },
  { id: "sens", label: "Le déterminant a-t-il un sens ?" },
];

export interface ExerciceDC {
  famille: FamilleDC;
  /** ordre2 ⁄ sarrus : A ; sens : A et B. */
  A: Mat;
  B: Mat;
}

const matrice = (p: number, n: number, m: number): Mat => Array.from({ length: p }, () => Array.from({ length: n }, () => ent(-m, m)));

function construire(f: FamilleDC): ExerciceDC {
  if (f === "ordre2") {
    for (;;) {
      const A = [
        [entNonNul(-9, 9), entNonNul(-9, 9)],
        [entNonNul(-9, 9), entNonNul(-9, 9)],
      ];
      const d = A[0][0] * A[1][1] - A[1][0] * A[0][1];
      // Au moins un négatif, et les erreurs typiques donnent des valeurs différentes.
      if (!A.flat().some((x) => x < 0) || d === 0 || A[0][0] * A[1][1] + A[1][0] * A[0][1] === d) continue;
      return { famille: f, A, B: [] };
    }
  }
  if (f === "sarrus") {
    for (;;) {
      const A = matrice(3, 3, 5);
      const zeros = A.flat().filter((x) => x === 0).length;
      if (zeros > 2 || !A.flat().some((x) => x < 0)) continue;
      const desc = A[0][0] * A[1][1] * A[2][2] + A[0][1] * A[1][2] * A[2][0] + A[0][2] * A[1][0] * A[2][1];
      const mont = A[2][0] * A[1][1] * A[0][2] + A[2][1] * A[1][2] * A[0][0] + A[2][2] * A[1][0] * A[0][1];
      if (mont === 0 || desc === 0 || Math.abs(desc) > 150 || Math.abs(mont) > 150) continue;
      return { famille: f, A, B: [] };
    }
  }
  const forme = (carree: boolean): Mat => {
    const [p, n] = carree ? parmi([[2, 2], [3, 3]]) : parmi([[2, 3], [3, 2]]);
    for (;;) {
      const M = matrice(p, n, p === 3 && n === 3 ? 4 : 6);
      if (M.flat().filter((x) => x === 0).length <= 1) return M;
    }
  };
  // Carrée ou non tiré une fois sur deux pour CHAQUE matrice (le verdict de B ne se déduit pas de celui de A).
  const A = forme(Math.random() < 0.5);
  const B = forme(Math.random() < 0.5);
  return { famille: f, A, B };
}

export const construireAvecVarianteId = (id: string): ExerciceDC => construire((CATALOGUE_VARIANTES.find((c) => c.id === id)?.id ?? "ordre2") as FamilleDC);
export const genererExerciceDC = (): ExerciceDC => construire(selonPoids<FamilleDC>(["ordre2", "sarrus", "sens"], [25, 50, 25]));
