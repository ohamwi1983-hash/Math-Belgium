import type { Q } from "./rationnel";
import { divQ, egalQ, estNulQ, fois, moins, oppose, pgcd, q, qL, Q0, Q1 } from "./rationnel";

/**
 * Matrices, déterminants et systèmes d'équations linéaires EXACTS (56gen165–176, 5e (6h), « Géométrie analytique de
 * l'espace ») : matrices entières, déterminants par développement (exacts), mineurs et cofacteurs, termes de la règle
 * de Sarrus, étapes de référence de la méthode de Gauss (L_i → α·L_i + β·L_j, entiers), ensemble des solutions
 * (rationnels) par échelonnement réduit, et écritures KaTeX (matrice, déterminant, système, opération).
 */

export type Mat = number[][];

/* ------------------------------------------------------------------------------------------------
 * Tirage
 * ---------------------------------------------------------------------------------------------- */

export const ent = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1));
export function entNonNul(a: number, b: number): number {
  for (;;) {
    const n = ent(a, b);
    if (n !== 0) return n;
  }
}
export const parmi = <T>(t: readonly T[]): T => t[Math.floor(Math.random() * t.length)];
export function selonPoids<T>(t: readonly T[], p: readonly number[]): T {
  const s = p.reduce((a, b) => a + b, 0);
  let r = Math.random() * s;
  for (let i = 0; i < t.length; i++) {
    r -= p[i];
    if (r < 0) return t[i];
  }
  return t[t.length - 1];
}
export function melanger<T>(t: readonly T[]): T[] {
  const r = [...t];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}

/* ------------------------------------------------------------------------------------------------
 * Déterminants
 * ---------------------------------------------------------------------------------------------- */

/** Matrice privée de la ligne i et de la colonne j (indices à partir de 0). */
export const sousMatrice = (A: Mat, i: number, j: number): Mat => A.filter((_, k) => k !== i).map((l) => l.filter((_, m) => m !== j));
export function det(A: Mat): number {
  const n = A.length;
  if (n === 1) return A[0][0];
  if (n === 2) return A[0][0] * A[1][1] - A[1][0] * A[0][1];
  let s = 0;
  for (let j = 0; j < n; j++) if (A[0][j] !== 0) s += (j % 2 === 0 ? 1 : -1) * A[0][j] * det(sousMatrice(A, 0, j));
  return s + 0;
}
export const mineur = (A: Mat, i: number, j: number) => det(sousMatrice(A, i, j));
export const signeCofacteur = (i: number, j: number) => ((i + j) % 2 === 0 ? 1 : -1);
export const cofacteur = (A: Mat, i: number, j: number) => signeCofacteur(i, j) * mineur(A, i, j) + 0;

/** Les trois produits « descendants » et « montants » de la règle de Sarrus (ordre du manuel, synthèse 9). */
export function sarrus(A: Mat): { desc: [number, number, number][]; mont: [number, number, number][] } {
  const a = (i: number, j: number) => A[i - 1][j - 1];
  return {
    desc: [
      [a(1, 1), a(2, 2), a(3, 3)],
      [a(1, 2), a(2, 3), a(3, 1)],
      [a(1, 3), a(2, 1), a(3, 2)],
    ],
    mont: [
      [a(3, 1), a(2, 2), a(1, 3)],
      [a(3, 2), a(2, 3), a(1, 1)],
      [a(3, 3), a(2, 1), a(1, 2)],
    ],
  };
}
export const produit = (t: number[]) => t.reduce((p, x) => p * x, 1) + 0;

/** Remplace la colonne j par `b` (règle de Cramer). */
export const remplacerColonne = (A: Mat, j: number, b: number[]): Mat => A.map((l, i) => l.map((x, k) => (k === j ? b[i] : x)));
export const transposee = (A: Mat): Mat => A[0].map((_, j) => A.map((l) => l[j]));
export const produitMatVec = (A: Mat, x: number[]) => A.map((l) => l.reduce((s, a, j) => s + a * x[j], 0));

/* ------------------------------------------------------------------------------------------------
 * Systèmes : ensemble des solutions (échelonnement réduit exact)
 * ---------------------------------------------------------------------------------------------- */

export type NatureEnsemble = "unique" | "vide" | "droite" | "plan" | "espace";
export interface Ensemble {
  nature: NatureEnsemble;
  /** Une solution particulière (absente si vide). */
  point?: Q[];
  /** Vecteurs directeurs (0, 1, 2 ou 3). */
  directions: Q[][];
  rang: number;
  rangAugmente: number;
}

/** Ensemble des solutions de A·X = b (A : p × n entiers ou rationnels). */
export function resoudre(A: Mat, b: number[]): Ensemble {
  const p = A.length;
  const n = A[0].length;
  const M: Q[][] = A.map((l, i) => [...l.map((x) => q(x)), q(b[i])]);
  const pivots: number[] = [];
  let r = 0;
  for (let c = 0; c < n && r < p; c++) {
    const k = M.findIndex((l, i) => i >= r && !estNulQ(l[c]));
    if (k < 0) continue;
    [M[r], M[k]] = [M[k], M[r]];
    const piv = M[r][c];
    M[r] = M[r].map((x) => divQ(x, piv));
    for (let i = 0; i < p; i++)
      if (i !== r && !estNulQ(M[i][c])) {
        const f = M[i][c];
        M[i] = M[i].map((x, j) => moins(x, fois(f, M[r][j])));
      }
    pivots.push(c);
    r++;
  }
  const incompatible = M.some((l, i) => i >= r && !estNulQ(l[n]));
  if (incompatible) return { nature: "vide", directions: [], rang: r, rangAugmente: r + 1 };
  const libres = Array.from({ length: n }, (_, j) => j).filter((j) => !pivots.includes(j));
  const point = Array.from({ length: n }, () => Q0);
  pivots.forEach((c, i) => (point[c] = M[i][n]));
  const directions = libres.map((f) => {
    const v = Array.from({ length: n }, () => Q0);
    v[f] = Q1;
    pivots.forEach((c, i) => (v[c] = oppose(M[i][f])));
    return v;
  });
  const nature: NatureEnsemble = libres.length === 0 ? "unique" : libres.length === 1 ? "droite" : libres.length === 2 ? "plan" : "espace";
  return { nature, point, directions, rang: r, rangAugmente: r };
}

export const rang = (A: Mat) => resoudre(A, A.map(() => 0)).rang;

/* ------------------------------------------------------------------------------------------------
 * Méthode de Gauss : étapes de référence (L_i → α·L_i + β·L_j, α > 0, entiers premiers entre eux)
 * ---------------------------------------------------------------------------------------------- */

export interface OperationLigne {
  /** Ligne modifiée et ligne utilisée (indices 0, 1, 2). */
  cible: number;
  partenaire: number;
  /** Colonne dont on annule le terme. */
  colonne: number;
  alpha: number;
  beta: number;
}
/** Opération la plus simple qui annule M[cible][col] à l'aide de M[partenaire][col] (pivot ≠ 0). */
export function operationReference(M: Mat, cible: number, partenaire: number, col: number): OperationLigne {
  const a = M[cible][col];
  const p = M[partenaire][col];
  if (a === 0) return { cible, partenaire, colonne: col, alpha: 1, beta: 0 };
  const g = pgcd(a, p);
  let alpha = p / g;
  let beta = -a / g;
  if (alpha < 0) {
    alpha = -alpha;
    beta = -beta;
  }
  return { cible, partenaire, colonne: col, alpha: alpha + 0, beta: beta + 0 };
}
export const appliquer = (M: Mat, o: { cible: number; partenaire: number; alpha: number; beta: number }): Mat =>
  M.map((l, i) => (i === o.cible ? l.map((x, j) => o.alpha * x + o.beta * M[o.partenaire][j] + 0) : [...l]));
export const ligneNulle = (l: number[], jusqua = l.length) => l.slice(0, jusqua).every((x) => x === 0);

export interface EtapeGaussRef {
  op: OperationLigne;
  avant: Mat;
  apres: Mat;
}
/** Échelonnement 3 × (n + 1) de référence : L₂ et L₃ avec L₁ (colonne 1), puis L₃ avec L₂ (colonne 2) — étape omise
 * quand L₂ et L₃ n'ont plus de coefficients (système doublement indéterminé ou plans parallèles). Pivots supposés non
 * nuls (le tirage s'en assure). */
export function gaussReference(M: Mat): EtapeGaussRef[] {
  const r: EtapeGaussRef[] = [];
  let cur = M.map((l) => [...l]);
  const n = M[0].length - 1;
  for (const [cible, partenaire, col] of [
    [1, 0, 0],
    [2, 0, 0],
    [2, 1, 1],
  ] as const) {
    if (cible >= M.length) continue;
    if (col === 1 && ligneNulle(cur[1], n)) continue;
    const op = operationReference(cur, cible, partenaire, col);
    const apres = appliquer(cur, op);
    r.push({ op, avant: cur, apres });
    cur = apres;
  }
  return r;
}

/* ------------------------------------------------------------------------------------------------
 * Écritures KaTeX
 * ---------------------------------------------------------------------------------------------- */

const cellule = (x: number | string | Q) => (typeof x === "number" ? `${x}` : typeof x === "string" ? x : qL(x, true));

/** Matrice entre parenthèses ; `barre` = nombre de colonnes avant la barre verticale (matrice d'un système). */
export function matriceL(M: (number | string | Q)[][], barre?: number): string {
  const n = M[0].length;
  const spec = barre !== undefined && barre < n ? `${"r".repeat(barre)}|${"r".repeat(n - barre)}` : "r".repeat(n);
  return `\\left(\\begin{array}{${spec}}${M.map((l) => l.map(cellule).join("&")).join("\\\\")}\\end{array}\\right)`;
}
/** Déterminant |…|. */
export const detL = (M: (number | string)[][]) => `\\begin{vmatrix}${M.map((l) => l.map(cellule).join("&")).join("\\\\")}\\end{vmatrix}`;
/** Une ligne de la matrice d'un système : « (0\;\;-3\;\;1\;|\;-4) ». */
export const ligneMatL = (l: number[], barre = l.length - 1) => matriceL([l], barre);

/** Terme « 3x », « -x », « +2y » (`premier` : pas de « + » devant). */
export function termeL(c: number | Q, v: string, premier: boolean): string {
  const a: Q = typeof c === "number" ? q(c) : c;
  if (estNulQ(a)) return "";
  const neg = a.n < 0;
  const abs = q(Math.abs(a.n), a.d);
  const coef = egalQ(abs, Q1) && v !== "" ? "" : qL(abs, true);
  return `${neg ? "-" : premier ? "" : "+"}${coef}${v}`;
}
/** Membre « 3x-y+2z » (« 0 » si tout est nul). */
export function combinaisonL(coefs: (number | Q)[], vars: string[]): string {
  let s = "";
  coefs.forEach((c, i) => {
    const t = termeL(c, vars[i], s === "");
    s += t;
  });
  return s === "" ? "0" : s;
}
export const equationL = (coefs: (number | Q)[], vars: string[], d: number | Q) => `${combinaisonL(coefs, vars)}=${cellule(d)}`;
/** Système en accolade. */
export const systemeL = (A: Mat, b: number[], vars: string[]) => `\\begin{cases}${A.map((l, i) => equationL(l, vars, b[i])).join("\\\\")}\\end{cases}`;
/** Opération « L_2\to 3L_2-2L_1 ». */
export function operationL(o: { cible: number; partenaire: number; alpha: number | Q; beta: number | Q }): string {
  const L = (k: number) => `L_{${k + 1}}`;
  return `${L(o.cible)}\\leftarrow ${combinaisonL([o.alpha, o.beta], [L(o.cible), L(o.partenaire)])}`;
}
export const VARS3 = ["x", "y", "z"];
export const VARS2 = ["x", "y"];
export const signe = (x: number) => (x < 0 ? `\\left(${x}\\right)` : `${x}`);
