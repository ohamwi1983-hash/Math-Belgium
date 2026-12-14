/**
 * `64gen52` — « Méthode de Gauss, ligne par ligne » (6e (4h), « Géométrie analytique de l'espace » ; chantier GÉNÉRATEURS B
 * du 14/12/2026). COPIE SÉPARÉE de `56gen170` (5e (6h)) réduite aux familles du manuel 4h : synthèse 11 (matrice du
 * système, transformations élémentaires, matrice échelonnée, substitution) et synthèse 12 (solution unique, simplement
 * indéterminé, doublement indéterminé, impossible) ; exploration 7 et exercice 18 (résoudre ET interpréter).
 * - Gardées : `unique` (ex. 18 a, c), `simple` (ex. 18 b, d), `double`, `impossible` (synthèse 12).
 * - Retirées : `rectangulaire` (deux équations, trois inconnues) et `troisDroites` (trois équations, deux inconnues) —
 *   le manuel 4h ne résout par Gauss que des systèmes de trois équations à trois inconnues.
 * - Mêmes flèches de transformation que la 5e (6h) (« L₂ ← 3L₂ − 2L₁ »). Paramètres du manuel : r (et s) pour les inconnues
 *   libres (`commun64/parametresManuel64.ts`). Tirages identiques à l'original (même graine, même instance).
 * Les 56gen d'origine ne changent pas.
 *
 * DÉCOMPOSITION
 * - Raisonnement : 1) matrice du système (donnée avec le système) ; 2) annuler le terme en x de L₂ à l'aide de L₁ :
 *   L₂ ← αL₂ + βL₁ avec α ≠ 0 et α·a₂₁ + β·a₁₁ = 0 ; 3) idem pour L₃ ; 4) annuler le terme en y de L₃ à l'aide de L₂
 *   (sauf si L₂ et L₃ n'ont déjà plus de coefficients) ; 5) lire la matrice échelonnée : une ligne « 0 = k ≠ 0 » ⇒
 *   impossible ; une ligne « 0 = 0 » ⇒ une inconnue libre (r), deux ⇒ deux (r, s) ; sinon remonter (z, puis y, puis x) ;
 *   6) interpréter : trois plans → un point, une droite, un plan (confondus), aucun point.
 * - Pièges : 2–4) α = 0 (équation perdue) ; opération qui n'annule pas le terme ; terme indépendant oublié (opération
 *   appliquée à la seule partie gauche) ; signe d'un produit ; 5) « 0 = 0 » pris pour impossible, « 0 = 5 » pour une
 *   infinité ; une seule inconnue libre alors qu'il en faut deux ; 6) aucune solution ⇒ « plans parallèles » (ils peuvent
 *   se couper deux à deux).
 * - Écrans : `unique`, `simple`, `impossible` 5 (L₂, L₃, L₃ encore, S, interprétation) ; `double` 4 (L₂, L₃, S,
 *   interprétation).
 * - Aides : 1) la règle (« α·a + β·b = 0, α ≠ 0 ») ; 2) les deux coefficients à rendre opposés, nommés pour l'instance
 *   (jamais l'opération ni la ligne) ; S : la dernière ligne lue ; interprétation : le lien solutions ↔ figure.
 * - Vérification : opération lue (« 3L2 − 2L1 », « L2 − (2/3)L1 », « −L2 + 2L1 » : TOUTE opération valable est acceptée)
 *   et nouvelle ligne = α·L_i + β·L_j pour l'opération DE L'ÉLÈVE ; l'écran suivant repart de la ligne de référence.
 *   Ensemble des solutions construit, jugé par substitution (toute paramétrisation juste acceptée).
 */
import type { Mat } from "../../../5e-6h/generateurs56/communSystemes";
import { ent, entNonNul, gaussReference, ligneNulle, parmi, produitMatVec, selonPoids } from "../../../5e-6h/generateurs56/communSystemes";

export type FamilleGL = "unique" | "simple" | "double" | "impossible";
export const CATALOGUE_VARIANTES: { id: FamilleGL; label: string }[] = [
  { id: "unique", label: "Trois équations, solution unique" },
  { id: "simple", label: "Trois équations, simplement indéterminé" },
  { id: "double", label: "Trois équations, doublement indéterminé" },
  { id: "impossible", label: "Trois équations, système impossible" },
];

export interface ExerciceGL {
  famille: FamilleGL;
  /** Matrice du système (p lignes, n + 1 colonnes). */
  M: Mat;
  /** Champ des familles rectangulaires de l'original (retirées) : toujours « point ». */
  issue: "droite" | "plan" | "vide" | "point";
}

const ligne = (n: number, m = 4) => Array.from({ length: n }, () => ent(-m, m));
const combiner = (a: number[], b: number[], p: number, q: number) => a.map((x, j) => p * x + q * b[j]);
const raisonnable = (M: Mat) => {
  const etapes = gaussReference(M);
  return etapes.every((s) => s.apres.flat().every((x) => Math.abs(x) <= 60));
};

/** Pivots non nuls et éliminations utiles (le terme à annuler n'est jamais déjà nul). */
function eliminationsPropres(M: Mat, n: number): boolean {
  if (M[0][0] === 0 || M.slice(1).some((l) => l[0] === 0)) return false;
  const et = gaussReference(M);
  if (M.length === 3 && n === 3) {
    const apres1 = et[1]?.apres;
    if (!apres1) return false;
    const deuxNulles = ligneNulle(apres1[1], 3) && ligneNulle(apres1[2], 3);
    if (deuxNulles) return true;
    return apres1[1][1] !== 0 && apres1[2][1] !== 0;
  }
  if (M.length === 3 && n === 2) {
    const apres1 = et[1]?.apres;
    return !!apres1 && apres1[1][1] !== 0 && apres1[2][1] !== 0;
  }
  return true;
}

function construire(f: FamilleGL): ExerciceGL {
  for (;;) {
    let M: Mat;
    const issue: ExerciceGL["issue"] = "point";
    {
      const s = [ent(-4, 4), ent(-4, 4), ent(-4, 4)];
      const L1 = [entNonNul(-3, 3), ...ligne(2)];
      let A: Mat;
      if (f === "unique") A = [L1, [entNonNul(-4, 4), ...ligne(2)], [entNonNul(-4, 4), ...ligne(2)]];
      else if (f === "double") {
        const k2 = parmi([-2, -1, 2, 3]);
        const k3 = parmi([-3, -2, 2]);
        A = [L1, L1.map((x) => k2 * x), L1.map((x) => k3 * x)];
      }
      else {
        const L2 = [entNonNul(-4, 4), ...ligne(2)];
        const p = parmi([-2, -1, 1, 2]);
        const q = parmi([-2, -1, 1, 2]);
        A = [L1, L2, combiner(L1, L2, p, q)];
      }
      const b = produitMatVec(A, s);
      if (f === "impossible") b[2] += entNonNul(-5, 5);
      M = A.map((l, i) => [...l, b[i]]);
      if (A.some((l) => l.every((x) => x === 0))) continue;
      if (f === "double" && (A[1][0] === A[0][0] || A[2][0] === A[0][0])) continue;
      if ((f === "simple" || f === "impossible") && [[0, 1], [0, 2], [1, 2]].some(([i, j]) => A[i].every((x, k) => x * A[j][0] === A[j][k] * A[i][0]))) continue;
    }
    if (M.flat().some((x) => Math.abs(x) > 30)) continue;
    const n = M[0].length - 1;
    if (!eliminationsPropres(M, n) || !raisonnable(M)) continue;
    if (f === "unique") {
      const E = gaussReference(M).at(-1)!.apres;
      if (E[2][2] === 0) continue;
    }
    return { famille: f, M, issue };
  }
}

export const construireAvecVarianteId = (id: string): ExerciceGL => construire((CATALOGUE_VARIANTES.find((c) => c.id === id)?.id ?? "unique") as FamilleGL);
export const genererExerciceGL = (): ExerciceGL => construire(selonPoids<FamilleGL>(["unique", "simple", "double", "impossible"], [30, 18, 7, 15]));
