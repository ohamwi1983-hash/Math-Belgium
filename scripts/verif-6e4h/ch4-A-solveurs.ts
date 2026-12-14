/* Solveurs INDÉPENDANTS des générateurs 64gen43–64gen48 (6e (4h), « Géométrie analytique de l'espace », chantier GÉNÉRATEURS A
 * du chapitre 4, 14/12/2026) : chaque réponse est recalculée ici à partir des DONNÉES de l'instance (points, vecteurs,
 * équations), sans importer les étapes ni leurs réponses, et écrite de plusieurs façons (fractions, « − », autre point,
 * multiple du vecteur, équation multipliée par un facteur, paramètre r, k, s, t ou λ). Repris de
 * `scripts/verif-analytique/generateursA-solveurs.ts` (56gen153–158), réduit aux familles gardées et complété des familles
 * ajustées (point d'une droite, droite parallèle, points connus, plan et axe, points d'un plan, plan orthogonal à AB,
 * associer). Les sources 5e (6h) servent à la comparaison « copie = original » de `ch4-A-pur.ts`. */
import type { DefinitionEcrans } from "@src/entrainement/5e-4h/ui5e/ecransTrigo.types";
import type { AdaptateurFeuilleExercices } from "@src/entrainement/export/genererFeuilleExercices";
import { NEXISTE_PAS } from "@src/entrainement/5e-6h/generateurs56/communVectorielle/etapes";
import * as G43 from "@src/entrainement/6e-4h/generateurs64/equationsDroite64";
import { DEFINITION_ED64 } from "@src/entrainement/6e-4h/generateurs64/equationsDroite64/definition";
import { adaptateurEvaluationEquationsDroite64 } from "@src/entrainement/6e-4h/generateurs64/equationsDroite64/exportEvaluation";
import * as G44 from "@src/entrainement/6e-4h/generateurs64/droiteDeuxPlans64";
import { DEFINITION_DP64 } from "@src/entrainement/6e-4h/generateurs64/droiteDeuxPlans64/definition";
import { adaptateurEvaluationDroiteDeuxPlans64 } from "@src/entrainement/6e-4h/generateurs64/droiteDeuxPlans64/exportEvaluation";
import * as G45 from "@src/entrainement/6e-4h/generateurs64/equationsPlan64";
import { DEFINITION_EP64 } from "@src/entrainement/6e-4h/generateurs64/equationsPlan64/definition";
import { adaptateurEvaluationEquationsPlan64 } from "@src/entrainement/6e-4h/generateurs64/equationsPlan64/exportEvaluation";
import * as G46 from "@src/entrainement/6e-4h/generateurs64/planVecteurNormal64";
import { DEFINITION_VN64 } from "@src/entrainement/6e-4h/generateurs64/planVecteurNormal64/definition";
import { adaptateurEvaluationPlanVecteurNormal64 } from "@src/entrainement/6e-4h/generateurs64/planVecteurNormal64/exportEvaluation";
import * as G47 from "@src/entrainement/6e-4h/generateurs64/plansDroitesParticuliers64";
import { DEFINITION_EPA64 } from "@src/entrainement/6e-4h/generateurs64/plansDroitesParticuliers64/definition";
import { adaptateurEvaluationPlansDroitesParticuliers64 } from "@src/entrainement/6e-4h/generateurs64/plansDroitesParticuliers64/exportEvaluation";
import * as G48 from "@src/entrainement/6e-4h/generateurs64/tracesPlan64";
import { DEFINITION_TP64 } from "@src/entrainement/6e-4h/generateurs64/tracesPlan64/definition";
import { adaptateurEvaluationTracesPlan64 } from "@src/entrainement/6e-4h/generateurs64/tracesPlan64/exportEvaluation";
// Originaux 5e (6h) (comparaison « copie = original » des familles inchangées).
import * as O153 from "@src/entrainement/5e-6h/generateurs56/equationsDroite3D";
import * as O154 from "@src/entrainement/5e-6h/generateurs56/droiteDeuxPlans";
import * as O155 from "@src/entrainement/5e-6h/generateurs56/equationsPlan";
import * as O156 from "@src/entrainement/5e-6h/generateurs56/planVecteurNormal";
import * as O157 from "@src/entrainement/5e-6h/generateurs56/ensemblesParticuliers";
import { adaptateurEvaluationEnsemblesParticuliers } from "@src/entrainement/5e-6h/generateurs56/ensemblesParticuliers/exportEvaluation";
import * as O158 from "@src/entrainement/5e-6h/generateurs56/tracesPlan";
import { adaptateurEvaluationTracesPlan } from "@src/entrainement/5e-6h/generateurs56/tracesPlan/exportEvaluation";

/** Réponses justes d'un écran : plusieurs écritures. */
export type Rep = Record<string, string[][]>;
export interface Original {
  variante: (id: string) => unknown;
  /** Familles dont le tirage est INCHANGÉ (même graine → même instance). */
  familles: string[];
  /** Champs de l'instance comparés (ceux qui existent des deux côtés). */
  champs: string[];
  /** Adaptateur papier (comparé seulement quand les textes ne diffèrent que par le nom des plans du repère). */
  adapt?: AdaptateurFeuilleExercices<never>;
}
export interface Gen<E> {
  id: string;
  def: DefinitionEcrans<E, string>;
  adapt: AdaptateurFeuilleExercices<E>;
  catalogue: { id: string }[];
  libre: () => E;
  variante: (id: string) => E;
  solveur: (e: E) => Rep;
  familles: string[];
  famille: (e: E) => string;
  original?: Original;
}

/* ---------------- Géométrie et écritures indépendantes ---------------- */
type V = [number, number, number];
type P3 = { x: number; y: number; z: number };
const vv = (p: P3): V => [p.x, p.y, p.z];
const moins = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const plus = (a: V, b: V): V => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const fois = (a: V, k: number): V => [a[0] * k, a[1] * k, a[2] * k];
const ps = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const vect = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const nul = (a: V) => Math.abs(a[0]) + Math.abs(a[1]) + Math.abs(a[2]) < 1e-9;
const col = (a: V, b: V) => nul(vect(a, b));
const X = ["x", "y", "z"];
const AXES_E: V[] = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];

/** Nombre en texte : entier, ou fraction n/d (d ≤ 60), signe « − » parfois typographique. */
export function fr(x: number, typo = false): string {
  for (let d = 1; d <= 60; d++) {
    const n = Math.round(x * d);
    if (Math.abs(n / d - x) < 1e-9) {
      const s = d === 1 ? `${n}` : `${n}/${d}`;
      return typo ? s.replace("-", "−") : s;
    }
  }
  return `${x}`;
}
const fp = (x: number) => `(${fr(x)})`;
/** « a + b·p » (affine en un paramètre). */
const aff = (c: number, b: number, p = "r") => `${fr(c)}+${fp(b)}*${p}`;
const eqTxt = (n: V, d: number) => `${fp(n[0])}x+${fp(n[1])}y+${fp(n[2])}z=${fr(d)}`;
/** Deux plans contenant la droite (A, u) ; forme du manuel (rapports égaux) quand aucune composante n'est nulle. */
function plansDroite(A: V, u: V): string[][] {
  const ns = AXES_E.map((e) => vect(u, e)).filter((n) => !nul(n));
  const n1 = ns[0];
  const n2 = ns.find((n) => !col(n, n1))!;
  const rep = [[eqTxt(n1, ps(n1, A)), eqTxt(n2, ps(n2, A))]];
  if (u.every((c) => c !== 0)) rep.push([`(x-${fp(A[0])})/${fp(u[0])}=(y-${fp(A[1])})/${fp(u[1])}`, `(y-${fp(A[1])})/${fp(u[1])}=(z-${fp(A[2])})/${fp(u[2])}`]);
  return rep;
}
/** Équations paramétriques : (A, u) en `p`, un autre point et un multiple en t, puis avec λ écrit « lambda ». */
function paramDroite(A: V, u: V, p = "r"): string[][] {
  const B = plus(A, fois(u, 2));
  const w = fois(u, -3);
  return [X.map((_, i) => aff(A[i], u[i], p)), X.map((_, i) => aff(B[i], w[i], "t")), X.map((_, i) => `${fr(A[i], true)} + ${fp(u[i])}lambda`)];
}
const trip = (v: V): string[] => v.map((c) => fr(c));
const tripAlt = (v: V): string[] => v.map((c) => fr(c, true).replace("/", " / "));
function cramer2(a: number, b: number, c: number, a2: number, b2: number, c2: number): [number, number] {
  const D = a * b2 - a2 * b;
  return [(c * b2 - c2 * b) / D, (a * c2 - a2 * c) / D];
}
/** Point entier de l'intersection de deux plans (recherche bornée). */
function pointDeuxPlans(n1: V, d1: number, n2: V, d2: number): V {
  for (let r = 0; r <= 30; r++)
    for (let x = -r; x <= r; x++)
      for (let y = -r; y <= r; y++)
        for (let z = -r; z <= r; z++) {
          if (Math.max(Math.abs(x), Math.abs(y), Math.abs(z)) !== r) continue;
          const p: V = [x, y, z];
          if (Math.abs(ps(n1, p) - d1) < 1e-9 && Math.abs(ps(n2, p) - d2) < 1e-9) return p;
        }
  throw new Error("pas de point entier");
}
/** Équations cartésiennes d'un plan : forme développée, multipliée par −2, forme a(x − x_A) + … = 0. */
const cartPlan = (n: V, A: V): string[][] => [[eqTxt(n, ps(n, A))], [eqTxt(fois(n, -2), -2 * ps(n, A))], [`${fp(n[0])}(x-${fp(A[0])})+${fp(n[1])}(y-${fp(A[1])})+${fp(n[2])}(z-${fp(A[2])})=0`]];

/* ---------------- Solveurs ---------------- */

function s43(e: G43.ExerciceED64): Rep {
  const A = vv(e.dr.A);
  if (e.famille === "pointDeDroite") {
    // Donnée : la droite (A, u) et UNE coordonnée de P.
    const u = vv(e.dr.u);
    const i = e.coordonnee;
    const val = vv(e.P)[i];
    const r = (val - A[i]) / u[i];
    const P = plus(A, fois(u, r));
    return { r: [[fr(r)], [fr(r, true)]], point: [trip(P), tripAlt(P)] };
  }
  // Vecteur directeur : B − A (deux points), lu sur d′ (parallèle), ou donné.
  const u = e.famille === "deuxPoints" ? moins(vv(e.B), A) : vv(e.dr.u);
  const rep: Rep = { param: [...paramDroite(A, u, e.famille === "deuxPoints" ? "k" : "r"), ...paramDroite(A, u, "s").slice(0, 1)], cart: plansDroite(A, u) };
  if (e.famille === "deuxPoints" || e.famille === "droiteParallele") rep.directeur = [trip(u), trip(fois(u, -2)), tripAlt(u)];
  return rep;
}

function s44(e: G44.ExerciceDP64): Rep {
  const n1 = vv(e.p1.n);
  const n2 = vv(e.p2.n);
  if (e.famille === "systeme") {
    const sol = (l: number) => cramer2(n1[0], n1[1], e.p1.d - n1[2] * l, n2[0], n2[1], e.p2.d - n2[2] * l);
    const [x0, y0] = sol(0);
    const [x1, y1] = sol(1);
    const u = vect(n1, n2);
    return { x: [[aff(x0, x1 - x0)], [aff(x0, x1 - x0, "t")], [aff(x0, x1 - x0, "lambda")]], y: [[aff(y0, y1 - y0)], [aff(y0, y1 - y0, "k")]], directeur: [trip(u), trip(fois(u, 2))] };
  }
  if (e.famille === "pointsConnus") {
    const rep: Rep = {};
    ["A", "B", "C"].forEach((nom, i) => {
      // Donnée : la i-ième coordonnée du point ; on résout le système 2 × 2 dans les deux autres.
      const val = vv(e.points[i])[i];
      const [j, k] = [0, 1, 2].filter((x) => x !== i);
      const [a, b] = cramer2(n1[j], n1[k], e.p1.d - n1[i] * val, n2[j], n2[k], e.p2.d - n2[i] * val);
      rep[`point${nom}`] = [[fr(a), fr(b)], [fr(a, true), fr(b, true)]];
    });
    return rep;
  }
  if (e.famille === "planRepere") {
    const P = pointDeuxPlans(n1, e.p1.d, n2, e.p2.d);
    const u = vect(n1, n2);
    return { point: [trip(P)], directeur: [trip(u), trip(fois(u, -1))], param: paramDroite(P, u) };
  }
  const M = vv(e.dr.A);
  return { directeur: [trip(n1), trip(fois(n1, 3))], param: paramDroite(M, n1), cart: plansDroite(M, n1) };
}

function s45(e: G45.ExerciceEP64): Rep {
  const A = vv(e.A);
  if (e.famille === "pointsDuPlan") {
    const n = vv(e.plan.n);
    const rep: Rep = {};
    // A : la cote ; B : l'abscisse ; C : l'ordonnée (consigne de l'exercice), les deux autres coordonnées données.
    ([["A", 2], ["B", 0], ["C", 1]] as [string, number][]).forEach(([nom, k], i) => {
      const P = vv(e.points[i]);
      const reste = e.plan.d - [0, 1, 2].reduce((s, j) => (j === k ? s : s + n[j] * P[j]), 0);
      rep[`point${nom}`] = [[fr(reste / n[k])], [fr(reste / n[k], true)]];
    });
    return rep;
  }
  let u: V;
  let v: V;
  if (e.famille === "troisPoints") {
    u = moins(vv(e.B), A);
    v = moins(vv(e.C), A);
  } else if (e.famille === "paralleleAxe") {
    const w = moins(vv(e.B), A);
    u = e.formeAxe === "contient" ? AXES_E[e.axe] : w;
    v = e.formeAxe === "contient" ? w : AXES_E[e.axe];
  } else {
    u = vv(e.u);
    v = vv(e.v);
  }
  const n = vect(u, v);
  const rep: Rep = { cart: cartPlan(n, A) };
  if (e.famille === "pointVecteurs")
    rep.param = [X.map((_, i) => `${fr(A[i])}+${fp(u[i])}r+${fp(v[i])}s`), X.map((_, i) => `${fr(A[i] + u[i])}+${fp(v[i])}l+${fp(-2 * u[i])}mu`), X.map((_, i) => `${fr(A[i])}+${fp(v[i])}r+${fp(u[i])}s`)];
  if (e.famille === "troisPoints") {
    rep.ab = [trip(u)];
    rep.ac = [trip(v)];
  }
  if (e.famille === "paralleleAxe") rep[e.formeAxe === "contient" ? "op" : "ab"] = [trip(moins(vv(e.B), A))];
  if (e.famille === "parametriquesVersCart") rep.appartient = [[Math.abs(ps(n, vv(e.D)) - ps(n, A)) < 1e-9 ? "oui" : "non"]];
  return rep;
}

function s46(e: G46.ExerciceVN64): Rep {
  let n: V;
  const A: V = vv(e.A);
  const rep: Rep = {};
  if (e.famille === "perpendiculaireDroite") n = vv(e.u);
  else if (e.famille === "parallelePlan") n = vv(e.plan2.n);
  else if (e.famille === "orthogonalAB") n = moins(vv(e.B), A);
  else n = vv(e.n);
  if (e.famille !== "pointNormal") rep.normal = [trip(n), trip(fois(n, -2))];
  rep.cart = [[eqTxt(n, ps(n, A))], [eqTxt(fois(n, 3), 3 * ps(n, A))]];
  if (e.famille === "pointNormal") rep.appartient = [[Math.abs(ps(n, vv(e.D)) - ps(n, A)) < 1e-9 ? "oui" : "non"]];
  return rep;
}

function s47(e: G47.ExerciceEPa64): Rep {
  const s = e.ens;
  const dans = (p: V) => (s.genre === "plan" ? Math.abs(ps(vv(s.n), p) - s.d) < 1e-9 : s.fixes.every(([i, val]) => p[i] === val));
  if (e.famille === "lire") {
    let nat: string;
    const AX = ["Ox", "Oy", "Oz"];
    const PL = ["yOz", "xOz", "xOy"];
    if (s.genre === "droite") {
      const libre = [0, 1, 2].find((i) => !s.fixes.some(([j]) => j === i))!;
      nat = s.fixes.every(([, val]) => val === 0) ? `l'axe ${AX[libre]}` : `une droite parallèle à l'axe ${AX[libre]}`;
    } else {
      const c = vv(s.n);
      const non = [0, 1, 2].filter((i) => c[i] !== 0);
      nat = non.length === 1 ? (s.d === 0 ? `le plan ${PL[non[0]]}` : `un plan parallèle au plan ${PL[non[0]]}`) : `un plan parallèle à l'axe ${AX[[0, 1, 2].find((i) => c[i] === 0)!]}`;
    }
    const i = e.natures.indexOf(nat);
    const j = e.points.findIndex((p) => dans(vv(p)));
    return { nature: [[`n${i}`]], point: [[`p${j}`]] };
  }
  if (e.famille === "ecrire") {
    const P = vv(e.P);
    const Q = vv(e.Q);
    const i = e.axePlan;
    const fixes = [0, 1, 2].filter((x) => x !== e.axeDroite);
    return { plan: [[`${X[i]}=${fr(P[i])}`], [`${fr(-2)}${X[i]}=${fr(-2 * P[i])}`]], droite: [fixes.map((k) => `${X[k]}=${fr(Q[k])}`), fixes.map((k) => `${X[k]}-${fp(Q[k])}=0`).reverse()] };
  }
  const k = e.options.findIndex((o) => JSON.stringify(o) === JSON.stringify(s));
  return { equation: [[`o${k}`]] };
}

function s48(e: G48.ExerciceTP64): Rep {
  const n = vv(e.plan.n);
  if (e.famille === "associer") {
    // La bonne équation : vérifiée par chaque point d'intersection, coefficient nul pour un axe non coupé.
    const k = e.options.findIndex((o) => {
      const c = vv(o.n);
      return o.d !== 0 && [0, 1, 2].every((i) => (e.inter[i] === null ? c[i] === 0 : Math.abs(c[i] * e.inter[i]! - o.d) < 1e-9));
    });
    return { equation: [[`o${k}`]] };
  }
  if (e.famille === "depuisTraces") {
    const [p, q, r] = e.inter as number[];
    const D = vv(e.D);
    const dans = Math.abs(D[0] / p + D[1] / q + D[2] / r - 1) < 1e-9;
    return { cart: [[`x/${fp(p)}+y/${fp(q)}+z/${fp(r)}=1`], [eqTxt(n, e.plan.d)]], appartient: [[dans ? "oui" : "non"]] };
  }
  const rep: Rep = {};
  for (let i = 0; i < 3; i++) rep[`axe${i}`] = n[i] === 0 ? [[NEXISTE_PAS]] : [[fr(e.plan.d / n[i])], [`${X[i]} = ${fr(e.plan.d / n[i], true)}`]];
  const k = e.k;
  const nk = n.map((c, i) => (i === k ? 0 : c)) as V;
  rep.trace = [[`${X[k]}=0`, eqTxt(nk, e.plan.d)], [eqTxt(n, e.plan.d), eqTxt(AXES_E[k], 0)]];
  return rep;
}

const G = <E>(g: Gen<E>) => g as unknown as Gen<unknown>;
const fam = (e: unknown) => (e as { famille: string }).famille;
export const GENS: Gen<unknown>[] = [
  G({ id: "64gen43", def: DEFINITION_ED64, adapt: adaptateurEvaluationEquationsDroite64, catalogue: G43.CATALOGUE_VARIANTES, libre: G43.genererExerciceED64, variante: G43.construireAvecVarianteId, solveur: s43, familles: ["pointVecteur", "deuxPoints", "composanteNulle", "droiteParallele", "pointDeDroite"], famille: fam, original: { variante: O153.construireAvecVarianteId, familles: ["pointVecteur", "deuxPoints", "composanteNulle"], champs: ["famille", "dr", "B"] } }),
  G({ id: "64gen44", def: DEFINITION_DP64, adapt: adaptateurEvaluationDroiteDeuxPlans64, catalogue: G44.CATALOGUE_VARIANTES, libre: G44.genererExerciceDP64, variante: G44.construireAvecVarianteId, solveur: s44, familles: ["systeme", "planRepere", "orthogonale", "pointsConnus"], famille: fam, original: { variante: O154.construireAvecVarianteId, familles: ["systeme", "planRepere", "orthogonale"], champs: ["famille", "dr", "p1", "p2", "axeNul"] } }),
  G({ id: "64gen45", def: DEFINITION_EP64, adapt: adaptateurEvaluationEquationsPlan64, catalogue: G45.CATALOGUE_VARIANTES, libre: G45.genererExerciceEP64, variante: G45.construireAvecVarianteId, solveur: s45, familles: ["pointVecteurs", "troisPoints", "parametriquesVersCart", "paralleleAxe", "pointsDuPlan"], famille: fam, original: { variante: O155.construireAvecVarianteId, familles: ["pointVecteurs", "troisPoints", "parametriquesVersCart"], champs: ["famille", "A", "B", "C", "u", "v", "plan", "D", "dansPlan"] } }),
  G({ id: "64gen46", def: DEFINITION_VN64, adapt: adaptateurEvaluationPlanVecteurNormal64, catalogue: G46.CATALOGUE_VARIANTES, libre: G46.genererExerciceVN64, variante: G46.construireAvecVarianteId, solveur: s46, familles: ["pointNormal", "perpendiculaireDroite", "parallelePlan", "orthogonalAB"], famille: fam, original: { variante: O156.construireAvecVarianteId, familles: ["pointNormal", "perpendiculaireDroite", "parallelePlan"], champs: ["famille", "A", "n", "plan", "B", "u", "plan2", "D", "dansPlan"] } }),
  G({ id: "64gen47", def: DEFINITION_EPA64, adapt: adaptateurEvaluationPlansDroitesParticuliers64, catalogue: G47.CATALOGUE_VARIANTES, libre: G47.genererExerciceEPa64, variante: G47.construireAvecVarianteId, solveur: s47, familles: ["lire", "ecrire", "figure"], famille: fam, original: { variante: O157.construireAvecVarianteId, familles: ["lire", "ecrire", "figure"], champs: ["famille", "ens", "points", "bonPoint", "axePlan", "P", "axeDroite", "Q", "formulation", "formulationDroite", "options", "bonne"], adapt: adaptateurEvaluationEnsemblesParticuliers as never } }),
  G({ id: "64gen48", def: DEFINITION_TP64, adapt: adaptateurEvaluationTracesPlan64, catalogue: G48.CATALOGUE_VARIANTES, libre: G48.genererExerciceTP64, variante: G48.construireAvecVarianteId, solveur: s48, familles: ["axes", "depuisTraces", "associer"], famille: fam, original: { variante: O158.construireAvecVarianteId, familles: ["axes", "depuisTraces"], champs: ["famille", "plan", "inter", "k", "A", "u", "D", "dansPlan"], adapt: adaptateurEvaluationTracesPlan as never } }),
];
