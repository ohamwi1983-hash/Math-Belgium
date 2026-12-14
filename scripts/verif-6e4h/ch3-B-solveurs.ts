/* Solveurs INDÉPENDANTS du chantier GÉNÉRATEURS B, 6e (4h) « Calcul vectoriel dans l'espace » (64gen35–41) : réponses justes
 * recalculées sans importer les étapes des copies (géométrie écrite ici), écrites de plusieurs façons selon le style.
 * Utilisés par `ch3-B-collecteur.ts` (tests purs) et `ch3-B-reponses.ts` (plans de réponses pour Playwright). */
import type { DefinitionEcrans } from "@src/entrainement/5e-4h/ui5e/ecransTrigo.types";
import type { AdaptateurFeuilleExercices } from "@src/entrainement/export/genererFeuilleExercices";
import { NEXISTE_PAS } from "@src/entrainement/5e-6h/generateurs56/communVectorielle/etapes";
import * as G35 from "@src/entrainement/6e-4h/generateurs64/decompositionVecteur64";
import { DEFINITION_DC3 as D35 } from "@src/entrainement/6e-4h/generateurs64/decompositionVecteur64/definition";
import { adaptateurEvaluationDecompositionCube64 as A35 } from "@src/entrainement/6e-4h/generateurs64/decompositionVecteur64/exportEvaluation";
import * as G36 from "@src/entrainement/6e-4h/generateurs64/normeDistance64";
import { DEFINITION_ND as D36 } from "@src/entrainement/6e-4h/generateurs64/normeDistance64/definition";
import { adaptateurEvaluationNormeDistance64 as A36 } from "@src/entrainement/6e-4h/generateurs64/normeDistance64/exportEvaluation";
import * as G37 from "@src/entrainement/6e-4h/generateurs64/avionsTour64";
import { DEFINITION_AV as D37 } from "@src/entrainement/6e-4h/generateurs64/avionsTour64/definition";
import { adaptateurEvaluationAvionsTour64 as A37 } from "@src/entrainement/6e-4h/generateurs64/avionsTour64/exportEvaluation";
import * as G38 from "@src/entrainement/6e-4h/generateurs64/colinearite64";
import { DEFINITION_CO as D38 } from "@src/entrainement/6e-4h/generateurs64/colinearite64/definition";
import { adaptateurEvaluationColinearite64 as A38 } from "@src/entrainement/6e-4h/generateurs64/colinearite64/exportEvaluation";
import * as G39 from "@src/entrainement/6e-4h/generateurs64/coplanarite64";
import { DEFINITION_CP as D39 } from "@src/entrainement/6e-4h/generateurs64/coplanarite64/definition";
import { adaptateurEvaluationCoplanarite64 as A39 } from "@src/entrainement/6e-4h/generateurs64/coplanarite64/exportEvaluation";
import * as G40 from "@src/entrainement/6e-4h/generateurs64/vecteursOrthogonaux64";
import { DEFINITION_OP as D40 } from "@src/entrainement/6e-4h/generateurs64/vecteursOrthogonaux64/definition";
import { adaptateurEvaluationOrthogonaliteParametres64 as A40 } from "@src/entrainement/6e-4h/generateurs64/vecteursOrthogonaux64/exportEvaluation";
import * as G41 from "@src/entrainement/6e-4h/generateurs64/detectiveVecteurs64";
import { DEFINITION_DV as D41, copieDV } from "@src/entrainement/6e-4h/generateurs64/detectiveVecteurs64/definition";
import { adaptateurEvaluationDetectiveVecteurs64 as A41 } from "@src/entrainement/6e-4h/generateurs64/detectiveVecteurs64/exportEvaluation";
import * as O140 from "@src/entrainement/5e-6h/generateurs56/decompositionCube";
import * as O138 from "@src/entrainement/5e-6h/generateurs56/normeDistance3D";
import * as O142 from "@src/entrainement/5e-6h/generateurs56/positionsAvions";
import * as O136 from "@src/entrainement/5e-6h/generateurs56/colinearite3D";
import * as O148 from "@src/entrainement/5e-6h/generateurs56/orthogonaliteParametres";
import * as O180 from "@src/entrainement/5e-6h/generateurs56/detectiveVectorielle";

export const signalements: string[] = [];
const signaler = (id: string, m: string) => signalements.push(`${id} : ${m}`);

/* ---------------- Géométrie indépendante ---------------- */
export type V = [number, number, number];
type P3 = { x: number; y: number; z: number };
const vv = (p: P3): V => [p.x, p.y, p.z];
export const moins = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const plus = (a: V, b: V): V => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const fois = (a: V, k: number): V => [a[0] * k, a[1] * k, a[2] * k];
export const n2 = (a: V) => a[0] ** 2 + a[1] ** 2 + a[2] ** 2;
export const eq = (a: number, b: number) => Math.abs(a - b) < 1e-9;
export const eqV = (a: V, b: V) => eq(a[0], b[0]) && eq(a[1], b[1]) && eq(a[2], b[2]);
export const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const croix = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

/** Écriture d'un nombre, de plusieurs façons (fraction, virgule, « − »). */
function ecrire(x: number, style: number): string {
  for (const d of [1, 2, 3, 4, 6, 7, 8, 9, 12]) {
    const n = Math.round(x * d);
    if (Math.abs(n / d - x) < 1e-9) {
      const moinsS = style % 2 === 0 ? "-" : "−";
      if (d === 1) return n < 0 ? `${moinsS}${-n}` : `${n}`;
      if ((d === 2 || d === 4) && style % 3 === 0) return `${x}`.replace(".", ",").replace("-", moinsS);
      return `${n < 0 ? moinsS : ""}${Math.abs(n)}/${d}`;
    }
  }
  return `${x}`;
}
function racine(q: number, style: number): string {
  const r = Math.sqrt(q);
  if (Math.abs(r - Math.round(r)) < 1e-9) return `${Math.round(r)}`;
  for (const d of [1, 2]) {
    const Nn = Math.round(q * d * d);
    if (Math.abs(Nn / (d * d) - q) < 1e-9) return style % 2 === 0 ? `sqrt(${Nn})${d > 1 ? `/${d}` : ""}` : `√${Nn}${d > 1 ? `/${d}` : ""}`;
  }
  return `${r}`;
}
const trip = (a: V, s: number) => a.map((c) => ecrire(c, s));
export type Rep = Record<string, string[]>;

/* ---------------- Solveurs indépendants ---------------- */
const S35 = (e: G35.ExerciceDC3, s: number): Rep => {
  const co = (n: string): V => {
    const p = vv(e.scene.points[n]);
    return [p[0] / e.scene.dims[0], p[1] / e.scene.dims[1], p[2] / e.scene.dims[2]];
  };
  if (e.famille === "depuisA") return { am: trip(co(e.cibles[0]), s) };
  const [i, j] = e.cibles;
  return { ai: trip(co(i), s), aj: trip(co(j), s), ij: trip(moins(co(j), co(i)), s) };
};
const S36 = (e: G36.ExerciceND, s: number): Rep => {
  const A = vv(e.A), B = vv(e.B), C = vv(e.C);
  if (e.famille === "origine") return { origine: [racine(n2(B), s)] };
  if (e.famille === "distance") return { ab: trip(moins(B, A), s), distance: [racine(n2(moins(B, A)), s)] };
  if (e.famille === "norme") return { norme: [racine(n2(vv(e.u)), s)] };
  const ab = n2(moins(B, A)), ac = n2(moins(C, A)), bc = n2(moins(C, B));
  const t = [ab, ac, bc].sort((x, y) => x - y);
  const rect = t[0] + t[1] === t[2];
  const iso = t[0] === t[1] || t[1] === t[2];
  const n = t[0] === t[2] ? "equilateral" : rect && iso ? "rectangleIsocele" : rect ? "rectangle" : iso ? "isocele" : "quelconque";
  return { carres: [`${ab}`, `${ac}`, `${bc}`], nature: [n] };
};
const S37 = (e: G37.ExerciceAV, s: number): Rep => {
  const P1 = vv(e.P1);
  const d = moins(vv(e.P2), P1);
  const km3 = (x: number) => (Math.round(x * 1000) / 1000).toFixed(3).replace(".", s % 2 ? "," : ".");
  return {
    position: trip(P1, s).map((x) => (s % 2 ? `${x} km` : x)),
    tour: [s % 3 === 0 ? `sqrt(${n2(P1).toFixed(4)})` : km3(Math.sqrt(n2(P1)))],
    vecteur: trip(d, s),
    distance: [s % 3 === 0 ? `sqrt(${n2(d).toFixed(4)})` : km3(Math.sqrt(n2(d)))],
  };
};
const S38 = (e: G38.ExerciceCO, s: number): Rep => {
  const A = vv(e.A), B = vv(e.B), C = vv(e.C), D = vv(e.D);
  const k = (u: V, v: V): string => {
    const i = u.findIndex((c) => c !== 0);
    const r = v[i] / u[i];
    return eqV(fois(u, r), v) ? ecrire(r, s) : NEXISTE_PAS;
  };
  if (e.famille === "vecteurs") return { ab: trip(moins(B, A), s), cd: trip(moins(D, C), s), k: [k(moins(B, A), moins(D, C))] };
  if (e.famille === "alignes") return { ab: trip(moins(B, A), s), ac: trip(moins(C, A), s), k: [k(moins(B, A), moins(C, A))] };
  const cd = moins(D, C);
  const i = [0, 1, 2].find((q) => q !== e.axe)!;
  const kk = (B[i] - A[i]) / cd[i];
  return { cd: trip(cd, s), k: [ecrire(kk, s)], m: [ecrire(A[e.axe] + kk * cd[e.axe], s)] };
};
const S39 = (e: G39.ExerciceCP, s: number): Rep => {
  const cramer = (a: V, b: V, c: V, i: number, j: number): [number, number] => {
    const d = a[i] * b[j] - a[j] * b[i];
    return [(c[i] * b[j] - c[j] * b[i]) / d, (a[i] * c[j] - a[j] * c[i]) / d];
  };
  if (e.famille === "points") {
    const A = vv(e.A), B = vv(e.B), C = vv(e.C), D = vv(e.D);
    const u = moins(B, A), v = moins(C, A), w = moins(D, A);
    const [i, j] = [0, 1, 2].filter((q) => q !== e.axe);
    const [r, ss] = cramer(u, v, w, i, j);
    // Verdict par le déterminant (indépendant du choix des composantes) : coplanaires ⇔ (AB × AC)·AD = 0.
    const cop = eq(dot(croix(u, v), w), 0);
    if (cop !== eq(r * u[e.axe] + ss * v[e.axe], w[e.axe])) signaler("64gen39", "verdict : déterminant et troisième composante en désaccord");
    return { ab: trip(u, s), ac: trip(v, s), rs: [ecrire(r, s), ecrire(ss, s)], verdict: [cop ? "oui" : "non"] };
  }
  const u = vv(e.u), v = vv(e.v), w = vv(e.w);
  const [r, ss] = cramer(u, v, w, 0, 1);
  return { rs: [ecrire(r, s), ecrire(ss, s)], verdict: [eq(dot(croix(u, v), w), 0) ? "oui" : "non"] };
};
/** Polynôme en k (coefficients croissants) → texte tapé par l'élève, de plusieurs façons. */
function polyTexte(p: number[], lettre: string, s: number): string {
  const [c, b] = [p[0] ?? 0, p[1] ?? 0];
  const bT = b === 1 ? lettre : b === -1 ? `-${lettre}` : `${b}${s % 2 ? "*" : ""}${lettre}`;
  if (s % 3 === 2) return `${c} + (${b})${lettre}`.replace("(1)", "1*").replace(`(-1)${lettre}`, `(-1)*${lettre}`);
  return c === 0 ? bT : `${bT}${c < 0 ? "-" : "+"}${Math.abs(c)}`;
}
const S40 = (e: G40.ExerciceOP, s: number): Rep => {
  if (e.famille === "test") {
    const u = e.u.map((p) => p[0]) as V, v = e.v.map((p) => p[0]) as V;
    const p = dot(u, v);
    return { produit: [ecrire(p, s)], verdict: [p === 0 ? "oui" : "non"] };
  }
  if (e.famille === "parametre1") {
    // Recalcul : somme des produits des composantes, chaque composante étant c + b·k.
    let c0 = 0, c1 = 0;
    for (let i = 0; i < 3; i++) {
      const [a0, a1] = [e.u[i][0] ?? 0, e.u[i][1] ?? 0];
      const [b0, b1] = [e.v[i][0] ?? 0, e.v[i][1] ?? 0];
      if (a1 * b1 !== 0) signaler("64gen40", "parametre1 : terme du second degré");
      c0 += a0 * b0;
      c1 += a0 * b1 + a1 * b0;
    }
    if (e.points) {
      // AB = B − A avec la lettre dans B : on recompose depuis les points.
      const ab = e.points.B.map((b, i) => [(b[0] ?? 0) - (e.points!.A[i][0] ?? 0), b[1] ?? 0]);
      const cd = moins(vv(e.points.D), vv(e.points.C));
      const q0 = ab.reduce((acc, x, i) => acc + x[0] * cd[i], 0);
      const q1 = ab.reduce((acc, x, i) => acc + x[1] * cd[i], 0);
      if (!eq(q0, c0) || !eq(q1, c1)) signaler("64gen40", "points : AB ou CD mal formés");
    }
    return { expression: [polyTexte([c0, c1], e.lettre, s)], solution: [ecrire(-c0 / c1, s)] };
  }
  const T = e.triangle!;
  const sommets = ["A", "B", "C"] as const;
  const P = sommets.map((n) => {
    const [x, y] = sommets.filter((m) => m !== n);
    return dot(moins(vv(T[x]), vv(T[n])), moins(vv(T[y]), vv(T[n])));
  });
  const droit = P.findIndex((p) => p === 0);
  return { produits: P.map((p) => ecrire(p, s)), verdictTriangle: [droit < 0 ? "non" : sommets[droit]] };
};
const S41 = (e: G41.ExerciceDV, s: number): Rep => {
  const c = copieDV(e);
  const d = e.d;
  const ligne = [`L${Math.max(0, Math.min(3, e.av)) + 1}`];
  if (c.ligneFausse + 1 !== Math.max(0, Math.min(3, e.av)) + 1) signaler("64gen41", "ligne fausse ≠ av + 1");
  const P = (p: string): V => [d[`${p}x`]!, d[`${p}y`]!, d[`${p}z`]!];
  let correction: string[];
  switch (e.variante) {
    case "ordreAB":
      correction = trip(plus(P("a"), moins(P("c"), P("b"))), s);
      break;
    case "coteOubliee":
      correction = [racine(d.dx! ** 2 + d.dy! ** 2 + d.dz! ** 2, s)];
      break;
    case "orthoParColinearite": {
      const a1 = d.t! * d.b1!, a3 = d.t! * d.b3!;
      correction = [ecrire(-(a1 * d.b1! + a3 * d.b3!) / d.b2!, s)];
      break;
    }
    default:
      correction = ["C0"];
  }
  return { ligne, erreur: [e.variante], correction };
};

export interface Gen<E> {
  id: string;
  def: DefinitionEcrans<E, string>;
  adapt: AdaptateurFeuilleExercices<E>;
  catalogue: { id: string }[];
  libre: () => E;
  variante: (id: string) => E;
  solveur: (e: E, style: number) => Rep;
  familles: string[];
  famille: (e: E) => string;
  /** Original 5e (6h) à comparer (même graine, même variante) et variantes concernées. */
  original?: { variante: (id: string) => unknown; ids: string[] };
}
export const GENS = [
  { id: "64gen35", def: D35, adapt: A35, catalogue: G35.CATALOGUE_VARIANTES, libre: G35.genererExerciceDC3, variante: G35.construireAvecVarianteId, solveur: S35, familles: ["depuisA", "deuxPoints"], famille: (e: G35.ExerciceDC3) => e.famille, original: { variante: O140.construireAvecVarianteId, ids: ["depuisA", "deuxPoints"] } },
  { id: "64gen36", def: D36, adapt: A36, catalogue: G36.CATALOGUE_VARIANTES, libre: G36.genererExerciceND, variante: G36.construireAvecVarianteId, solveur: S36, familles: ["origine", "distance", "norme", "triangle"], famille: (e: G36.ExerciceND) => e.famille, original: { variante: O138.construireAvecVarianteId, ids: ["distance", "norme", "triangle"] } },
  { id: "64gen37", def: D37, adapt: A37, catalogue: G37.CATALOGUE_VARIANTES, libre: G37.genererExerciceAV, variante: G37.construireAvecVarianteId, solveur: S37, familles: ["avions"], famille: (e: G37.ExerciceAV) => e.famille, original: { variante: O142.construireAvecVarianteId, ids: ["avions"] } },
  { id: "64gen38", def: D38, adapt: A38, catalogue: G38.CATALOGUE_VARIANTES, libre: G38.genererExerciceCO, variante: G38.construireAvecVarianteId, solveur: S38, familles: ["vecteurs", "alignes", "parametre"], famille: (e: G38.ExerciceCO) => e.famille, original: { variante: O136.construireAvecVarianteId, ids: ["vecteurs", "alignes", "parametre"] } },
  { id: "64gen39", def: D39, adapt: A39, catalogue: G39.CATALOGUE_VARIANTES, libre: G39.genererExerciceCP, variante: G39.construireAvecVarianteId, solveur: S39, familles: ["points", "vecteurs"], famille: (e: G39.ExerciceCP) => e.famille },
  { id: "64gen40", def: D40, adapt: A40, catalogue: G40.CATALOGUE_VARIANTES, libre: G40.genererExerciceOP, variante: G40.construireAvecVarianteId, solveur: S40, familles: ["test", "parametre1", "triangle"], famille: (e: G40.ExerciceOP) => e.famille, original: { variante: O148.construireAvecVarianteId, ids: ["test", "parametre1", "triangle"] } },
  { id: "64gen41", def: D41, adapt: A41, catalogue: G41.CATALOGUE_VARIANTES, libre: G41.genererExerciceDV, variante: G41.construireAvecVariante, solveur: S41, familles: ["ordreAB", "coteOubliee", "colineariteDeux", "coplanariteTroisieme", "orthoParColinearite"], famille: (e: G41.ExerciceDV) => e.variante, original: { variante: O180.construireAvecVariante, ids: ["ordreAB", "coteOubliee", "colineariteDeux", "coplanariteTroisieme", "orthoParColinearite"] } },
] as unknown as Gen<never>[];

