/* Solveurs INDÉPENDANTS des générateurs 56gen165–175 (chantier GÉNÉRATEURS B, « Géométrie analytique de l'espace ») :
 * réponses recalculées à partir des DONNÉES de l'instance seulement (fractions BigInt écrites ici, sans importer les étapes
 * ni `communSystemes`), au format transmis par l'écran (cases jointes par \u001f, forme de l'ensemble, choix).
 * `style` varie l'écriture : 0 = fractions « a/b », 1 = décimaux ou écritures équivalentes (« 3·2 », « 6/4 »…). */
import type { DefinitionEcrans } from "@src/entrainement/5e-4h/ui5e/ecransTrigo.types";
import type { AdaptateurFeuilleExercices } from "@src/entrainement/export/genererFeuilleExercices";
import * as G165 from "@src/entrainement/5e-6h/generateurs56/lectureMatrice";
import { DEFINITION_LM } from "@src/entrainement/5e-6h/generateurs56/lectureMatrice/definition";
import { adaptateurEvaluationLectureMatrice } from "@src/entrainement/5e-6h/generateurs56/lectureMatrice/exportEvaluation";
import * as G166 from "@src/entrainement/5e-6h/generateurs56/determinantCalcul";
import { DEFINITION_DC } from "@src/entrainement/5e-6h/generateurs56/determinantCalcul/definition";
import { adaptateurEvaluationDeterminantCalcul } from "@src/entrainement/5e-6h/generateurs56/determinantCalcul/exportEvaluation";
import * as G167 from "@src/entrainement/5e-6h/generateurs56/cofacteurs";
import { DEFINITION_CF } from "@src/entrainement/5e-6h/generateurs56/cofacteurs/definition";
import { adaptateurEvaluationCofacteurs } from "@src/entrainement/5e-6h/generateurs56/cofacteurs/exportEvaluation";
import * as G168 from "@src/entrainement/5e-6h/generateurs56/proprietesDeterminants";
import { DEFINITION_PD } from "@src/entrainement/5e-6h/generateurs56/proprietesDeterminants/definition";
import { adaptateurEvaluationProprietesDeterminants } from "@src/entrainement/5e-6h/generateurs56/proprietesDeterminants/exportEvaluation";
import * as G169 from "@src/entrainement/5e-6h/generateurs56/planDeterminant";
import { DEFINITION_PL } from "@src/entrainement/5e-6h/generateurs56/planDeterminant/definition";
import { adaptateurEvaluationPlanDeterminant } from "@src/entrainement/5e-6h/generateurs56/planDeterminant/exportEvaluation";
import * as G170 from "@src/entrainement/5e-6h/generateurs56/gaussLignes";
import { DEFINITION_GL } from "@src/entrainement/5e-6h/generateurs56/gaussLignes/definition";
import { adaptateurEvaluationGauss } from "@src/entrainement/5e-6h/generateurs56/gaussLignes/exportEvaluation";
import * as G171 from "@src/entrainement/5e-6h/generateurs56/regleCramer";
import { DEFINITION_CR } from "@src/entrainement/5e-6h/generateurs56/regleCramer/definition";
import { adaptateurEvaluationCramer } from "@src/entrainement/5e-6h/generateurs56/regleCramer/exportEvaluation";
import * as G172 from "@src/entrainement/5e-6h/generateurs56/solutionUnique";
import { DEFINITION_SU } from "@src/entrainement/5e-6h/generateurs56/solutionUnique/definition";
import { adaptateurEvaluationSolutionUnique } from "@src/entrainement/5e-6h/generateurs56/solutionUnique/exportEvaluation";
import * as G173 from "@src/entrainement/5e-6h/generateurs56/interpretationSystemes";
import { DEFINITION_IS } from "@src/entrainement/5e-6h/generateurs56/interpretationSystemes/definition";
import { adaptateurEvaluationInterpretation } from "@src/entrainement/5e-6h/generateurs56/interpretationSystemes/exportEvaluation";
import * as G174 from "@src/entrainement/5e-6h/generateurs56/discussionSystemes";
import { DEFINITION_DS } from "@src/entrainement/5e-6h/generateurs56/discussionSystemes/definition";
import { adaptateurEvaluationDiscussion } from "@src/entrainement/5e-6h/generateurs56/discussionSystemes/exportEvaluation";
import * as G175 from "@src/entrainement/5e-6h/generateurs56/detectiveAnalytique";
import { DEFINITION_DA } from "@src/entrainement/5e-6h/generateurs56/detectiveAnalytique/definition";
import { adaptateurEvaluationDetectiveAnalytique } from "@src/entrainement/5e-6h/generateurs56/detectiveAnalytique/exportEvaluation";

export type Rep = Record<string, string[]>;
export interface Gen<E> {
  id: string;
  def: DefinitionEcrans<E, string>;
  adapt: AdaptateurFeuilleExercices<E>;
  catalogue: { id: string; label: string }[];
  libre: () => E;
  variante: (id: string) => E;
  solveur: (e: E, style: number) => Rep;
}

/* ------------------------------ Fractions BigInt ------------------------------ */
export type F = [bigint, bigint];
const g = (a: bigint, b: bigint): bigint => (b === 0n ? (a < 0n ? -a : a) : g(b, a % b));
export const F = (n: number | bigint, d: number | bigint = 1n): F => {
  let N = BigInt(n);
  let D = BigInt(d);
  if (D < 0n) [N, D] = [-N, -D];
  const k = g(N, D) || 1n;
  return [N / k, D / k];
};
export const add = (a: F, b: F) => F(a[0] * b[1] + b[0] * a[1], a[1] * b[1]);
export const sub = (a: F, b: F) => F(a[0] * b[1] - b[0] * a[1], a[1] * b[1]);
export const mul = (a: F, b: F) => F(a[0] * b[0], a[1] * b[1]);
export const div = (a: F, b: F) => F(a[0] * b[1], a[1] * b[0]);
export const nul = (a: F) => a[0] === 0n;
export const egal = (a: F, b: F) => a[0] === b[0] && a[1] === b[1];
export function ecrire(a: F, style = 0): string {
  if (a[1] === 1n) return `${a[0]}`.replace("-", style % 2 ? "−" : "-");
  if (style % 3 === 1 && (a[1] === 2n || a[1] === 4n || a[1] === 5n)) return `${Number(a[0]) / Number(a[1])}`.replace(".", ",");
  if (style % 3 === 2) return `${a[0] * 2n}/${a[1] * 2n}`;
  return `${a[0]}/${a[1]}`;
}
const SEP = "\u001f";
const enc = (t: string[]) => t.join(SEP);

/* ------------------------------ Matrices (indépendant) ------------------------------ */
type M = number[][];
export function detN(A: M): number {
  if (A.length === 1) return A[0][0];
  // Développement selon la première colonne (le générateur développe selon la première ligne).
  let s = 0;
  for (let i = 0; i < A.length; i++) {
    if (A[i][0] === 0) continue;
    const S = A.filter((_, k) => k !== i).map((l) => l.slice(1));
    s += (i % 2 ? -1 : 1) * A[i][0] * detN(S);
  }
  return s;
}
/** Échelonnement réduit en fractions : rang, pivots, solution (point + directions) ou null (impossible). */
export function rref(A: M, b: number[]) {
  const p = A.length;
  const n = A[0].length;
  const R: F[][] = A.map((l, i) => [...l.map((x) => F(x)), F(b[i])]);
  const piv: number[] = [];
  let r = 0;
  for (let c = 0; c < n && r < p; c++) {
    let k = -1;
    for (let i = r; i < p; i++) if (!nul(R[i][c])) { k = i; break; }
    if (k < 0) continue;
    [R[r], R[k]] = [R[k], R[r]];
    const pv = R[r][c];
    R[r] = R[r].map((x) => div(x, pv));
    for (let i = 0; i < p; i++) if (i !== r && !nul(R[i][c])) { const f = R[i][c]; R[i] = R[i].map((x, j) => sub(x, mul(f, R[r][j]))); }
    piv.push(c);
    r++;
  }
  const vide = R.some((l, i) => i >= r && !nul(l[n]));
  const libres = Array.from({ length: n }, (_, j) => j).filter((j) => !piv.includes(j));
  return { R, piv, rang: r, vide, libres };
}
/** Paramétrisation en texte (λ, μ écrits « lambda », « mu ») de l'ensemble des solutions. */
export function ensembleTexte(A: M, b: number[], style = 0): string {
  const n = A[0].length;
  const { R, piv, vide, libres } = rref(A, b);
  if (vide) return "vide";
  const noms = style % 2 ? ["λ", "μ"] : ["lambda", "mu"];
  const nomLibre = new Map(libres.map((j, k) => [j, noms[k]]));
  const champs = Array.from({ length: n }, (_, j) => {
    if (nomLibre.has(j)) return nomLibre.get(j)!;
    const i = piv.indexOf(j);
    let s = ecrire(R[i][n]);
    for (const f of libres) {
      const c = sub(F(0), R[i][f]);
      if (nul(c)) continue;
      s += ` + (${ecrire(c)})*${nomLibre.get(f)}`;
    }
    return s;
  });
  const forme = libres.length === 0 ? "unique" : libres.length === 1 ? "lambda" : "lambdaMu";
  return enc([forme, ...champs]);
}
/** Opération L_c → αL_c + βL_p qui annule la colonne (α > 0, premiers entre eux) et la matrice obtenue. */
function opRef(Mx: M, c: number, p: number, col: number) {
  const a = Mx[c][col];
  const pv = Mx[p][col];
  const gg = Number(g(BigInt(a), BigInt(pv))) || 1;
  let al = pv / gg;
  let be = -a / gg;
  if (al < 0) [al, be] = [-al, -be];
  const apres = Mx.map((l, i) => (i === c ? l.map((x, j) => al * x + be * Mx[p][j]) : [...l]));
  return { al, be, apres };
}
const texteOp = (c: number, p: number, al: number, be: number, style: number) => (style % 2 ? `${al}·L${c + 1} ${be < 0 ? "−" : "+"} ${Math.abs(be)}L${p + 1}` : `${al}L${c + 1}${be < 0 ? "-" : "+"}${Math.abs(be)}L${p + 1}`);
/** Plan de Gauss indépendant : liste de (op, ligne) au format transmis + matrice échelonnée. */
export function gaussPlan(Mx: M, style: number): { reps: string[][]; E: M } {
  const n = Mx[0].length - 1;
  let cur = Mx.map((l) => [...l]);
  const reps: string[][] = [];
  const etapes: [number, number, number][] = Mx.length === 2 ? [[1, 0, 0]] : [[1, 0, 0], [2, 0, 0], [2, 1, 1]];
  for (const [c, p, col] of etapes) {
    if (col === 1 && cur[1].slice(0, n).every((x) => x === 0)) continue;
    // Variante d'écriture : une opération NON réduite (multipliée par 2) est aussi juste ; la ligne suit.
    const o = opRef(cur, c, p, col);
    const k = style % 3 === 2 ? 2 : 1;
    const ligne = o.apres[c].map((x) => k * x);
    reps.push([texteOp(c, p, k * o.al, k * o.be, style), enc(ligne.map((x) => `${x}`))]);
    cur = o.apres;
  }
  return { reps, E: cur };
}

/* ------------------------------ Solveurs ------------------------------ */
const NEXISTE = "\u0003nexistepas";
const AUCUNE = "\u0003aucune";

function s165(e: G165.ExerciceLM, st: number): Rep {
  if (e.famille === "genre") {
    const v = F(e.M[e.i][e.j], 10);
    const val = e.M[e.pi][e.pj];
    void val;
    return { genre: [`${e.M.length}`, `${e.M[0].length}`], terme: [ecrire(v, st)], place: [`${e.pi + 1}`, `${e.pj + 1}`] };
  }
  if (e.famille === "termeGeneral") {
    const f = e.formule;
    const val = (i: number, j: number) => (f.genre === "affine" ? f.alpha * i + f.beta * j + f.gamma : i * j + f.gamma);
    return { grille: [enc(e.M.flatMap((l, i) => l.map((_, j) => `${val(i + 1, j + 1)}`)))] };
  }
  // Matrice d'un système : on relit chaque équation ÉCRITE (membres gauche ⁄ droite) et on passe tout à gauche.
  const lignes = e.ecriture.map((places, i) => {
    const r = [0, 0, 0, 0];
    for (const pl of places) {
      const ecrit = pl.k < 3 ? (pl.gauche ? e.A[i][pl.k] : -e.A[i][pl.k]) : pl.gauche ? -e.b[i] : e.b[i];
      // coefficient ramené : à gauche il reste, à droite il change de signe ; constante : à droite elle reste.
      if (pl.k < 3) r[pl.k] += pl.gauche ? ecrit : -ecrit;
      else r[3] += pl.gauche ? -ecrit : ecrit;
    }
    return r;
  });
  return { matrice: [enc(lignes.flat().map((x) => `${x}`))] };
}

function s166(e: G166.ExerciceDC): Rep {
  const A = e.A;
  if (e.famille === "ordre2") return { det: [`${detN(A)}`] };
  if (e.famille === "sens") {
    const v = (Mx: M) => (Mx.length === Mx[0].length ? `${detN(Mx)}` : NEXISTE);
    return { A: [v(e.A)], B: [v(e.B)] };
  }
  const a = (i: number, j: number) => A[i - 1][j - 1];
  const D = a(1, 1) * a(2, 2) * a(3, 3) + a(1, 2) * a(2, 3) * a(3, 1) + a(1, 3) * a(2, 1) * a(3, 2);
  return { desc: [`${D}`], mont: [`${D - detN(A)}`], det: [`${detN(A)}`] };
}

function s167(e: G167.ExerciceCF): Rep {
  const A = e.A;
  const n = A.length;
  const minor = (i: number, j: number) => detN(A.filter((_, k) => k !== i).map((l) => l.filter((_, m) => m !== j)));
  const cof = (i: number, j: number) => ((i + j) % 2 ? -1 : 1) * minor(i, j);
  if (e.famille === "cofacteur") return { mineur: [`${minor(e.i, e.j)}`], cofacteur: [`${cof(e.i, e.j)}`] };
  // Rangée la plus pratique : la ligne ou colonne qui a le plus de zéros.
  let best = { id: "", z: -1, termes: [] as [number, number][] };
  for (let k = 0; k < n; k++)
    for (const ligne of [true, false]) {
      const termes = Array.from({ length: n }, (_, m) => (ligne ? [k, m] : [m, k]) as [number, number]);
      const z = termes.filter(([i, j]) => A[i][j] === 0).length;
      if (z > best.z) best = { id: `${ligne ? "L" : "C"}${k + 1}`, z, termes };
    }
  const nn = best.termes.filter(([i, j]) => A[i][j] !== 0);
  return { rangee: [best.id], cofacteurs: nn.map(([i, j]) => `${cof(i, j)}`), det: [`${detN(A)}`] };
}

function s168(e: G168.ExercicePD): Rep {
  if (e.famille === "transformation") {
    // |B| et |C| calculés DIRECTEMENT sur les matrices affichées.
    const B = e.transfos[0].reduce((Mx, t) => G168.appliquerTransfo(Mx, t), e.A);
    const C = e.transfos[1].reduce((Mx, t) => G168.appliquerTransfo(Mx, t), e.A);
    return { B: [`${detN(B)}`], C: [`${detN(C)}`] };
  }
  const A = e.A;
  const T = A[0].map((_, j) => A.map((l) => l[j]));
  const nulle = [...A, ...T].some((l) => l.every((x) => x === 0));
  const prop = (u: number[], v: number[]) => u.every((x, k) => x * v[0] === v[k] * u[0]) && u.every((x, k) => u[0] * v[k] === x * v[0]) && (u[0] !== 0 || u.every((x, k) => x * v[1] === v[k] * u[1]));
  const paire = [A, T].some((Mx) => [[0, 1], [0, 2], [1, 2]].some(([i, j]) => prop(Mx[i], Mx[j])));
  const d = detN(A);
  const p = nulle ? "nulle" : paire ? "proportionnelles" : d === 0 ? "combinaison" : "aucune";
  return { propriete: [p], det: [`${d}`] };
}

function s169(e: G169.ExercicePL, st: number): Rep {
  const [u, v] = [e.u, e.v];
  const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  const d = n[0] * e.A[0] + n[1] * e.A[1] + n[2] * e.A[2];
  const k = st % 2 ? -2 : 1;
  const eq = st % 3 === 1 ? `${k * n[0]}x + ${k * n[1]}y + ${k * n[2]}z - ${k * d} = 0`.replace(/\+ -/g, "- ").replace(/- -/g, "+ ") : `${k * n[0]}x+${k * n[1]}y+${k * n[2]}z=${k * d}`.replace(/\+-/g, "-");
  const r: Rep = { abc: n.map((x) => `${x}`), equation: [eq] };
  if (e.famille === "troisPoints") {
    r.AB = u.map((x) => `${x}`);
    r.AC = v.map((x) => `${x}`);
  }
  return r;
}

function s170(e: G170.ExerciceGL, st: number): Rep {
  const { reps } = gaussPlan(e.M, st);
  const r: Rep = {};
  reps.forEach((x, k) => (r[`op${k + 1}`] = x));
  const A = e.M.map((l) => l.slice(0, -1));
  const b = e.M.map((l) => l[l.length - 1]);
  r.solution = [ensembleTexte(A, b, st)];
  const { vide, libres } = rref(A, b);
  const n = A[0].length;
  r.interpretation = [vide ? "vide" : libres.length === 0 ? "point" : libres.length === 1 ? "droite" : "plan"];
  void n;
  return r;
}

function s171(e: G171.ExerciceCR, st: number): Rep {
  const d = detN(e.A);
  const r: Rep = { detA: [`${d}`] };
  const sol: string[] = [];
  e.A.forEach((_, i) => {
    const Ai = e.A.map((l, k) => l.map((x, j) => (j === i ? e.b[k] : x)));
    const di = detN(Ai);
    r[`detA${i + 1}`] = [`${di}`];
    sol.push(ecrire(F(di, d), st));
  });
  r.solution = sol;
  return r;
}

function s172(e: G172.ExerciceSU): Rep {
  if (e.famille === "systeme") {
    const A = e.A;
    const b = e.b;
    let cas: string;
    const prop = (i: number, j: number) => {
      const u = [...A[i], b[i]];
      const v = [...A[j], b[j]];
      const k = u.findIndex((x) => x !== 0);
      return k >= 0 && v.every((x, m) => x * u[k] === u[m] * v[k]);
    };
    if (A.length === 2) cas = "deuxEquations";
    else if (A.some((l, i) => l.every((x) => x === 0) && b[i] === 0)) cas = "zero";
    else if ([[0, 1], [0, 2], [1, 2]].some(([i, j]) => A[i].every((x, k) => x === A[j][k]) && b[i] !== b[j])) cas = "memeGauche";
    else if ([[0, 1], [0, 2], [1, 2]].some(([i, j]) => prop(i, j))) cas = "multiple";
    else cas = detN(A) !== 0 ? "detNonNul" : "detNul";
    return { verdict: [cas === "detNonNul" ? "oui" : "non"], raison: [cas] };
  }
  // Ensemble : classement d'après les MORCEAUX (paramètres et appartenance d'un point isolé).
  const m = e.morceaux;
  const nb = (x: G172.Aff[]) => (x.some((a) => a.b !== 0) ? 2 : x.some((a) => a.a !== 0) ? 1 : 0);
  let cas: string;
  if (e.nombres.length) cas = "nombres";
  else if (m.length === 0) cas = (e.cas === "espace" ? "espace" : "vide");
  else if (m.length === 1) cas = ["point", "droite", "plan"][nb(m[0])];
  else {
    const types = m.map(nb).sort().join("");
    const point = m.find((x) => nb(x) === 0)!;
    const autre = m.find((x) => nb(x) > 0);
    const dans = (P: G172.Aff[], X: G172.Aff[]) => {
      // P (point) sur X (droite ⁄ plan) : système linéaire en λ, μ.
      const A = X.map((a) => [a.a, a.b]);
      const bb = X.map((a, i) => P[i].c - a.c);
      return !rref(A, bb).vide;
    };
    if (types === "00") cas = "deuxPoints";
    else if (types === "11") cas = "deuxDroites";
    else if (types === "01") cas = dans(point, autre!) ? "droite" : "droitePointHors";
    else cas = dans(point, autre!) ? "planPoint" : "planPointHors";
  }
  const possibles = ["point", "vide", "espace", "droite", "plan", "planPoint"];
  const ok = possibles.includes(cas);
  return { verdict: [ok ? "oui" : "non"], raison: [ok ? (cas === "planPoint" ? "plan" : cas) : cas] };
}

function s173(e: G173.ExerciceIS, st: number): Rep {
  const A = e.M.map((l) => l.slice(0, -1));
  const b = e.M.map((l) => l[l.length - 1]);
  if (e.famille === "deuxDroites") {
    const d = detN(A);
    const prop = e.M[0].every((x, k) => x * e.M[1][0] === e.M[1][k] * e.M[0][0]);
    return { position: [d !== 0 ? "secantes" : prop ? "confondues" : "paralleles"], solution: [ensembleTexte(A, b, st)] };
  }
  const { vide, libres } = rref(A, b);
  const nature = vide ? "vide" : libres.length === 0 ? "point" : libres.length === 1 ? "droite" : "plan";
  const par = (i: number, j: number) => A[i].every((x, k) => x * A[j].find((y) => y !== 0)! === A[j][k] * A[i][A[j].findIndex((y) => y !== 0)]);
  const conf = (i: number, j: number) => par(i, j) && e.M[i].every((x, k) => x * A[j].find((y) => y !== 0)! === e.M[j][k] * A[i][A[j].findIndex((y) => y !== 0)]);
  const paires = [[0, 1], [0, 2], [1, 2]];
  const nPar = paires.filter(([i, j]) => par(i, j)).length;
  let config: string;
  if (nature === "point") config = "point";
  else if (nature === "plan") config = "plan";
  else if (nature === "droite") config = paires.some(([i, j]) => conf(i, j)) ? "droiteDeuxConfondus" : "droiteDistincts";
  else config = nPar === 3 ? "videTroisParalleles" : nPar === 1 ? "videDeuxParalleles" : "videDroitesParalleles";
  return { nature: [nature], configuration: [config] };
}

/** Polynômes en m (coefficients, degré croissant). */
type P = number[];
const padd = (a: P, b: P) => Array.from({ length: Math.max(a.length, b.length) }, (_, i) => (a[i] ?? 0) + (b[i] ?? 0));
const pmul = (a: P, b: P) => {
  const r = Array(a.length + b.length - 1).fill(0);
  a.forEach((x, i) => b.forEach((y, j) => (r[i + j] += x * y)));
  return r;
};
function pdet(A: P[][]): P {
  if (A.length === 1) return A[0][0];
  let s: P = [0];
  for (let j = 0; j < A.length; j++) {
    const S = A.slice(1).map((l) => l.filter((_, k) => k !== j));
    s = padd(s, pmul(j % 2 ? [-A[0][j][0], -(A[0][j][1] ?? 0)] : A[0][j], pdet(S)));
  }
  return s;
}
function s174(e: G174.ExerciceDS, st: number): Rep {
  const A: P[][] = e.A.map((l) => l.map(([a, c]) => [a, c]));
  const p = pdet(A);
  while (p.length > 1 && p[p.length - 1] === 0) p.pop();
  const terme = (c: number, d: number) => `${c < 0 ? "-" : "+"}${Math.abs(c)}${d === 0 ? "" : d === 1 ? "m" : `m^${d}`}`;
  let txt = p.map((c, d) => (c === 0 ? "" : terme(c, d))).reverse().join("");
  if (st % 2) txt = txt.replace(/m\^2/g, "m²").replace(/\+/g, " + ").replace(/-/g, " − ");
  // Racines entières par recherche (|m| ≤ 20).
  const val = (m: number) => p.reduce((s, c, d) => s + c * m ** d, 0);
  const racines: number[] = [];
  for (let m = -20; m <= 20; m++) if (val(m) === 0) racines.push(m);
  const r: Rep = { detA: [txt.replace(/^\s*\+\s*/, "")], valeurs: [racines.length ? racines.join(" ; ") : AUCUNE] };
  racines.forEach((m0, k) => {
    const M0 = e.A.map((l) => l.map(([a, c]) => a + c * m0));
    const b0 = e.b.map(([a, c]) => a + c * m0);
    const { vide, libres } = rref(M0, b0);
    r[`nature${k + 1}`] = [vide ? "vide" : libres.length === 0 ? "unique" : libres.length === 1 ? "droite" : "plan"];
  });
  return r;
}

function s175(e: G175.ExerciceDA, st: number): Rep {
  const pos: Record<G175.VarianteDA, number> = { normalDirecteur: 1, pointNormal: 0, elimination: 1, distanceAbsolue: 0, distanceRacine: 0, sarrusSigne: 2, cofacteurSigne: 0, gaussIndependant: 0, zeroImpossible: 1, cramerNul: 2 };
  const r: Rep = { ligne: [`L${pos[e.variante] + e.av + 1}`], erreur: [e.variante] };
  switch (e.variante) {
    case "pointNormal":
    case "distanceAbsolue":
    case "distanceRacine": {
      const num = Math.abs(e.n[0] * e.P[0] + e.n[1] * e.P[1] + e.n[2] * e.P[2] - e.d);
      const N = Math.round(Math.hypot(...e.n));
      r.correction = [ecrire(F(num, N), st)];
      break;
    }
    case "elimination": {
      const [u, v] = e.M;
      const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      const d = n[0] * e.P[0] + n[1] * e.P[1] + n[2] * e.P[2];
      r.correction = [`${3 * n[0]}x+${3 * n[1]}y+${3 * n[2]}z=${3 * d}`.replace(/\+-/g, "-")];
      break;
    }
    case "sarrusSigne":
    case "cofacteurSigne":
      r.correction = [`${detN(e.M)}`];
      break;
    case "gaussIndependant":
      r.correction = e.P.map((x) => `${x}`);
      break;
    default:
      r.correction = ["C0"];
  }
  return r;
}

const gen = <E>(x: Gen<E>) => x as unknown as Gen<unknown>;
export const GENS: Gen<unknown>[] = [
  gen({ id: "56gen165", def: DEFINITION_LM, adapt: adaptateurEvaluationLectureMatrice, catalogue: G165.CATALOGUE_VARIANTES, libre: G165.genererExerciceLM, variante: G165.construireAvecVarianteId, solveur: s165 }),
  gen({ id: "56gen166", def: DEFINITION_DC, adapt: adaptateurEvaluationDeterminantCalcul, catalogue: G166.CATALOGUE_VARIANTES, libre: G166.genererExerciceDC, variante: G166.construireAvecVarianteId, solveur: s166 }),
  gen({ id: "56gen167", def: DEFINITION_CF, adapt: adaptateurEvaluationCofacteurs, catalogue: G167.CATALOGUE_VARIANTES, libre: G167.genererExerciceCF, variante: G167.construireAvecVarianteId, solveur: s167 }),
  gen({ id: "56gen168", def: DEFINITION_PD, adapt: adaptateurEvaluationProprietesDeterminants, catalogue: G168.CATALOGUE_VARIANTES, libre: G168.genererExercicePD, variante: G168.construireAvecVarianteId, solveur: s168 }),
  gen({ id: "56gen169", def: DEFINITION_PL, adapt: adaptateurEvaluationPlanDeterminant, catalogue: G169.CATALOGUE_VARIANTES, libre: G169.genererExercicePL, variante: G169.construireAvecVarianteId, solveur: s169 }),
  gen({ id: "56gen170", def: DEFINITION_GL, adapt: adaptateurEvaluationGauss as never, catalogue: G170.CATALOGUE_VARIANTES, libre: G170.genererExerciceGL, variante: G170.construireAvecVarianteId, solveur: s170 }),
  gen({ id: "56gen171", def: DEFINITION_CR, adapt: adaptateurEvaluationCramer, catalogue: G171.CATALOGUE_VARIANTES, libre: G171.genererExerciceCR, variante: G171.construireAvecVarianteId, solveur: s171 }),
  gen({ id: "56gen172", def: DEFINITION_SU, adapt: adaptateurEvaluationSolutionUnique, catalogue: G172.CATALOGUE_VARIANTES, libre: G172.genererExerciceSU, variante: G172.construireAvecVarianteId, solveur: s172 }),
  gen({ id: "56gen173", def: DEFINITION_IS, adapt: adaptateurEvaluationInterpretation, catalogue: G173.CATALOGUE_VARIANTES, libre: G173.genererExerciceIS, variante: G173.construireAvecVarianteId, solveur: s173 }),
  gen({ id: "56gen174", def: DEFINITION_DS, adapt: adaptateurEvaluationDiscussion, catalogue: G174.CATALOGUE_VARIANTES, libre: G174.genererExerciceDS, variante: G174.construireAvecVarianteId, solveur: s174 }),
  gen({ id: "56gen175", def: DEFINITION_DA as never, adapt: adaptateurEvaluationDetectiveAnalytique, catalogue: G175.CATALOGUE_VARIANTES, libre: G175.genererExerciceDA, variante: G175.construireAvecVarianteId, solveur: s175 }),
];
