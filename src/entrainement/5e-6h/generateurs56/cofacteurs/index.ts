/**
 * `56gen167` — « Mineurs, cofacteurs, développement d'un déterminant » (5e (6h), « Géométrie analytique de l'espace » ;
 * manuel : synthèse 9 (11.5, 11.6) et sa remarque sur l'ordre > 3). NOUVEAU (chantier GÉNÉRATEURS B, 14/12/2026).
 *
 * DÉCOMPOSITION
 * - Raisonnement : 1) mineur de a_ij = déterminant de la matrice privée de la ligne i et de la colonne j ;
 *   2) cofacteur = (−1)^(i+j) × mineur (damier de signes + − + ⁄ − + − ⁄ + − +) ; 3) |A| = somme des produits des
 *   termes d'UNE rangée (ligne ou colonne) par leurs cofacteurs ; 4) on choisit la rangée qui a le plus de zéros (un
 *   terme nul n'apporte rien) ; 5) même méthode pour un déterminant d'ordre 4 (règle de Sarrus inapplicable).
 * - Pièges : 1) supprimer la colonne i et la ligne j (mineur de a_ji) ; 2) cofacteur = mineur sans le signe ;
 *   3) développer selon une rangée sans zéro (calcul plus long, pas faux) — l'écran demande LA plus pratique ;
 *   4) somme des termes × mineurs (signes oubliés) ; 5) Sarrus sur un déterminant d'ordre 4.
 * - Écrans : `cofacteur` 2 (mineur, cofacteur) ; `developpement` 3 (rangée choisie, cofacteur du terme non nul,
 *   |A|) ; `ordre4` 3 (rangée, cofacteur du seul terme non nul, |A|).
 * - Aides : 1) la définition ⁄ la règle ; 2) posée pour l'instance (matrice à rayer, signe (−1)^(i+j) écrit, rangée
 *   qui contient des zéros), jamais le résultat.
 * - Vérification : entiers exacts ; rangée = celle qui a le plus de zéros (unique par construction).
 */
import type { Mat } from "../communSystemes";
import { det, ent, entNonNul, melanger, parmi, selonPoids } from "../communSystemes";

export type FamilleCF = "cofacteur" | "developpement" | "ordre4";
export const CATALOGUE_VARIANTES: { id: FamilleCF; label: string }[] = [
  { id: "cofacteur", label: "Mineur et cofacteur d'un terme" },
  { id: "developpement", label: "Développer un déterminant d'ordre 3 selon la rangée la plus pratique" },
  { id: "ordre4", label: "Déterminant d'ordre 4 par les cofacteurs" },
];

export interface Rangee {
  ligne: boolean;
  k: number;
}
export interface ExerciceCF {
  famille: FamilleCF;
  A: Mat;
  i: number;
  j: number;
  rangee: Rangee;
}

export const termesRangee = (A: Mat, r: Rangee): [number, number][] => A.map((_, m) => (r.ligne ? [r.k, m] : [m, r.k]) as [number, number]);
export const zerosRangee = (A: Mat, r: Rangee) => termesRangee(A, r).filter(([i, j]) => A[i][j] === 0).length;
export const toutesRangees = (n: number): Rangee[] => [...Array.from({ length: n }, (_, k) => ({ ligne: true, k })), ...Array.from({ length: n }, (_, k) => ({ ligne: false, k }))];
export const idRangee = (r: Rangee) => `${r.ligne ? "L" : "C"}${r.k + 1}`;

function construire(f: FamilleCF): ExerciceCF {
  if (f === "cofacteur") {
    for (;;) {
      const A = Array.from({ length: 3 }, () => Array.from({ length: 3 }, () => ent(-6, 6)));
      const i = ent(0, 2);
      const j = ent(0, 2);
      if ((i + j) % 2 === 0 && Math.random() < 0.6) continue; // signe « − » plus souvent (le piège se voit)
      if (i === j) continue;
      const m = det(A.filter((_, a) => a !== i).map((l) => l.filter((_, b) => b !== j)));
      const mt = det(A.filter((_, a) => a !== j).map((l) => l.filter((_, b) => b !== i)));
      if (m === 0 || m === mt || A.flat().filter((x) => x === 0).length > 1) continue;
      return { famille: f, A, i, j, rangee: { ligne: true, k: 0 } };
    }
  }
  const n = f === "ordre4" ? 4 : 3;
  for (;;) {
    const A = Array.from({ length: n }, () => Array.from({ length: n }, () => entNonNul(-5, 5)));
    const r: Rangee = { ligne: Math.random() < 0.5, k: ent(0, n - 1) };
    const termes = termesRangee(A, r);
    // Un seul terme non nul dans la rangée choisie (ordre 3 : deux zéros ; ordre 4 : trois) — chaque autre rangée n'a
    // qu'un zéro au plus : la rangée la plus pratique est unique.
    const nz = f === "ordre4" ? 3 : 2;
    // Mélange de Fisher-Yates (jamais `sort` avec un comparateur aléatoire : son résultat dépend du moteur JavaScript, et un
    // `?code=` imprimé dans Chrome rouvrirait un autre exercice dans Safari).
    const zeros = melanger(termes).slice(0, nz);
    for (const [a, b] of zeros) A[a][b] = 0;
    if (f === "ordre4") for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) if (Math.abs(A[a][b]) > 3) A[a][b] = entNonNul(-3, 3);
    // Rangée la plus pratique UNIQUE : aucune autre rangée n'a autant de zéros.
    const autres = toutesRangees(n).filter((x) => !(x.ligne === r.ligne && x.k === r.k));
    if (autres.some((x) => zerosRangee(A, x) >= nz)) continue;
    const d = det(A);
    if (d === 0 || Math.abs(d) > 400) continue;
    const [i, j] = parmi(termes.filter(([a, b]) => A[a][b] !== 0));
    return { famille: f, A, i, j, rangee: r };
  }
}

export const construireAvecVarianteId = (id: string): ExerciceCF => construire((CATALOGUE_VARIANTES.find((c) => c.id === id)?.id ?? "cofacteur") as FamilleCF);
export const genererExerciceCF = (): ExerciceCF => construire(selonPoids<FamilleCF>(["cofacteur", "developpement", "ordre4"], [35, 45, 20]));
