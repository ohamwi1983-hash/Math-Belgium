/**
 * `56gen170` — « Méthode de Gauss, ligne par ligne » (5e (6h), « Géométrie analytique de l'espace » ; manuel :
 * exploration 9, synthèses 20, 22, 25, exercices 17 série 2, 18 (systèmes rectangulaires), 19). NOUVEAU (chantier
 * GÉNÉRATEURS B, 14/12/2026). Décision du professeur : l'élève écrit les étapes LIGNE PAR LIGNE — il choisit l'opération
 * (L₂ → L₂ − 2L₁…) puis remplit la nouvelle ligne de la matrice, jusqu'à la matrice échelonnée, puis donne la solution
 * et l'interprétation géométrique.
 *
 * DÉCOMPOSITION
 * - Raisonnement : 1) matrice du système (donnée avec le système) ; 2) annuler le terme en x de L₂ à l'aide de L₁ :
 *   L₂ → αL₂ + βL₁ avec α ≠ 0 et α·a₂₁ + β·a₁₁ = 0 ; 3) idem pour L₃ ; 4) annuler le terme en y de L₃ à l'aide de L₂
 *   (sauf si L₂ et L₃ n'ont déjà plus de coefficients) ; 5) lire la matrice échelonnée : une ligne « 0 = k ≠ 0 » ⇒
 *   impossible ; une ligne « 0 = 0 » ⇒ une inconnue libre (λ), deux ⇒ deux (λ, μ) ; sinon remonter (z, puis y, puis x) ;
 *   6) interpréter : trois plans → un point, une droite, un plan, aucun point ; deux plans (2 équations) → droite, plan
 *   (confondus), aucun point (parallèles distincts) ; trois droites du plan (2 inconnues) → un point commun ou aucun.
 * - Pièges : 2–4) α = 0 (équation perdue) ; opération qui n'annule pas le terme ; terme indépendant oublié (opération
 *   appliquée à la seule partie gauche) ; signe d'un produit ; 5) « 0 = 0 » pris pour impossible, « 0 = 5 » pour une
 *   infinité ; une seule inconnue libre alors qu'il en faut deux ; 6) aucune solution ⇒ « plans parallèles » (ils peuvent
 *   se couper deux à deux).
 * - Écrans : `unique`, `simple`, `impossible` 5 (L₂, L₃, L₃ encore, S, interprétation) ; `double` 4 (L₂, L₃, S,
 *   interprétation) ; `rectangulaire` (2 équations, 3 inconnues) 3 (L₂, S, interprétation) ; `troisDroites` (3 équations,
 *   2 inconnues) 5.
 * - Aides : 1) la règle (« α·a + β·b = 0, α ≠ 0 ») ; 2) les deux coefficients à rendre opposés, nommés pour l'instance
 *   (jamais l'opération ni la ligne) ; S : la dernière ligne lue ; interprétation : le lien solutions ↔ figure.
 * - Vérification : opération lue (« 3L2 − 2L1 », « L2 − (2/3)L1 », « −L2 + 2L1 » : TOUTE opération valable est acceptée)
 *   et nouvelle ligne = α·L_i + β·L_j pour l'opération DE L'ÉLÈVE ; l'écran suivant repart de la ligne de référence
 *   (α > 0, entiers premiers entre eux : « on continue avec L₂ → 3L₂ − 2L₁ »). Ensemble des solutions construit, jugé
 *   par substitution (toute paramétrisation juste acceptée).
 */
import type { Mat } from "../communSystemes";
import { ent, entNonNul, gaussReference, ligneNulle, parmi, produitMatVec, selonPoids } from "../communSystemes";

export type FamilleGL = "unique" | "simple" | "double" | "impossible" | "rectangulaire" | "troisDroites";
export const CATALOGUE_VARIANTES: { id: FamilleGL; label: string }[] = [
  { id: "unique", label: "Trois équations, solution unique" },
  { id: "simple", label: "Trois équations, simplement indéterminé" },
  { id: "double", label: "Trois équations, doublement indéterminé" },
  { id: "impossible", label: "Trois équations, système impossible" },
  { id: "rectangulaire", label: "Système rectangulaire : deux équations, trois inconnues" },
  { id: "troisDroites", label: "Système rectangulaire : trois équations, deux inconnues" },
];

export interface ExerciceGL {
  famille: FamilleGL;
  /** Matrice du système (p lignes, n + 1 colonnes). */
  M: Mat;
  /** rectangulaire : plans sécants (droite), confondus (plan) ou parallèles (vide) ; troisDroites : point commun ou non. */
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
    let issue: ExerciceGL["issue"] = "point";
    if (f === "rectangulaire") {
      issue = selonPoids(["droite", "plan", "vide"] as const, [70, 15, 15]);
      const L1 = [entNonNul(-3, 3), ...ligne(2)];
      const b1 = ent(-9, 9);
      let L2: number[];
      let b2: number;
      if (issue === "droite") {
        L2 = [entNonNul(-4, 4), ...ligne(2)];
        b2 = ent(-9, 9);
        if (L1[0] * L2[1] === L1[1] * L2[0] && L1[0] * L2[2] === L1[2] * L2[0]) continue;
      } else {
        const k = parmi([-3, -2, -1, 2, 3]);
        L2 = L1.map((x) => k * x);
        b2 = k * b1 + (issue === "vide" ? entNonNul(-4, 4) : 0);
      }
      M = [
        [...L1, b1],
        [...L2, b2],
      ];
      if (M[1][0] === 0) continue;
    } else if (f === "troisDroites") {
      issue = Math.random() < 0.5 ? "point" : "vide";
      const s = [ent(-4, 4), ent(-4, 4)];
      const A = [[entNonNul(-3, 3), entNonNul(-4, 4)], [entNonNul(-4, 4), entNonNul(-4, 4)], [entNonNul(-4, 4), entNonNul(-4, 4)]];
      const b = produitMatVec(A, s);
      if (issue === "vide") b[2] += entNonNul(-4, 4);
      M = A.map((l, i) => [...l, b[i]]);
      // Trois droites deux à deux sécantes (sinon l'interprétation change de nature).
      if ([[0, 1], [0, 2], [1, 2]].some(([i, j]) => A[i][0] * A[j][1] === A[i][1] * A[j][0])) continue;
    } else {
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
export const genererExerciceGL = (): ExerciceGL => construire(selonPoids<FamilleGL>(["unique", "simple", "double", "impossible", "rectangulaire", "troisDroites"], [30, 18, 7, 15, 18, 12]));
