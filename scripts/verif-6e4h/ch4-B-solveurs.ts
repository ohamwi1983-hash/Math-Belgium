/* Solveurs INDÉPENDANTS du chantier GÉNÉRATEURS B, 6e (4h) « Géométrie analytique de l'espace » (64gen49–55) : réponses
 * justes recalculées sans importer les étapes des copies (géométrie et résolution exacte des systèmes écrites ici, en
 * fractions), écrites de plusieurs façons selon le style (fraction, virgule, « − », paramètres r ⁄ s ⁄ R, opération de Gauss
 * NON réduite — toute opération valable doit être acceptée). Seule exception : pour la méthode de Gauss, la matrice
 * « avant » de chaque écran (choix de présentation : l'écran repart de la ligne de référence) est lue dans
 * `gaussReference` ; l'opération, la nouvelle ligne, l'ensemble des solutions et l'interprétation sont recalculés ici.
 * Utilisés par `ch4-B-collecteur.ts` (tests purs) et `ch4-B-reponses.ts` (plans de réponses pour Playwright). */
import type { DefinitionEcrans } from "@src/entrainement/5e-4h/ui5e/ecransTrigo.types";
import { encoderCases, FORME_VIDE } from "@src/entrainement/5e-4h/ui5e/ecransTrigo.types";
import type { AdaptateurFeuilleExercices } from "@src/entrainement/export/genererFeuilleExercices";
import { AUCUNE } from "@src/entrainement/5e-6h/generateurs56/communVectorielle/etapes";
import { gaussReference } from "@src/entrainement/5e-6h/generateurs56/communSystemes";
import * as G49 from "@src/entrainement/6e-4h/generateurs64/deuxPlans64";
import { DEFINITION_DPL_64 as D49 } from "@src/entrainement/6e-4h/generateurs64/deuxPlans64/definition";
import { adaptateurEvaluationDeuxPlans64 as A49 } from "@src/entrainement/6e-4h/generateurs64/deuxPlans64/exportEvaluation";
import * as G50 from "@src/entrainement/6e-4h/generateurs64/droitePlan64";
import { DEFINITION_DPI_64 as D50 } from "@src/entrainement/6e-4h/generateurs64/droitePlan64/definition";
import { adaptateurEvaluationDroitePlan64 as A50 } from "@src/entrainement/6e-4h/generateurs64/droitePlan64/exportEvaluation";
import * as G51 from "@src/entrainement/6e-4h/generateurs64/deuxDroites64";
import { DEFINITION_DD_64 as D51 } from "@src/entrainement/6e-4h/generateurs64/deuxDroites64/definition";
import { adaptateurEvaluationDeuxDroites64 as A51 } from "@src/entrainement/6e-4h/generateurs64/deuxDroites64/exportEvaluation";
import * as G52 from "@src/entrainement/6e-4h/generateurs64/gauss64";
import { DEFINITION_GL_64 as D52 } from "@src/entrainement/6e-4h/generateurs64/gauss64/definition";
import { adaptateurEvaluationGauss64 as A52 } from "@src/entrainement/6e-4h/generateurs64/gauss64/exportEvaluation";
import * as G53 from "@src/entrainement/6e-4h/generateurs64/interpretation64";
import { DEFINITION_IS_64 as D53 } from "@src/entrainement/6e-4h/generateurs64/interpretation64/definition";
import { adaptateurEvaluationInterpretation64 as A53 } from "@src/entrainement/6e-4h/generateurs64/interpretation64/exportEvaluation";
import * as G55 from "@src/entrainement/6e-4h/generateurs64/detectiveAnalytique64";
import { DEFINITION_DA_64 as D55 } from "@src/entrainement/6e-4h/generateurs64/detectiveAnalytique64/definition";
import { adaptateurEvaluationDetectiveAnalytique64 as A55 } from "@src/entrainement/6e-4h/generateurs64/detectiveAnalytique64/exportEvaluation";
import * as O159 from "@src/entrainement/5e-6h/generateurs56/deuxPlans";
import * as O160 from "@src/entrainement/5e-6h/generateurs56/droitePlan";
import * as O161 from "@src/entrainement/5e-6h/generateurs56/deuxDroites3D";
import * as O170 from "@src/entrainement/5e-6h/generateurs56/gaussLignes";
import * as O173 from "@src/entrainement/5e-6h/generateurs56/interpretationSystemes";

export const signalements: string[] = [];

/* ---------------- Nombres exacts ---------------- */
const pgcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : pgcd(b, a % b));
export interface Fr {
  n: number;
  d: number;
}
export const fr = (n: number, d = 1): Fr => {
  if (d < 0) [n, d] = [-n, -d];
  const g = pgcd(n, d) || 1;
  return { n: n / g, d: d / g };
};
const add = (a: Fr, b: Fr) => fr(a.n * b.d + b.n * a.d, a.d * b.d);
const sub = (a: Fr, b: Fr) => fr(a.n * b.d - b.n * a.d, a.d * b.d);
const mul = (a: Fr, b: Fr) => fr(a.n * b.n, a.d * b.d);
const div = (a: Fr, b: Fr) => fr(a.n * b.d, a.d * b.n);
const nul = (a: Fr) => a.n === 0;

/** Écriture d'un rationnel de plusieurs façons (fraction, virgule, « − »). */
export function ecrire(x: Fr | number, style: number): string {
  const f = typeof x === "number" ? fr(Math.round(x * 1e6), 1e6) : x;
  const m = style % 2 === 0 ? "-" : "−";
  if (f.d === 1) return f.n < 0 ? `${m}${-f.n}` : `${f.n}`;
  if ((f.d === 2 || f.d === 4 || f.d === 5) && style % 3 === 0) return `${f.n / f.d}`.replace(".", ",").replace("-", m);
  return `${f.n < 0 ? m : ""}${Math.abs(f.n)}/${f.d}`;
}

/* ---------------- Géométrie ---------------- */
export type V = [number, number, number];
type P3 = { x: number; y: number; z: number };
const vv = (p: P3): V => [p.x, p.y, p.z];
export const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const croix = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const colin = (a: V, b: V) => croix(a, b).every((c) => c === 0);
const plusV = (a: V, b: V): V => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const foisV = (a: V, k: number): V => [a[0] * k, a[1] * k, a[2] * k];
const moinsV = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];

export type Rep = Record<string, string[]>;

/* ---------------- Résolution exacte d'un système (Gauss-Jordan en fractions) ---------------- */
export interface SolSys {
  rang: number;
  rangAug: number;
  /** Paramétrisation : constante + coefficients de chaque inconnue libre (dans l'ordre r, s). */
  libres: number[];
  valeurs: { c: Fr; k: Fr[] }[];
}
export function resoudre(M: number[][]): SolSys {
  const n = M[0].length - 1;
  const A = M.map((l) => l.map((x) => fr(x)));
  const pivots: number[] = [];
  let ligne = 0;
  for (let col = 0; col < n && ligne < A.length; col++) {
    const p = A.findIndex((l, i) => i >= ligne && !nul(l[col]));
    if (p < 0) continue;
    [A[ligne], A[p]] = [A[p], A[ligne]];
    const piv = A[ligne][col];
    A[ligne] = A[ligne].map((x) => div(x, piv));
    for (let i = 0; i < A.length; i++) if (i !== ligne && !nul(A[i][col])) {
      const f = A[i][col];
      A[i] = A[i].map((x, j) => sub(x, mul(f, A[ligne][j])));
    }
    pivots.push(col);
    ligne++;
  }
  const rang = pivots.length;
  const rangAug = rang + (A.slice(rang).some((l) => !nul(l[n])) ? 1 : 0);
  const libres = Array.from({ length: n }, (_, j) => j).filter((j) => !pivots.includes(j));
  const valeurs: { c: Fr; k: Fr[] }[] = Array.from({ length: n }, () => ({ c: fr(0), k: libres.map(() => fr(0)) }));
  libres.forEach((j, t) => (valeurs[j].k[t] = fr(1)));
  pivots.forEach((col, i) => {
    valeurs[col] = { c: A[i][n], k: libres.map((j) => fr(-A[i][j].n, A[i][j].d)) };
  });
  return { rang, rangAug, libres, valeurs };
}
const PARAM_ECRITS = [["r", "s"], ["R", "S"], ["r", "s"]];
function affineEcrit(v: { c: Fr; k: Fr[] }, style: number): string {
  const [p1, p2] = PARAM_ECRITS[style % 3];
  let s = ecrire(v.c, style);
  v.k.forEach((k, t) => {
    if (nul(k)) return;
    const nom = t === 0 ? p1 : p2;
    const abs = fr(Math.abs(k.n), k.d);
    const coef = abs.n === 1 && abs.d === 1 ? "" : abs.d === 1 ? `${abs.n}` : `(${abs.n}/${abs.d})`;
    s += `${k.n < 0 ? " − " : " + "}${coef}${style % 4 === 1 && coef ? "*" : ""}${nom}`;
  });
  return s;
}
/** Chaîne transmise pour l'ensemble des solutions (forme puis champs). */
export function ensembleEcrit(M: number[][], style: number): string {
  const s = resoudre(M);
  if (s.rangAug > s.rang) return FORME_VIDE;
  const forme = s.libres.length === 0 ? "unique" : s.libres.length === 1 ? "lambda" : "lambdaMu";
  return encoderCases([forme, ...s.valeurs.map((v) => affineEcrit(v, style))]);
}
export function natureSys(M: number[][]): "point" | "droite" | "plan" | "vide" {
  const s = resoudre(M);
  if (s.rangAug > s.rang) return "vide";
  return (["point", "droite", "plan"] as const)[s.libres.length];
}
const proportionnelles = (a: number[], b: number[]) => {
  const k = a.findIndex((x) => x !== 0);
  return k >= 0 && b[k] !== 0 && a.every((x, i) => x * b[k] === b[i] * a[k]);
};
/** Configuration de trois plans, recalculée par les rangs et les normales. */
export function configTroisPlans(M: number[][]): string {
  const s = resoudre(M);
  if (s.rang === 3) return "point";
  const paires = [[0, 1], [0, 2], [1, 2]];
  const par = paires.map(([i, j]) => proportionnelles(M[i].slice(0, 3), M[j].slice(0, 3)));
  const conf = paires.map(([i, j]) => proportionnelles(M[i], M[j]));
  const nPar = par.filter(Boolean).length;
  if (nPar === 3) return conf.every(Boolean) ? "plan" : "videTroisParalleles";
  if (nPar === 1) return conf[par.indexOf(true)] ? "droiteDeuxConfondus" : "videDeuxParalleles";
  if (nPar !== 0) signalements.push(`configuration : ${nPar} paires parallèles`);
  return s.rangAug > s.rang ? "videDroitesParalleles" : "droiteDistincts";
}

/* ---------------- Solveurs ---------------- */
const S49 = (e: G49.ExerciceDPl, s: number): Rep => {
  const n1 = vv(e.p1.n);
  const n2 = vv(e.p2.n);
  if (e.famille === "position") {
    const pos = !colin(n1, n2) ? "secants" : proportionnelles([...n1, e.p1.d], [...n2, e.p2.d]) ? "confondus" : "paralleles";
    return { position: [pos], perp: [dot(n1, n2) === 0 ? "oui" : "non"] };
  }
  if (e.famille === "parametrePerp") {
    // n₁ = (…, m en i, …), n₂ = (…, km·m en j, …) : somme des produits = A·m + B.
    const c1 = n1.map((x, k) => (k === e.i ? [0, 1] : [x, 0]));
    const c2 = n2.map((x, k) => (k === e.j ? [0, e.km] : [x, 0]));
    let A = 0;
    let B = 0;
    for (let k = 0; k < 3; k++) {
      B += c1[k][0] * c2[k][0];
      A += c1[k][0] * c2[k][1] + c1[k][1] * c2[k][0];
      if (c1[k][1] * c2[k][1] !== 0) signalements.push("64gen49 : terme en m²");
    }
    const m = fr(-B * 2, A * 2);
    const expr = s % 2 ? `${A}m ${B < 0 ? "−" : "+"} ${Math.abs(B)}` : `${B} + ${A}*m`;
    return { produit: [expr], m: [ecrire(m, s)] };
  }
  // parametrePara : n₁ = k·n₂ sur jk, m en i, contrôle sur le troisième coefficient.
  const k = fr(n1[e.jk], n2[e.jk]);
  const l3 = 3 - e.i - e.jk;
  const kn = mul(k, fr(n2[l3]));
  const ok = kn.d === 1 && kn.n === n1[l3];
  const m = mul(k, fr(n2[e.i]));
  return { k: [ecrire(k, s)], m: [ok ? ecrire(m, s) : AUCUNE] };
};

const S50 = (e: G50.ExerciceDPI, s: number): Rep => {
  const n = vv(e.plan.n);
  const A = vv(e.dr.A);
  const u = vv(e.dr.u);
  if (e.famille === "position") {
    const ps = dot(u, n);
    const pos = ps !== 0 ? "secante" : dot(n, A) === e.plan.d ? "incluse" : "parallele";
    return { produit: [ecrire(ps, s)], position: [pos] };
  }
  // Point de percée : n·(A + t u) = d.
  let dir = u;
  let depart = A;
  const rep: Rep = {};
  if (e.famille === "deuxPoints") {
    const B = vv(e.B);
    dir = moinsV(B, A);
    depart = A;
    rep.ab = dir.map((c) => ecrire(c, s));
  }
  const t = fr(e.plan.d - dot(n, depart), dot(n, dir));
  const I = depart.map((c, i) => add(fr(c), mul(t, fr(dir[i]))));
  rep.lambda = [ecrire(t, s)];
  rep.point = I.map((c) => ecrire(c, s + 1));
  return rep;
};

const S51 = (e: G51.ExerciceDD, s: number): Rep => {
  const u1 = vv(e.d1.u);
  const u2 = vv(e.d2.u);
  const A1 = vv(e.d1.A);
  const A2 = vv(e.d2.A);
  if (e.famille === "orthogonales") {
    // u₂ = (…, m en i, …) : somme = u1[i]·m + Σ_autres.
    const S = [0, 1, 2].reduce((acc, k) => (k === e.i ? acc : acc + u1[k] * u2[k]), 0);
    const A = u1[e.i];
    return { produit: [s % 2 ? `${A}m ${S < 0 ? "−" : "+"} ${Math.abs(S)}` : `${S} + ${A}m`], m: [ecrire(fr(-S, A), s)] };
  }
  // Système A1 + r u1 = A2 + s u2 : r u1 − s u2 = A2 − A1.
  const M = [0, 1, 2].map((k) => [u1[k], -u2[k], A2[k] - A1[k]]);
  const sol = resoudre(M);
  if (e.famille === "intersection") {
    const r = sol.valeurs[0].c;
    const sv = sol.valeurs[1].c;
    const I = A1.map((c, k) => add(fr(c), mul(r, fr(u1[k]))));
    return { parametres: [ecrire(r, s), ecrire(sv, s + 1)], point: I.map((c) => ecrire(c, s)) };
  }
  const col = colin(u1, u2);
  let pos: string;
  if (col) pos = colin(moinsV(A2, A1), u1) ? "confondues" : "paralleles";
  else pos = sol.rangAug > sol.rang ? "gauches" : "secantes";
  return { colineaires: [col ? "oui" : "non"], position: [pos] };
};

/** Opération NON réduite α·L_c + β·L_p (α = coefficient du partenaire, β = − celui de la cible), écrite de plusieurs façons. */
function operationEcrite(c: number, p: number, alpha: number, beta: number, style: number): string {
  const m = style % 2 ? "−" : "-";
  const terme = (k: number, l: number, premier: boolean) => `${k < 0 ? (premier ? m : ` ${m} `) : premier ? "" : " + "}${Math.abs(k) === 1 ? "" : Math.abs(k)}${style % 3 === 2 ? "l" : "L"}${l + 1}`;
  const corps = style % 4 === 3 ? `${terme(beta, p, true)}${terme(alpha, c, false)}` : `${terme(alpha, c, true)}${terme(beta, p, false)}`;
  return style % 5 === 4 ? `L${c + 1} → ${corps}` : corps;
}
const S52 = (e: G52.ExerciceGL, s: number): Rep => {
  const rep: Rep = {};
  gaussReference(e.M).forEach((et, k) => {
    const { cible, partenaire, colonne } = et.op;
    const av = et.avant;
    const ac = av[cible][colonne];
    const ap = av[partenaire][colonne];
    const alpha = ap;
    const beta = -ac;
    if (alpha === 0) signalements.push("64gen52 : pivot nul");
    const ligne = av[cible].map((x, j) => alpha * x + beta * av[partenaire][j]);
    if (ligne[colonne] !== 0) signalements.push("64gen52 : opération qui n'annule pas");
    rep[`op${k + 1}`] = [operationEcrite(cible, partenaire, alpha, beta, s + k), encoderCases(ligne.map((x) => ecrire(x, s)))];
  });
  rep.solution = [ensembleEcrit(e.M, s)];
  rep.interpretation = [natureSys(e.M)];
  return rep;
};

const S53 = (e: G53.ExerciceIS): Rep => ({ nature: [natureSys(e.M)], configuration: [configTroisPlans(e.M)] });

/** Ligne fausse de chaque erreur (modèle de la copie, sans la ligne de données éventuelle). */
const FAUSSE: Record<G55.VarianteDA, number> = { normalDirecteur: 1, elimination: 1, gaussIndependant: 0, zeroImpossible: 1 };
const S55 = (e: G55.ExerciceDA, s: number): Rep => {
  const rep: Rep = { ligne: [`L${FAUSSE[e.variante] + e.av + 1}`], erreur: [e.variante] };
  if (e.variante === "elimination") {
    const n = croix(e.M[0] as V, e.M[1] as V);
    const d = dot(n, e.P as V);
    const k = s % 3 === 0 ? -2 : 1;
    const t = (c: number, v: string, premier: boolean) => `${c < 0 ? (premier ? "−" : " − ") : premier ? "" : " + "}${Math.abs(c)}${v}`;
    rep.correction = [`${t(n[0] * k, "x", true)}${t(n[1] * k, "y", false)}${t(n[2] * k, "z", false)} = ${d * k}`];
  } else if (e.variante === "gaussIndependant") {
    const sol = resoudre(e.M);
    rep.correction = sol.valeurs.map((v) => ecrire(v.c, s));
  } else rep.correction = ["C0"];
  return rep;
};

/* ---------------- Table des générateurs ---------------- */
export interface Gen<E = unknown> {
  id: string;
  def: DefinitionEcrans<E, string>;
  adapt: AdaptateurFeuilleExercices<E>;
  catalogue: { id: string; label: string }[];
  libre: () => E;
  variante: (id: string) => E;
  famille: (e: E) => string;
  familles: string[];
  solveur: (e: E, s: number) => Rep;
  original?: { ids: string[]; variante: (id: string) => unknown };
}
const gen = <E>(g: Gen<E>) => g as unknown as Gen;
export const GENS: Gen[] = [
  gen<G49.ExerciceDPl>({ id: "64gen49", def: D49, adapt: A49, catalogue: G49.CATALOGUE_VARIANTES, libre: G49.genererExerciceDPl, variante: G49.construireAvecVarianteId, famille: (e) => e.famille, familles: ["position", "parametrePerp", "parametrePara"], solveur: S49, original: { ids: ["position", "parametrePerp", "parametrePara"], variante: O159.construireAvecVarianteId } }),
  gen<G50.ExerciceDPI>({ id: "64gen50", def: D50, adapt: A50, catalogue: G50.CATALOGUE_VARIANTES, libre: G50.genererExerciceDPI, variante: G50.construireAvecVarianteId, famille: (e) => e.famille, familles: ["percee", "deuxPoints", "position"], solveur: S50, original: { ids: ["percee", "deuxPoints", "position"], variante: O160.construireAvecVarianteId } }),
  gen<G51.ExerciceDD>({ id: "64gen51", def: D51, adapt: A51, catalogue: G51.CATALOGUE_VARIANTES, libre: G51.genererExerciceDD, variante: G51.construireAvecVarianteId, famille: (e) => e.famille, familles: ["position", "intersection", "orthogonales"], solveur: S51, original: { ids: ["position", "intersection", "orthogonales"], variante: O161.construireAvecVarianteId } }),
  gen<G52.ExerciceGL>({ id: "64gen52", def: D52, adapt: A52, catalogue: G52.CATALOGUE_VARIANTES, libre: G52.genererExerciceGL, variante: G52.construireAvecVarianteId, famille: (e) => e.famille, familles: ["unique", "simple", "double", "impossible"], solveur: S52, original: { ids: ["unique", "simple", "double", "impossible"], variante: O170.construireAvecVarianteId } }),
  gen<G53.ExerciceIS>({ id: "64gen53", def: D53, adapt: A53, catalogue: G53.CATALOGUE_VARIANTES, libre: G53.genererExerciceIS, variante: G53.construireAvecVarianteId, famille: (e) => e.famille, familles: ["troisPlans"], solveur: S53, original: { ids: ["troisPlans"], variante: O173.construireAvecVarianteId } }),
  gen<G55.ExerciceDA>({ id: "64gen55", def: D55 as unknown as DefinitionEcrans<G55.ExerciceDA, string>, adapt: A55, catalogue: G55.CATALOGUE_VARIANTES, libre: G55.genererExerciceDA, variante: G55.construireAvecVarianteId, famille: (e) => e.variante, familles: ["normalDirecteur", "elimination", "gaussIndependant", "zeroImpossible"], solveur: S55 }),
];
export { plusV, foisV };
