/* Solveurs INDÉPENDANTS des générateurs 64gen28–34 (6e (4h), « Calcul vectoriel dans l'espace », chantier GÉNÉRATEURS A du
 * chapitre 3, 14/12/2026) : chaque réponse est recalculée ici à partir des données de l'instance (géométrie écrite à part,
 * sans importer les étapes), puis écrite de plusieurs façons (fraction, virgule, « − », √ ⁄ sqrt). Repris de
 * `scripts/verif-vectorielle/generateursA-solveurs.ts` (56gen131–142), réduit aux familles gardées et complété du terme
 * soustrait de 64gen29. Les sources 5e (6h) servent à la comparaison « copie = original » de `ch3-A-pur.ts`. */
import type { DefinitionEcrans } from "@src/entrainement/5e-4h/ui5e/ecransTrigo.types";
import type { AdaptateurFeuilleExercices } from "@src/entrainement/export/genererFeuilleExercices";
import * as G28 from "@src/entrainement/6e-4h/generateurs64/coordonneesEspace";
import { DEFINITION_CE } from "@src/entrainement/6e-4h/generateurs64/coordonneesEspace/definition";
import { adaptateurEvaluationCoordonneesEspace64 } from "@src/entrainement/6e-4h/generateurs64/coordonneesEspace/exportEvaluation";
import * as G29 from "@src/entrainement/6e-4h/generateurs64/sommeSolide";
import { DEFINITION_SS } from "@src/entrainement/6e-4h/generateurs64/sommeSolide/definition";
import { adaptateurEvaluationSommeSolide64 } from "@src/entrainement/6e-4h/generateurs64/sommeSolide/exportEvaluation";
import * as G30 from "@src/entrainement/6e-4h/generateurs64/pointCube";
import { DEFINITION_PC } from "@src/entrainement/6e-4h/generateurs64/pointCube/definition";
import { adaptateurEvaluationPointCube64 } from "@src/entrainement/6e-4h/generateurs64/pointCube/exportEvaluation";
import * as G31 from "@src/entrainement/6e-4h/generateurs64/parallelogrammeEspace";
import { DEFINITION_PG } from "@src/entrainement/6e-4h/generateurs64/parallelogrammeEspace/definition";
import { adaptateurEvaluationParallelogrammeEspace64 } from "@src/entrainement/6e-4h/generateurs64/parallelogrammeEspace/exportEvaluation";
import * as G32 from "@src/entrainement/6e-4h/generateurs64/pointRelation";
import { DEFINITION_PR } from "@src/entrainement/6e-4h/generateurs64/pointRelation/definition";
import { adaptateurEvaluationPointRelation64 } from "@src/entrainement/6e-4h/generateurs64/pointRelation/exportEvaluation";
import * as G33 from "@src/entrainement/6e-4h/generateurs64/combinaisonVecteurs3D";
import { DEFINITION_CV } from "@src/entrainement/6e-4h/generateurs64/combinaisonVecteurs3D/definition";
import { adaptateurEvaluationCombinaisonVecteurs3D64 } from "@src/entrainement/6e-4h/generateurs64/combinaisonVecteurs3D/exportEvaluation";
import * as G34 from "@src/entrainement/6e-4h/generateurs64/milieuSegment";
import { DEFINITION_MG } from "@src/entrainement/6e-4h/generateurs64/milieuSegment/definition";
import { adaptateurEvaluationMilieuSegment64 } from "@src/entrainement/6e-4h/generateurs64/milieuSegment/exportEvaluation";
// Originaux 5e (6h) (comparaison « copie = original » des familles inchangées).
import * as O131 from "@src/entrainement/5e-6h/generateurs56/coordonneesEspace";
import { adaptateurEvaluationCoordonneesEspace } from "@src/entrainement/5e-6h/generateurs56/coordonneesEspace/exportEvaluation";
import * as O134 from "@src/entrainement/5e-6h/generateurs56/sommeSolide";
import { adaptateurEvaluationSommeSolide } from "@src/entrainement/5e-6h/generateurs56/sommeSolide/exportEvaluation";
import * as O135 from "@src/entrainement/5e-6h/generateurs56/pointCube";
import { adaptateurEvaluationPointCube } from "@src/entrainement/5e-6h/generateurs56/pointCube/exportEvaluation";
import * as O141 from "@src/entrainement/5e-6h/generateurs56/parallelogrammeEspace";
import { adaptateurEvaluationParallelogrammeEspace } from "@src/entrainement/5e-6h/generateurs56/parallelogrammeEspace/exportEvaluation";
import * as O139 from "@src/entrainement/5e-6h/generateurs56/milieuGravite";
import { adaptateurEvaluationMilieuGravite } from "@src/entrainement/5e-6h/generateurs56/milieuGravite/exportEvaluation";

export type Rep = Record<string, string[]>;
export interface Original {
  id: string;
  adapt: AdaptateurFeuilleExercices<never>;
  variante: (id: string) => never;
  /** Familles dont le tirage est INCHANGÉ (même graine → même instance). */
  familles: string[];
}
export interface Gen<E> {
  id: string;
  def: DefinitionEcrans<E, string>;
  adapt: AdaptateurFeuilleExercices<E>;
  catalogue: { id: string }[];
  libre: () => E;
  variante: (id: string) => E;
  solveur: (e: E, style: number) => Rep;
  /** Familles attendues (et seulement elles). */
  familles: string[];
  famille: (e: E) => string;
  original?: Original;
}
export const signalements: string[] = [];
const signaler = (id: string, m: string) => signalements.push(`${id} : ${m}`);

type V = [number, number, number];
const vv = (p: { x: number; y: number; z: number }): V => [p.x, p.y, p.z];
const moins = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const plus = (a: V, b: V): V => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const fois = (a: V, k: number): V => [a[0] * k, a[1] * k, a[2] * k];
const n2 = (a: V) => a[0] ** 2 + a[1] ** 2 + a[2] ** 2;
const eq = (a: number, b: number) => Math.abs(a - b) < 1e-9;
export const eqV = (a: V, b: V) => eq(a[0], b[0]) && eq(a[1], b[1]) && eq(a[2], b[2]);

/** Écriture d'un nombre, de plusieurs façons (entier, fraction, décimal à virgule, « − » ou « - »). */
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
  return style % 2 === 0 ? `sqrt(${q})` : `√${q}`;
}
const trip = (a: V, s: number) => a.map((c) => ecrire(c, s));

/* ---------------- Solveurs ---------------- */
const S28 = (e: G28.ExerciceCE, s: number): Rep => {
  const P = (c: string): V => [e.pave.coin.x + (c[0] === "1" ? e.pave.dims[0] : 0), e.pave.coin.y + (c[1] === "1" ? e.pave.dims[1] : 0), e.pave.coin.z + (c[2] === "1" ? e.pave.dims[2] : 0)];
  const m = fois(plus(P(e.segment[0]), P(e.segment[1])), 0.5);
  if (e.famille === "origine" && e.distance[0] !== "000") signaler("64gen28", "origine : distance qui ne part pas de O");
  return { sommet: trip(P(e.cible), s), milieu: trip(m, s), distance: [racine(n2(moins(P(e.distance[1]), P(e.distance[0]))), s)] };
};
const S29 = (e: G29.ExerciceSS, s: number): Rep => {
  const P = (n: string) => vv(e.scene.points[n]);
  const R = moins(P(e.chemin[3]), P(e.chemin[0]));
  // Recalcul indépendant de l'expression ÉCRITE : somme des termes, signes compris.
  const somme = (n: number) => e.termes.slice(0, n).reduce((acc, [x, y], i) => plus(acc, fois(moins(P(y), P(x)), e.signes[i])), [0, 0, 0] as V);
  if (!eqV(somme(3), R)) signaler("64gen29", "somme des termes (signes compris) ≠ chemin");
  const moinsUn = e.signes.filter((x) => x === -1).length;
  if (e.famille === "difference" ? moinsUn !== 1 || e.signes[0] !== 1 : moinsUn !== 0) signaler("64gen29", `signes ${e.signes} pour ${e.famille}`);
  const rep = (d: V) => {
    const c: string[] = [];
    for (const x of "ABCDEFGH") for (const y of "ABCDEFGH") if (x !== y && eqV(moins(P(y), P(x)), d)) c.push(x + y);
    return c[s % c.length];
  };
  return { partielle: [rep(somme(2))], somme: [rep(somme(3))] };
};
const S30 = (e: G30.ExercicePC): Rep => {
  const P = (n: string) => vv(e.scene.points[n]);
  const X = P(e.depart);
  const [t1, t2] = e.termes;
  const a = plus(X, fois(moins(P(t1.rep[1]), P(t1.rep[0])), t1.coef));
  const m = plus(a, fois(moins(P(t2.rep[1]), P(t2.rep[0])), t2.coef));
  const nom = (q: V) => Object.keys(e.scene.points).find((n) => eqV(P(n), q));
  if (!nom(a) || !nom(m)) signaler("64gen30", "point atteint non nommé");
  return { premier: [nom(a) ?? "?"], point: [nom(m) ?? "?"] };
};
const S31 = (e: G31.ExercicePG, s: number): Rep => {
  const A = vv(e.A), B = vv(e.B), C = vv(e.C), D = vv(e.D);
  if (e.famille === "verifier") return { ab: trip(moins(B, A), s), dc: trip(moins(C, D), s), verdict: [eqV(moins(B, A), moins(C, D)) ? "oui" : "non"] };
  const DD = plus(A, moins(C, B));
  const ab = n2(moins(B, A)), ad = n2(moins(DD, A)), ac = n2(moins(C, A)), bd = n2(moins(DD, B));
  const n = ab === ad && ac === bd ? "carre" : ab === ad ? "losange" : ac === bd ? "rectangle" : "quelconque";
  return { d: trip(DD, s), cotes: [`${ab}`, `${ad}`], diagonales: [`${ac}`, `${bd}`], nature: [n] };
};
const S32 = (e: G32.ExercicePR, s: number): Rep => {
  const A = vv(e.A), B = vv(e.B), C = vv(e.C);
  const pt = (n: string) => (n === "A" ? A : n === "B" ? B : C);
  const w = moins(pt(e.noms.v2), pt(e.noms.v1));
  return { vecteur: trip(w, s), multiple: trip(fois(w, e.k), s), point: trip(plus(pt(e.noms.depart), fois(w, e.k)), s) };
};
const S33 = (e: G33.ExerciceCV, s: number): Rep => {
  const u = moins(vv(e.B), vv(e.A)), v = moins(vv(e.D), vv(e.C));
  return { u: trip(u, s), v: trip(v, s), combinaison: trip(plus(fois(u, e.coefs[0]), fois(v, e.coefs[1])), s) };
};
const S34 = (e: G34.ExerciceMG, s: number): Rep => {
  const A = vv(e.A), B = vv(e.B);
  const M = fois(plus(A, B), 0.5);
  if (e.famille === "milieu") return { milieu: trip(M, s) };
  return { am: trip(moins(M, A), s), b: trip(B, s) };
};

export const GENS: Gen<never>[] = [
  { id: "64gen28", def: DEFINITION_CE, adapt: adaptateurEvaluationCoordonneesEspace64, catalogue: G28.CATALOGUE_VARIANTES, libre: G28.genererExerciceCE, variante: G28.construireAvecVarianteId, solveur: S28, familles: ["origine", "decale"], famille: (e: G28.ExerciceCE) => e.famille, original: { id: "56gen131", adapt: adaptateurEvaluationCoordonneesEspace, variante: O131.construireAvecVarianteId, familles: ["origine", "decale"] } },
  { id: "64gen29", def: DEFINITION_SS, adapt: adaptateurEvaluationSommeSolide64, catalogue: G29.CATALOGUE_VARIANTES, libre: G29.genererExerciceSS, variante: G29.construireAvecVarianteId, solveur: S29, familles: ["somme", "difference"], famille: (e: G29.ExerciceSS) => e.famille, original: { id: "56gen134", adapt: adaptateurEvaluationSommeSolide, variante: O134.construireAvecVarianteId, familles: ["somme"] } },
  { id: "64gen30", def: DEFINITION_PC, adapt: adaptateurEvaluationPointCube64, catalogue: G30.CATALOGUE_VARIANTES, libre: G30.genererExercicePC, variante: G30.construireAvecVarianteId, solveur: S30, familles: ["demi", "entiers"], famille: (e: G30.ExercicePC) => e.variante, original: { id: "56gen135", adapt: adaptateurEvaluationPointCube, variante: O135.construireAvecVarianteId, familles: ["demi", "entiers"] } },
  { id: "64gen31", def: DEFINITION_PG, adapt: adaptateurEvaluationParallelogrammeEspace64, catalogue: G31.CATALOGUE_VARIANTES, libre: G31.genererExercicePG, variante: G31.construireAvecVarianteId, solveur: S31, familles: ["verifier", "nature"], famille: (e: G31.ExercicePG) => e.famille, original: { id: "56gen141", adapt: adaptateurEvaluationParallelogrammeEspace, variante: O141.construireAvecVarianteId, familles: ["verifier", "nature"] } },
  { id: "64gen32", def: DEFINITION_PR, adapt: adaptateurEvaluationPointRelation64, catalogue: G32.CATALOGUE_VARIANTES, libre: G32.genererExercicePR, variante: G32.construireAvecVarianteId, solveur: S32, familles: ["relation"], famille: (e: G32.ExercicePR) => e.famille },
  { id: "64gen33", def: DEFINITION_CV, adapt: adaptateurEvaluationCombinaisonVecteurs3D64, catalogue: G33.CATALOGUE_VARIANTES, libre: G33.genererExerciceCV, variante: G33.construireAvecVarianteId, solveur: S33, familles: ["points"], famille: (e: G33.ExerciceCV) => e.famille },
  { id: "64gen34", def: DEFINITION_MG, adapt: adaptateurEvaluationMilieuSegment64, catalogue: G34.CATALOGUE_VARIANTES, libre: G34.genererExerciceMG, variante: G34.construireAvecVarianteId, solveur: S34, familles: ["milieu", "extremite"], famille: (e: G34.ExerciceMG) => e.famille, original: { id: "56gen139", adapt: adaptateurEvaluationMilieuGravite, variante: O139.construireAvecVarianteId, familles: ["milieu", "extremite"] } },
] as unknown as Gen<never>[];
