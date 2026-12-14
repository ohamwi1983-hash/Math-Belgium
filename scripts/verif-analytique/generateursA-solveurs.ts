/* Solveurs INDÉPENDANTS des générateurs 56gen153–56gen164 (GÉNÉRATEURS A, « Géométrie analytique de l'espace ») : les
 * réponses de chaque écran sont recalculées à partir des DONNÉES de l'instance (points, vecteurs, équations), sans
 * importer les étapes ni leurs réponses, et écrites de plusieurs façons (fractions, « − », autre point, multiple du
 * vecteur, équation multipliée par un facteur, paramètre « t » ou « lambda »). Chaque écran reçoit une LISTE de réponses
 * justes (la première = la plus simple). Lancé par `generateursA-collecteur.ts` (esbuild --alias:@src=./src). */
import type { DefinitionEcrans } from "@src/entrainement/5e-4h/ui5e/ecransTrigo.types";
import type { AdaptateurFeuilleExercices } from "@src/entrainement/export/genererFeuilleExercices";
import { AUCUNE, NEXISTE_PAS } from "@src/entrainement/5e-6h/generateurs56/communVectorielle/etapes";
import * as G153 from "@src/entrainement/5e-6h/generateurs56/equationsDroite3D";
import { DEFINITION_ED } from "@src/entrainement/5e-6h/generateurs56/equationsDroite3D/definition";
import { adaptateurEvaluationEquationsDroite3D } from "@src/entrainement/5e-6h/generateurs56/equationsDroite3D/exportEvaluation";
import * as G154 from "@src/entrainement/5e-6h/generateurs56/droiteDeuxPlans";
import { DEFINITION_DP } from "@src/entrainement/5e-6h/generateurs56/droiteDeuxPlans/definition";
import { adaptateurEvaluationDroiteDeuxPlans } from "@src/entrainement/5e-6h/generateurs56/droiteDeuxPlans/exportEvaluation";
import * as G155 from "@src/entrainement/5e-6h/generateurs56/equationsPlan";
import { DEFINITION_EP } from "@src/entrainement/5e-6h/generateurs56/equationsPlan/definition";
import { adaptateurEvaluationEquationsPlan } from "@src/entrainement/5e-6h/generateurs56/equationsPlan/exportEvaluation";
import * as G156 from "@src/entrainement/5e-6h/generateurs56/planVecteurNormal";
import { DEFINITION_VN } from "@src/entrainement/5e-6h/generateurs56/planVecteurNormal/definition";
import { adaptateurEvaluationPlanVecteurNormal } from "@src/entrainement/5e-6h/generateurs56/planVecteurNormal/exportEvaluation";
import * as G157 from "@src/entrainement/5e-6h/generateurs56/ensemblesParticuliers";
import { DEFINITION_EPA } from "@src/entrainement/5e-6h/generateurs56/ensemblesParticuliers/definition";
import { adaptateurEvaluationEnsemblesParticuliers } from "@src/entrainement/5e-6h/generateurs56/ensemblesParticuliers/exportEvaluation";
import * as G158 from "@src/entrainement/5e-6h/generateurs56/tracesPlan";
import { DEFINITION_TP } from "@src/entrainement/5e-6h/generateurs56/tracesPlan/definition";
import { adaptateurEvaluationTracesPlan } from "@src/entrainement/5e-6h/generateurs56/tracesPlan/exportEvaluation";
import * as G159 from "@src/entrainement/5e-6h/generateurs56/deuxPlans";
import { DEFINITION_DPL } from "@src/entrainement/5e-6h/generateurs56/deuxPlans/definition";
import { adaptateurEvaluationDeuxPlans } from "@src/entrainement/5e-6h/generateurs56/deuxPlans/exportEvaluation";
import * as G160 from "@src/entrainement/5e-6h/generateurs56/droitePlan";
import { DEFINITION_DPI } from "@src/entrainement/5e-6h/generateurs56/droitePlan/definition";
import { adaptateurEvaluationDroitePlan } from "@src/entrainement/5e-6h/generateurs56/droitePlan/exportEvaluation";
import * as G161 from "@src/entrainement/5e-6h/generateurs56/deuxDroites3D";
import { DEFINITION_DD } from "@src/entrainement/5e-6h/generateurs56/deuxDroites3D/definition";
import { adaptateurEvaluationDeuxDroites3D } from "@src/entrainement/5e-6h/generateurs56/deuxDroites3D/exportEvaluation";
import * as G162 from "@src/entrainement/5e-6h/generateurs56/distancePointPlan";
import { DEFINITION_DPP } from "@src/entrainement/5e-6h/generateurs56/distancePointPlan/definition";
import { adaptateurEvaluationDistancePointPlan } from "@src/entrainement/5e-6h/generateurs56/distancePointPlan/exportEvaluation";
import * as G163 from "@src/entrainement/5e-6h/generateurs56/distancePointDroite";
import { DEFINITION_DPD } from "@src/entrainement/5e-6h/generateurs56/distancePointDroite/definition";
import { adaptateurEvaluationDistancePointDroite } from "@src/entrainement/5e-6h/generateurs56/distancePointDroite/exportEvaluation";
import * as G164 from "@src/entrainement/5e-6h/generateurs56/perpendiculaireCommune";
import { DEFINITION_PC } from "@src/entrainement/5e-6h/generateurs56/perpendiculaireCommune/definition";
import { adaptateurEvaluationPerpendiculaireCommune } from "@src/entrainement/5e-6h/generateurs56/perpendiculaireCommune/exportEvaluation";

/** Réponses justes d'un écran : plusieurs écritures. */
export type Rep = Record<string, string[][]>;
export interface Gen<E> {
  id: string;
  def: DefinitionEcrans<E, string>;
  adapt: AdaptateurFeuilleExercices<E>;
  catalogue: { id: string }[];
  libre: () => E;
  variante: (id: string) => E;
  solveur: (e: E) => Rep;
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
/** « a + b·l » (affine en un paramètre). */
const aff = (c: number, b: number, p = "l") => `${fr(c)}+${fp(b)}*${p}`;
/** Équation « a x + b y + c z = d » (coefficients entiers ou fractions). */
const eqTxt = (n: V, d: number) => `${fp(n[0])}x+${fp(n[1])}y+${fp(n[2])}z=${fr(d)}`;
/** Deux plans contenant la droite (A, u) : par le produit vectoriel avec deux axes non parallèles à u. */
function plansDroite(A: V, u: V): [string, string][] {
  const axes: V[] = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  const ns = axes.map((e) => vect(u, e)).filter((n) => !nul(n));
  const n1 = ns[0];
  const n2 = ns.find((n) => !col(n, n1))!;
  const rep: [string, string][] = [[eqTxt(n1, ps(n1, A)), eqTxt(n2, ps(n2, A))]];
  // Forme du manuel (rapports égaux) quand aucune composante n'est nulle.
  if (u.every((c) => c !== 0)) rep.push([`(x-${fp(A[0])})/${fp(u[0])}=(y-${fp(A[1])})/${fp(u[1])}`, `(y-${fp(A[1])})/${fp(u[1])}=(z-${fp(A[2])})/${fp(u[2])}`]);
  return rep;
}
/** Équations paramétriques : (A, u), puis un autre point et un multiple, paramètre t. */
function paramDroite(A: V, u: V): string[][] {
  const B = plus(A, fois(u, 2));
  const w = fois(u, -3);
  return [X.map((_, i) => aff(A[i], u[i])), X.map((_, i) => aff(B[i], w[i], "t")), X.map((_, i) => `${fr(A[i], true)} + ${fp(u[i])}lambda`)];
}
const trip = (v: V): string[] => v.map((c) => fr(c));
const tripAlt = (v: V): string[] => v.map((c) => fr(c, true).replace("/", " / "));
/** Valeur exacte d'une racine : « sqrt(N) » et « a√b ». */
function racine(N: number): string[] {
  let a = 1;
  let b = N;
  for (let k = 2; k * k <= b; k++) while (b % (k * k) === 0) {
    b /= k * k;
    a *= k;
  }
  const simple = b === 1 ? `${a}` : a === 1 ? `√${b}` : `${a}√${b}`;
  return [`sqrt(${N})`, simple];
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
function pointPlan(n: V, d: number): V {
  return pointDeuxPlans(n, d, [0, 0, 0], 0);
}
/** Résout a·λ + b·μ = c ; a′·λ + b′·μ = c′. */
function cramer2(a: number, b: number, c: number, a2: number, b2: number, c2: number): [number, number] {
  const D = a * b2 - a2 * b;
  return [(c * b2 - c2 * b) / D, (a * c2 - a2 * c) / D];
}
/** λ et μ tels que A1 + λu1 = A2 + μu2 (deux équations à déterminant non nul), ou null. */
function intersection(A1: V, u1: V, A2: V, u2: V): [number, number] | null {
  for (const [i, j] of [[0, 1], [0, 2], [1, 2]]) {
    const D = u1[i] * -u2[j] - u1[j] * -u2[i];
    if (Math.abs(D) < 1e-12) continue;
    const [l, m] = cramer2(u1[i], -u2[i], A2[i] - A1[i], u1[j], -u2[j], A2[j] - A1[j]);
    const k = 3 - i - j;
    return Math.abs(A1[k] + l * u1[k] - A2[k] - m * u2[k]) < 1e-9 ? [l, m] : null;
  }
  return null;
}

/* ---------------- Solveurs ---------------- */

function s153(e: G153.ExerciceED): Rep {
  const A = vv(e.dr.A);
  if (e.famille === "appartient") {
    const u = vv(e.dr.u);
    const P = vv(e.P);
    const l = (P[0] - A[0]) / u[0];
    const ok = [1, 2].every((i) => Math.abs(A[i] + l * u[i] - P[i]) < 1e-9);
    return { lambda: [[fr(l)], [fr(l, true)]], verdict: [[ok ? "oui" : "non"]] };
  }
  const u = e.famille === "deuxPoints" ? moins(vv(e.B), A) : vv(e.dr.u);
  const rep: Rep = { param: paramDroite(A, u), cart: plansDroite(A, u) };
  if (e.famille === "deuxPoints") rep.directeur = [trip(u), trip(fois(u, -2)), tripAlt(u)];
  return rep;
}

function s154(e: G154.ExerciceDP): Rep {
  const n1 = vv(e.p1.n);
  const n2 = vv(e.p2.n);
  if (e.famille === "systeme") {
    // z = λ : a1x + b1y = d1 − c1λ ; a2x + b2y = d2 − c2λ (Cramer, en λ = 0 et λ = 1).
    const sol = (l: number) => cramer2(n1[0], n1[1], e.p1.d - n1[2] * l, n2[0], n2[1], e.p2.d - n2[2] * l);
    const [x0, y0] = sol(0);
    const [x1, y1] = sol(1);
    const u = vect(n1, n2);
    return { x: [[aff(x0, x1 - x0)], [aff(x0, x1 - x0, "t")]], y: [[aff(y0, y1 - y0)], [aff(y0, y1 - y0, "k")]], directeur: [trip(u), trip(fois(u, 2))] };
  }
  if (e.famille === "planRepere") {
    const P = pointDeuxPlans(n1, e.p1.d, n2, e.p2.d);
    const u = vect(n1, n2);
    return { point: [trip(P)], directeur: [trip(u), trip(fois(u, -1))], param: paramDroite(P, u) };
  }
  const M = vv(e.dr.A);
  return { directeur: [trip(n1), trip(fois(n1, 3))], param: paramDroite(M, n1), cart: plansDroite(M, n1) };
}

function s155(e: G155.ExerciceEP): Rep {
  const A = vv(e.A);
  const u = e.famille === "troisPoints" ? moins(vv(e.B), A) : e.famille === "paralleleDroite" ? moins(vv(e.C), vv(e.B)) : vv(e.u);
  const v = e.famille === "troisPoints" ? moins(vv(e.C), A) : vv(e.v);
  const n = vect(u, v);
  const d = ps(n, A);
  const rep: Rep = { cart: [[eqTxt(n, d)], [eqTxt(fois(n, -2), -2 * d)], [`${fp(n[0])}(x-${fp(A[0])})+${fp(n[1])}(y-${fp(A[1])})+${fp(n[2])}(z-${fp(A[2])})=0`]] };
  if (e.famille === "pointVecteurs") rep.param = [X.map((_, i) => `${fr(A[i])}+${fp(u[i])}l+${fp(v[i])}mu`), X.map((_, i) => `${fr(A[i] + u[i])}+${fp(v[i])}l+${fp(-2 * u[i])}mu`)];
  if (e.famille === "troisPoints") {
    rep.ab = [trip(u)];
    rep.ac = [trip(v)];
  }
  if (e.famille === "paralleleDroite") rep.bc = [trip(u)];
  if (e.famille === "parametriquesVersCart") rep.appartient = [[Math.abs(ps(n, vv(e.D)) - d) < 1e-9 ? "oui" : "non"]];
  return rep;
}

function s156(e: G156.ExerciceVN): Rep {
  let n: V;
  let A: V = vv(e.A);
  const rep: Rep = {};
  if (e.famille === "perpendiculaireDroite") n = vv(e.u);
  else if (e.famille === "parallelePlan") n = vv(e.plan2.n);
  else if (e.famille === "mediateur") {
    n = moins(vv(e.v), vv(e.B));
    A = fois(plus(vv(e.v), vv(e.B)), 0.5);
    rep.milieu = [trip(A)];
  } else if (e.famille === "normalParam") n = vect(vv(e.u), vv(e.v));
  else n = vv(e.n);
  if (e.famille !== "pointNormal") rep.normal = [trip(n), trip(fois(n, -2))];
  rep.cart = [[eqTxt(n, ps(n, A))], [eqTxt(fois(n, 3), 3 * ps(n, A))]];
  if (e.famille === "pointNormal") rep.appartient = [[Math.abs(ps(n, vv(e.D)) - ps(n, A)) < 1e-9 ? "oui" : "non"]];
  return rep;
}

function s157(e: G157.ExerciceEPa): Rep {
  const s = e.ens;
  const dans = (p: V) => (s.genre === "plan" ? Math.abs(ps(vv(s.n), p) - s.d) < 1e-9 : s.fixes.every(([i, val]) => p[i] === val));
  if (e.famille === "lire") {
    // Nature recalculée : nombre d'équations, variables présentes.
    let nat: string;
    const AX = ["Ox", "Oy", "Oz"];
    const PL = ["Oyz", "Oxz", "Oxy"];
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

function s158(e: G158.ExerciceTP): Rep {
  const n = vv(e.plan.n);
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
  const ek: V = [k === 0 ? 1 : 0, k === 1 ? 1 : 0, k === 2 ? 1 : 0];
  rep.trace = [[`${X[k]}=0`, eqTxt(nk, e.plan.d)], [eqTxt(n, e.plan.d), eqTxt(ek, 0)]];
  return rep;
}

function s159(e: G159.ExerciceDPl): Rep {
  const n1 = vv(e.p1.n);
  const n2 = vv(e.p2.n);
  if (e.famille === "position") {
    let pos: string;
    if (!col(n1, n2)) pos = "secants";
    else {
      const i = n1.findIndex((c) => c !== 0);
      const k = n2[i] / n1[i];
      pos = Math.abs(k * e.p1.d - e.p2.d) < 1e-9 ? "confondus" : "paralleles";
    }
    return { position: [[pos]], perp: [[Math.abs(ps(n1, n2)) < 1e-9 ? "oui" : "non"]] };
  }
  if (e.famille === "parametrePerp") {
    const f = (m: number) => {
      const a = [...n1] as V;
      a[e.i] = m;
      const b = [...n2] as V;
      b[e.j] = e.km * m;
      return ps(a, b);
    };
    const B = f(0);
    const A = f(1) - B;
    return { produit: [[`${fr(A)}m+${fp(B)}`], [`${fp(B)}+${fp(A)}*m`]], m: [[fr(-B / A)]] };
  }
  const jk = e.jk;
  const k = n1[jk] / n2[jk];
  const l3 = 3 - e.i - jk;
  const ok = Math.abs(n1[l3] - k * n2[l3]) < 1e-9;
  return { k: [[fr(k)]], m: [[ok ? fr(k * n2[e.i]) : AUCUNE]] };
}

function s160(e: G160.ExerciceDPI): Rep {
  const A = vv(e.dr.A);
  const n = vv(e.plan.n);
  if (e.famille === "percee" || e.famille === "deuxPoints") {
    const u = e.famille === "deuxPoints" ? moins(vv(e.B), A) : vv(e.dr.u);
    const l = (e.plan.d - ps(n, A)) / ps(n, u);
    const rep: Rep = { lambda: [[fr(l)]], point: [trip(plus(A, fois(u, l)))] };
    if (e.famille === "deuxPoints") rep.ab = [trip(u)];
    return rep;
  }
  const u = vv(e.dr.u);
  if (e.famille === "position") {
    const p = ps(u, n);
    const pos = Math.abs(p) > 1e-9 ? "secante" : Math.abs(ps(n, A) - e.plan.d) < 1e-9 ? "incluse" : "parallele";
    return { produit: [[fr(p)]], position: [[pos]] };
  }
  const f = (m: number) => {
    const c = [...n] as V;
    c[e.i] = m;
    return ps(u, c);
  };
  const m = -f(0) / (f(1) - f(0));
  const c = [...n] as V;
  c[e.i] = m;
  return { m: [[fr(m)]], nature: [[Math.abs(ps(c, A) - e.plan.d) < 1e-9 ? "incluse" : "parallele"]] };
}

function s161(e: G161.ExerciceDD): Rep {
  const A1 = vv(e.d1.A);
  const u1 = vv(e.d1.u);
  const A2 = vv(e.d2.A);
  const u2 = vv(e.d2.u);
  if (e.famille === "orthogonales") {
    const f = (m: number) => {
      const c = [...u2] as V;
      c[e.i] = m;
      return ps(u1, c);
    };
    const B = f(0);
    const A = f(1) - B;
    return { produit: [[`${fr(A)}m+${fp(B)}`]], m: [[fr(-B / A)]] };
  }
  const pos = col(u1, u2) ? (col(moins(A2, A1), u1) ? "confondues" : "paralleles") : intersection(A1, u1, A2, u2) ? "secantes" : "gauches";
  if (e.famille === "position") return { colineaires: [[col(u1, u2) ? "oui" : "non"]], position: [[pos]] };
  if (e.famille === "intersection") {
    const [l, m] = intersection(A1, u1, A2, u2)!;
    return { parametres: [[fr(l), fr(m)]], point: [trip(plus(A1, fois(u1, l)))] };
  }
  const traj = pos === "paralleles" || pos === "confondues" ? "paralleles" : pos;
  const it = intersection(A1, u1, A2, u2);
  const collision = it !== null && Math.abs(it[0] - it[1]) < 1e-9;
  return { trajectoires: [[traj]], collision: [[collision ? "oui" : "non"]] };
}

function s162(e: G162.ExerciceDPP): Rep {
  const n = vv(e.plan.n);
  const P = vv(e.P);
  const l = (e.plan.d - ps(n, P)) / ps(n, n);
  const Q = plus(P, fois(n, l));
  const D2 = ps(moins(P, Q), moins(P, Q));
  const dist = [[racine(D2)[0]], [racine(D2)[1]]];
  if (e.famille === "projection") return { param: paramDroite(P, n), lambda: [[fr(l)]], point: [trip(Q)], distance: dist };
  if (e.famille === "symetrique") return { point: [trip(Q)], symetrique: [trip(moins(fois(Q, 2), P))] };
  if (e.famille === "formule") return { numerateur: [[fr(ps(n, P) - e.plan.d)]], distance: dist };
  const A = pointPlan(n, e.plan.d);
  const D2b = (ps(n, A) - e.plan2.d) ** 2 / ps(n, n);
  return { point: [trip(A)], distance: [[racine(D2b)[0]], [racine(D2b)[1]]] };
}

function s163(e: G163.ExerciceDPD): Rep {
  const A = vv(e.dr.A);
  const u = vv(e.dr.u);
  const P = vv(e.P);
  const l = (ps(u, P) - ps(u, A)) / ps(u, u);
  const Q = plus(A, fois(u, l));
  const D2 = ps(moins(P, Q), moins(P, Q));
  if (e.famille === "symetrique") return { point: [trip(Q)], symetrique: [trip(moins(fois(Q, 2), P))] };
  return { plan: [[eqTxt(u, ps(u, P))], [eqTxt(fois(u, -1), -ps(u, P))]], lambda: [[fr(l)]], point: [trip(Q)], distance: [[racine(D2)[0]], [racine(D2)[1]]] };
}

function s164(e: G164.ExercicePC): Rep {
  const A1 = vv(e.d1.A);
  const u1 = vv(e.d1.u);
  const A2 = vv(e.d2.A);
  const u2 = vv(e.d2.u);
  const w = moins(A2, A1);
  // PQ = w + μu2 − λu1 ; PQ•u = 0 ⟺ −(u1•u)λ + (u2•u)μ = −w•u.
  const eqn = (u: V) => ({ a: -ps(u1, u), b: ps(u2, u), c: -ps(w, u) });
  const e1 = eqn(u1);
  const e2 = eqn(u2);
  const [l, m] = cramer2(e1.a, e1.b, e1.c, e2.a, e2.b, e2.c);
  const P = plus(A1, fois(u1, l));
  const Q = plus(A2, fois(u2, m));
  const D2 = ps(moins(Q, P), moins(Q, P));
  const txt = (x: { a: number; b: number; c: number }) => [[`${fp(x.a)}l+${fp(x.b)}mu=${fr(x.c)}`], [`${fp(2 * x.a)}lambda+${fp(2 * x.b)}μ=${fr(2 * x.c)}`]];
  return { eq1: txt(e1), eq2: txt(e2), parametres: [[fr(l), fr(m)]], P: [trip(P)], Q: [trip(Q)], distance: [[racine(D2)[0]], [racine(D2)[1]]] };
}

const G = <E>(g: Gen<E>) => g as unknown as Gen<unknown>;
export const GENS: Gen<unknown>[] = [
  G({ id: "56gen153", def: DEFINITION_ED, adapt: adaptateurEvaluationEquationsDroite3D, catalogue: G153.CATALOGUE_VARIANTES, libre: G153.genererExerciceED, variante: G153.construireAvecVarianteId, solveur: s153 }),
  G({ id: "56gen154", def: DEFINITION_DP, adapt: adaptateurEvaluationDroiteDeuxPlans, catalogue: G154.CATALOGUE_VARIANTES, libre: G154.genererExerciceDP, variante: G154.construireAvecVarianteId, solveur: s154 }),
  G({ id: "56gen155", def: DEFINITION_EP, adapt: adaptateurEvaluationEquationsPlan, catalogue: G155.CATALOGUE_VARIANTES, libre: G155.genererExerciceEP, variante: G155.construireAvecVarianteId, solveur: s155 }),
  G({ id: "56gen156", def: DEFINITION_VN, adapt: adaptateurEvaluationPlanVecteurNormal, catalogue: G156.CATALOGUE_VARIANTES, libre: G156.genererExerciceVN, variante: G156.construireAvecVarianteId, solveur: s156 }),
  G({ id: "56gen157", def: DEFINITION_EPA, adapt: adaptateurEvaluationEnsemblesParticuliers, catalogue: G157.CATALOGUE_VARIANTES, libre: G157.genererExerciceEPa, variante: G157.construireAvecVarianteId, solveur: s157 }),
  G({ id: "56gen158", def: DEFINITION_TP, adapt: adaptateurEvaluationTracesPlan, catalogue: G158.CATALOGUE_VARIANTES, libre: G158.genererExerciceTP, variante: G158.construireAvecVarianteId, solveur: s158 }),
  G({ id: "56gen159", def: DEFINITION_DPL, adapt: adaptateurEvaluationDeuxPlans, catalogue: G159.CATALOGUE_VARIANTES, libre: G159.genererExerciceDPl, variante: G159.construireAvecVarianteId, solveur: s159 }),
  G({ id: "56gen160", def: DEFINITION_DPI, adapt: adaptateurEvaluationDroitePlan, catalogue: G160.CATALOGUE_VARIANTES, libre: G160.genererExerciceDPI, variante: G160.construireAvecVarianteId, solveur: s160 }),
  G({ id: "56gen161", def: DEFINITION_DD, adapt: adaptateurEvaluationDeuxDroites3D, catalogue: G161.CATALOGUE_VARIANTES, libre: G161.genererExerciceDD, variante: G161.construireAvecVarianteId, solveur: s161 }),
  G({ id: "56gen162", def: DEFINITION_DPP, adapt: adaptateurEvaluationDistancePointPlan, catalogue: G162.CATALOGUE_VARIANTES, libre: G162.genererExerciceDPP, variante: G162.construireAvecVarianteId, solveur: s162 }),
  G({ id: "56gen163", def: DEFINITION_DPD, adapt: adaptateurEvaluationDistancePointDroite, catalogue: G163.CATALOGUE_VARIANTES, libre: G163.genererExerciceDPD, variante: G163.construireAvecVarianteId, solveur: s163 }),
  G({ id: "56gen164", def: DEFINITION_PC, adapt: adaptateurEvaluationPerpendiculaireCommune, catalogue: G164.CATALOGUE_VARIANTES, libre: G164.genererExercicePC, variante: G164.construireAvecVarianteId, solveur: s164 }),
];
