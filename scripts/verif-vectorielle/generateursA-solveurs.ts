import type { DefinitionEcrans } from "@src/entrainement/5e-4h/ui5e/ecransTrigo.types";
import type { AdaptateurFeuilleExercices } from "@src/entrainement/export/genererFeuilleExercices";
import { NEXISTE_PAS, AUCUNE } from "@src/entrainement/5e-6h/generateurs56/communVectorielle/etapes";
import * as G131 from "@src/entrainement/5e-6h/generateurs56/coordonneesEspace";
import { DEFINITION_CE } from "@src/entrainement/5e-6h/generateurs56/coordonneesEspace/definition";
import { adaptateurEvaluationCoordonneesEspace } from "@src/entrainement/5e-6h/generateurs56/coordonneesEspace/exportEvaluation";
import * as G132 from "@src/entrainement/5e-6h/generateurs56/pointRelation";
import { DEFINITION_PR } from "@src/entrainement/5e-6h/generateurs56/pointRelation/definition";
import { adaptateurEvaluationPointRelation } from "@src/entrainement/5e-6h/generateurs56/pointRelation/exportEvaluation";
import * as G133 from "@src/entrainement/5e-6h/generateurs56/combinaisonVecteurs3D";
import { DEFINITION_CV } from "@src/entrainement/5e-6h/generateurs56/combinaisonVecteurs3D/definition";
import { adaptateurEvaluationCombinaisonVecteurs3D } from "@src/entrainement/5e-6h/generateurs56/combinaisonVecteurs3D/exportEvaluation";
import * as G134 from "@src/entrainement/5e-6h/generateurs56/sommeSolide";
import { DEFINITION_SS } from "@src/entrainement/5e-6h/generateurs56/sommeSolide/definition";
import { adaptateurEvaluationSommeSolide } from "@src/entrainement/5e-6h/generateurs56/sommeSolide/exportEvaluation";
import * as G135 from "@src/entrainement/5e-6h/generateurs56/pointCube";
import { DEFINITION_PC } from "@src/entrainement/5e-6h/generateurs56/pointCube/definition";
import { adaptateurEvaluationPointCube } from "@src/entrainement/5e-6h/generateurs56/pointCube/exportEvaluation";
import * as G136 from "@src/entrainement/5e-6h/generateurs56/colinearite3D";
import { DEFINITION_CO } from "@src/entrainement/5e-6h/generateurs56/colinearite3D/definition";
import { adaptateurEvaluationColinearite3D } from "@src/entrainement/5e-6h/generateurs56/colinearite3D/exportEvaluation";
import * as G137 from "@src/entrainement/5e-6h/generateurs56/coplanarite";
import { DEFINITION_CP } from "@src/entrainement/5e-6h/generateurs56/coplanarite/definition";
import { adaptateurEvaluationCoplanarite } from "@src/entrainement/5e-6h/generateurs56/coplanarite/exportEvaluation";
import * as G138 from "@src/entrainement/5e-6h/generateurs56/normeDistance3D";
import { DEFINITION_ND } from "@src/entrainement/5e-6h/generateurs56/normeDistance3D/definition";
import { adaptateurEvaluationNormeDistance3D } from "@src/entrainement/5e-6h/generateurs56/normeDistance3D/exportEvaluation";
import * as G139 from "@src/entrainement/5e-6h/generateurs56/milieuGravite";
import { DEFINITION_MG } from "@src/entrainement/5e-6h/generateurs56/milieuGravite/definition";
import { adaptateurEvaluationMilieuGravite } from "@src/entrainement/5e-6h/generateurs56/milieuGravite/exportEvaluation";
import * as G140 from "@src/entrainement/5e-6h/generateurs56/decompositionCube";
import { DEFINITION_DC3 } from "@src/entrainement/5e-6h/generateurs56/decompositionCube/definition";
import { adaptateurEvaluationDecompositionCube } from "@src/entrainement/5e-6h/generateurs56/decompositionCube/exportEvaluation";
import * as G141 from "@src/entrainement/5e-6h/generateurs56/parallelogrammeEspace";
import { DEFINITION_PG } from "@src/entrainement/5e-6h/generateurs56/parallelogrammeEspace/definition";
import { adaptateurEvaluationParallelogrammeEspace } from "@src/entrainement/5e-6h/generateurs56/parallelogrammeEspace/exportEvaluation";
import * as G142 from "@src/entrainement/5e-6h/generateurs56/positionsAvions";
import { DEFINITION_AV } from "@src/entrainement/5e-6h/generateurs56/positionsAvions/definition";
import { adaptateurEvaluationPositionsAvions } from "@src/entrainement/5e-6h/generateurs56/positionsAvions/exportEvaluation";


export type Rep = Record<string, string[]>;
export interface Gen<E> {
  id: string;
  def: DefinitionEcrans<E, string>;
  adapt: AdaptateurFeuilleExercices<E>;
  catalogue: { id: string }[];
  libre: () => E;
  variante: (id: string) => E;
  solveur: (e: E, style: number) => Rep;
}
export const signalements: string[] = [];
const signaler = (id: string, m: string) => signalements.push(`${id} : ${m}`);
/* ---------------- Géométrie indépendante ---------------- */
type V = [number, number, number];
const vv = (p: { x: number; y: number; z: number }): V => [p.x, p.y, p.z];
const moins = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const plus = (a: V, b: V): V => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const fois = (a: V, k: number): V => [a[0] * k, a[1] * k, a[2] * k];
const n2 = (a: V) => a[0] ** 2 + a[1] ** 2 + a[2] ** 2;
const eq = (a: number, b: number) => Math.abs(a - b) < 1e-9;
export const eqV = (a: V, b: V) => eq(a[0], b[0]) && eq(a[1], b[1]) && eq(a[2], b[2]);

/** Écriture d'un nombre, de plusieurs façons. */
function ecrire(x: number, style: number): string {
  for (const d of [1, 2, 3, 4, 6]) {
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

/* ---------------- Solveurs indépendants ---------------- */
const S131 = (e: G131.ExerciceCE, s: number): Rep => {
  const P = (c: string): V => [e.pave.coin.x + (c[0] === "1" ? e.pave.dims[0] : 0), e.pave.coin.y + (c[1] === "1" ? e.pave.dims[1] : 0), e.pave.coin.z + (c[2] === "1" ? e.pave.dims[2] : 0)];
  const m = fois(plus(P(e.segment[0]), P(e.segment[1])), 0.5);
  return { sommet: trip(P(e.cible), s), milieu: trip(m, s), distance: [racine(n2(moins(P(e.distance[1]), P(e.distance[0]))), s)] };
};
const S132 = (e: G132.ExercicePR, s: number): Rep => {
  const A = vv(e.A), B = vv(e.B), C = vv(e.C);
  if (e.famille === "translation") return { image: trip(plus(A, vv(e.u)), s) };
  if (e.famille === "symetrique") return { vecteur: trip(moins(B, A), s), image: trip(moins(fois(B, 2), A), s) };
  const pt = (n: string) => (n === "A" ? A : n === "B" ? B : C);
  const w = moins(pt(e.noms.v2), pt(e.noms.v1));
  return { vecteur: trip(w, s), multiple: trip(fois(w, e.k), s), point: trip(plus(pt(e.noms.depart), fois(w, e.k)), s) };
};
const S133 = (e: G133.ExerciceCV, s: number): Rep => {
  if (e.famille === "points") {
    const u = moins(vv(e.B), vv(e.A)), v = moins(vv(e.D), vv(e.C));
    return { u: trip(u, s), v: trip(v, s), combinaison: trip(plus(fois(u, e.coefs[0]), fois(v, e.coefs[1])), s) };
  }
  const red = [0, 1, 2].map((j) => e.groupes.reduce((acc, g) => acc + g.facteur * g.coefs[j], 0));
  const r = plus(plus(fois(vv(e.u), red[0]), fois(vv(e.v), red[1])), fois(vv(e.w), red[2]));
  return { reduction: red.map((c) => ecrire(c, s)), composantes: trip(r, s) };
};
const S134 = (e: G134.ExerciceSS, _s: number): Rep => {
  const P = (n: string) => vv(e.scene.points[n]);
  const R = moins(P(e.chemin[3]), P(e.chemin[0]));
  // Recalcul indépendant de la somme écrite : somme des vecteurs des termes.
  const somme = (n: number) => e.termes.slice(0, n).reduce((acc, [x, y]) => plus(acc, moins(P(y), P(x))), [0, 0, 0] as V);
  if (!eqV(somme(3), R)) signaler("56gen134", "somme des termes ≠ chemin");
  const rep = (d: V) => {
    const noms = "ABCDEFGH".split("");
    const c: string[] = [];
    for (const x of noms) for (const y of noms) if (x !== y && eqV(moins(P(y), P(x)), d)) c.push(x + y);
    return c[_s % c.length];
  };
  if (e.famille === "comparer") {
    const w = moins(P(e.compare![1]), P(e.compare![0]));
    const v = eqV(w, R) ? "egaux" : eqV(w, fois(R, -1)) ? "opposes" : "aucun";
    return { somme: [rep(R)], comparer: [v] };
  }
  return { partielle: [rep(somme(2))], somme: [rep(R)] };
};
const S135 = (e: G135.ExercicePC, _s: number): Rep => {
  const P = (n: string) => vv(e.scene.points[n]);
  const X = P(e.depart);
  const [t1, t2] = e.termes;
  const a = plus(X, fois(moins(P(t1.rep[1]), P(t1.rep[0])), t1.coef));
  const m = plus(a, fois(moins(P(t2.rep[1]), P(t2.rep[0])), t2.coef));
  const nom = (q: V) => Object.keys(e.scene.points).find((n) => eqV(P(n), q));
  if (!nom(a) || !nom(m)) signaler("56gen135", "point atteint non nommé");
  return { premier: [nom(a) ?? "?"], point: [nom(m) ?? "?"] };
};
const S136 = (e: G136.ExerciceCO, s: number): Rep => {
  const A = vv(e.A), B = vv(e.B), C = vv(e.C), D = vv(e.D);
  const k = (u: V, v: V): string => {
    const i = u.findIndex((c) => c !== 0);
    const r = v[i] / u[i];
    return eqV(fois(u, r), v) ? ecrire(r, s) : NEXISTE_PAS;
  };
  if (e.famille === "vecteurs") return { ab: trip(moins(B, A), s), cd: trip(moins(D, C), s), k: [k(moins(B, A), moins(D, C))] };
  if (e.famille === "alignes") return { ab: trip(moins(B, A), s), ac: trip(moins(C, A), s), k: [k(moins(B, A), moins(C, A))] };
  if (e.famille === "parametre") {
    const cd = moins(D, C);
    const i = [0, 1, 2].find((q) => q !== e.axe)!;
    const kk = (B[i] - A[i]) / cd[i];
    return { cd: trip(cd, s), k: [ecrire(kk, s)], m: [ecrire(A[e.axe] + kk * cd[e.axe], s)] };
  }
  const u = moins(B, A);
  const bonne = e.options.findIndex((o) => {
    const w = vv(o);
    const i = u.findIndex((c) => c !== 0);
    return eqV(fois(u, w[i] / u[i]), w);
  });
  if (e.options.filter((o) => { const w = vv(o); const i = u.findIndex((c) => c !== 0); return eqV(fois(u, w[i] / u[i]), w); }).length !== 1) signaler("56gen136", "directeur : pas exactement une bonne option");
  return { ab: trip(u, s), choix: [`w${bonne + 1}`] };
};
const S137 = (e: G137.ExerciceCP, s: number): Rep => {
  const cramer = (a: V, b: V, c: V, i: number, j: number): [number, number] => {
    const d = a[i] * b[j] - a[j] * b[i];
    return [(c[i] * b[j] - c[j] * b[i]) / d, (a[i] * c[j] - a[j] * c[i]) / d];
  };
  if (e.famille === "parametre") {
    const A = vv(e.A), B = vv(e.B), C = vv(e.C), D = vv(e.D);
    const u = moins(B, A), v = moins(C, A), w = moins(D, A);
    const [i, j] = [0, 1, 2].filter((q) => q !== e.axe);
    const [r, ss] = cramer(u, v, w, i, j);
    return { ab: trip(u, s), ac: trip(v, s), rs: [ecrire(r, s), ecrire(ss, s)], m: [ecrire(A[e.axe] + r * u[e.axe] + ss * v[e.axe], s)] };
  }
  const u = vv(e.u), v = vv(e.v), w = vv(e.w);
  const [r, ss] = cramer(u, v, w, 0, 1);
  const cop = eq(r * u[2] + ss * v[2], w[2]);
  return { rs: [ecrire(r, s), ecrire(ss, s)], verdict: [cop ? "oui" : "non"] };
};
const S138 = (e: G138.ExerciceND, s: number): Rep => {
  const A = vv(e.A), B = vv(e.B), C = vv(e.C);
  if (e.famille === "distance") return { ab: trip(moins(B, A), s), distance: [racine(n2(moins(B, A)), s)] };
  if (e.famille === "norme") return { norme: [racine(n2(vv(e.u)), s)] };
  if (e.famille === "triangle") {
    const ab = n2(moins(B, A)), ac = n2(moins(C, A)), bc = n2(moins(C, B));
    const t = [ab, ac, bc].sort((x, y) => x - y);
    const rect = t[0] + t[1] === t[2];
    const iso = t[0] === t[1] || t[1] === t[2];
    const n = t[0] === t[2] ? "equilateral" : rect && iso ? "rectangleIsocele" : rect ? "rectangle" : iso ? "isocele" : "quelconque";
    return { carres: [`${ab}`, `${ac}`, `${bc}`], nature: [n] };
  }
  const idx = [0, 1, 2].filter((q) => q !== e.axe);
  const somme = idx.reduce((acc, q) => acc + (B[q] - A[q]) ** 2, 0);
  const val = e.N ** 2 - somme;
  const sol = val < 0 ? [] : val === 0 ? [A[e.axe]] : [A[e.axe] - Math.sqrt(val), A[e.axe] + Math.sqrt(val)];
  return { carre: [ecrire(val, s)], valeurs: [sol.length === 0 ? AUCUNE : sol.map((x) => ecrire(x, s)).join(" ; ")] };
};
const S139 = (e: G139.ExerciceMG, s: number): Rep => {
  const A = vv(e.A), B = vv(e.B), C = vv(e.C);
  const M = fois(plus(A, B), 0.5);
  if (e.famille === "milieu") return { milieu: trip(M, s) };
  if (e.famille === "extremite") return { am: trip(moins(M, A), s), b: trip(B, s) };
  if (e.famille === "gravite") return { i: trip(fois(plus(B, C), 0.5), s), g: trip(fois(plus(plus(A, B), C), 1 / 3), s) };
  return { c: trip(C, s) };
};
const S140 = (e: G140.ExerciceDC3, s: number): Rep => {
  const co = (n: string): V => {
    const p = vv(e.scene.points[n]);
    return [p[0] / e.scene.dims[0], p[1] / e.scene.dims[1], p[2] / e.scene.dims[2]];
  };
  if (e.famille === "depuisA") return { am: trip(co(e.cibles[0]), s) };
  const [i, j] = e.cibles;
  return { ai: trip(co(i), s), aj: trip(co(j), s), ij: trip(moins(co(j), co(i)), s) };
};
const S141 = (e: G141.ExercicePG, s: number): Rep => {
  const A = vv(e.A), B = vv(e.B), C = vv(e.C), D = vv(e.D);
  if (e.famille === "verifier") return { ab: trip(moins(B, A), s), dc: trip(moins(C, D), s), verdict: [eqV(moins(B, A), moins(C, D)) ? "oui" : "non"] };
  const DD = plus(A, moins(C, B));
  const ab = n2(moins(B, A)), ad = n2(moins(DD, A)), ac = n2(moins(C, A)), bd = n2(moins(DD, B));
  const n = ab === ad && ac === bd ? "carre" : ab === ad ? "losange" : ac === bd ? "rectangle" : "quelconque";
  return { d: trip(DD, s), cotes: [`${ab}`, `${ad}`], diagonales: [`${ac}`, `${bd}`], nature: [n] };
};
const S142 = (e: G142.ExerciceAV, s: number): Rep => {
  if (e.famille === "avions") {
    const d = moins(vv(e.P2), vv(e.P1));
    const dist = Math.sqrt(n2(d));
    return { position: trip(vv(e.P1), s).map((x) => (s % 2 ? `${x} km` : x)), vecteur: trip(d, s), distance: [s % 3 === 0 ? `sqrt(${n2(d).toFixed(4)})` : (Math.round(dist * 1000) / 1000).toFixed(3).replace(".", ",")] };
  }
  const f = e.deplacements.reduce((acc, dp) => {
    const m: Record<string, V> = { est: [1, 0, 0], ouest: [-1, 0, 0], nord: [0, 1, 0], sud: [0, -1, 0], monte: [0, 0, 1], descend: [0, 0, -1] };
    return plus(acc, fois(m[dp.dir], dp.longueur));
  }, [0, 0, 0] as V);
  return { position: trip(f, s), distance: [`${Math.round(Math.sqrt(n2(f)))}`] };
};

export const GENS: Gen<never>[] = [
  { id: "56gen131", def: DEFINITION_CE, adapt: adaptateurEvaluationCoordonneesEspace, catalogue: G131.CATALOGUE_VARIANTES, libre: G131.genererExerciceCE, variante: G131.construireAvecVarianteId, solveur: S131 },
  { id: "56gen132", def: DEFINITION_PR, adapt: adaptateurEvaluationPointRelation, catalogue: G132.CATALOGUE_VARIANTES, libre: G132.genererExercicePR, variante: G132.construireAvecVarianteId, solveur: S132 },
  { id: "56gen133", def: DEFINITION_CV, adapt: adaptateurEvaluationCombinaisonVecteurs3D, catalogue: G133.CATALOGUE_VARIANTES, libre: G133.genererExerciceCV, variante: G133.construireAvecVarianteId, solveur: S133 },
  { id: "56gen134", def: DEFINITION_SS, adapt: adaptateurEvaluationSommeSolide, catalogue: G134.CATALOGUE_VARIANTES, libre: G134.genererExerciceSS, variante: G134.construireAvecVarianteId, solveur: S134 },
  { id: "56gen135", def: DEFINITION_PC, adapt: adaptateurEvaluationPointCube, catalogue: G135.CATALOGUE_VARIANTES, libre: G135.genererExercicePC, variante: G135.construireAvecVarianteId, solveur: S135 },
  { id: "56gen136", def: DEFINITION_CO, adapt: adaptateurEvaluationColinearite3D, catalogue: G136.CATALOGUE_VARIANTES, libre: G136.genererExerciceCO, variante: G136.construireAvecVarianteId, solveur: S136 },
  { id: "56gen137", def: DEFINITION_CP, adapt: adaptateurEvaluationCoplanarite, catalogue: G137.CATALOGUE_VARIANTES, libre: G137.genererExerciceCP, variante: G137.construireAvecVarianteId, solveur: S137 },
  { id: "56gen138", def: DEFINITION_ND, adapt: adaptateurEvaluationNormeDistance3D, catalogue: G138.CATALOGUE_VARIANTES, libre: G138.genererExerciceND, variante: G138.construireAvecVarianteId, solveur: S138 },
  { id: "56gen139", def: DEFINITION_MG, adapt: adaptateurEvaluationMilieuGravite, catalogue: G139.CATALOGUE_VARIANTES, libre: G139.genererExerciceMG, variante: G139.construireAvecVarianteId, solveur: S139 },
  { id: "56gen140", def: DEFINITION_DC3, adapt: adaptateurEvaluationDecompositionCube, catalogue: G140.CATALOGUE_VARIANTES, libre: G140.genererExerciceDC3, variante: G140.construireAvecVarianteId, solveur: S140 },
  { id: "56gen141", def: DEFINITION_PG, adapt: adaptateurEvaluationParallelogrammeEspace, catalogue: G141.CATALOGUE_VARIANTES, libre: G141.genererExercicePG, variante: G141.construireAvecVarianteId, solveur: S141 },
  { id: "56gen142", def: DEFINITION_AV, adapt: adaptateurEvaluationPositionsAvions, catalogue: G142.CATALOGUE_VARIANTES, libre: G142.genererExerciceAV, variante: G142.construireAvecVarianteId, solveur: S142 },
] as unknown as Gen<never>[];

