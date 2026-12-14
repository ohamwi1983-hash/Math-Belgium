/**
 * `56gen172` — « Solution unique ou non ? Ensembles de solutions possibles » (5e (6h), « Géométrie analytique de
 * l'espace » ; manuel : exercice 6 « répondre le plus rapidement possible et avec un minimum de calculs », exercice 5
 * « ces ensembles peuvent-ils être des ensembles de solutions ? », synthèses 20, 23, 25). NOUVEAU (chantier
 * GÉNÉRATEURS B, 14/12/2026).
 *
 * DÉCOMPOSITION
 * - Raisonnement (`systeme`) : regarder le système AVANT de calculer : deux équations au même membre de gauche et aux
 *   seconds membres différents ⇒ impossible ; moins d'équations que d'inconnues ⇒ jamais de solution unique ; une
 *   équation multiple d'une autre ou « 0 = 0 » ⇒ il reste deux équations utiles ; sinon calculer |A| : ≠ 0 ⇔ solution
 *   unique (système de Cramer).
 * - Raisonnement (`ensemble`) : l'ensemble des solutions d'un système linéaire à trois inconnues est ∅, un point, une
 *   droite, un plan ou ℝ³ ; s'il contient deux points distincts, il contient toute la droite qui les joint (P + t(Q − P)
 *   est encore solution) ; un point ajouté à un plan (une droite) ne change rien s'il en fait déjà partie.
 * - Pièges : « 3 équations, 3 inconnues ⇒ unique » ; |A| = 0 conclu « impossible » ; ensemble à deux points jugé
 *   possible ; plan ∪ point du plan jugé impossible ; ensemble de nombres pris pour un ensemble de triplets.
 * - Écrans : 2 dans les deux familles (verdict — choix —, puis justification — choix).
 * - Aides : 1) la propriété ; 2) ce qu'il faut regarder dans l'instance (lignes à comparer, |A| à calculer, point à
 *   remplacer dans la paramétrisation), jamais le verdict.
 * - Vérification : choix (une tentative), jugés ✗ ⁄ ✓.
 */
import type { Mat } from "../communSystemes";
import { det, ent, entNonNul, parmi, selonPoids } from "../communSystemes";

export type FamilleSU = "systeme" | "ensemble";
export const CATALOGUE_VARIANTES: { id: FamilleSU; label: string }[] = [
  { id: "systeme", label: "Solution unique ou non, avec un minimum de calculs" },
  { id: "ensemble", label: "Cet ensemble peut-il être l'ensemble des solutions ?" },
];

export type CasSysteme = "memeGauche" | "deuxEquations" | "multiple" | "zero" | "detNonNul" | "detNul";
export type CasEnsemble = "point" | "vide" | "espace" | "droite" | "plan" | "planPoint" | "deuxPoints" | "nombres" | "deuxDroites" | "droitePointHors" | "planPointHors";
export const POSSIBLES: CasEnsemble[] = ["point", "vide", "espace", "droite", "plan", "planPoint"];

/** Affine c + aλ + bμ, une par coordonnée. */
export interface Aff {
  c: number;
  a: number;
  b: number;
}
export interface ExerciceSU {
  famille: FamilleSU;
  cas: CasSysteme | CasEnsemble;
  A: Mat;
  b: number[];
  /** ensemble : morceaux (chacun : 3 affines en λ, μ ; ou une liste de nombres). */
  morceaux: Aff[][];
  nombres: number[];
}

const L = () => [entNonNul(-6, 6), ent(-6, 6), entNonNul(-6, 6)];
const vide: Omit<ExerciceSU, "famille" | "cas"> = { A: [], b: [], morceaux: [], nombres: [] };
const pt = (p: number[]): Aff[] => p.map((c) => ({ c, a: 0, b: 0 }));
const droite = (p: number[], u: number[]): Aff[] => p.map((c, i) => ({ c, a: u[i], b: 0 }));
const plan = (p: number[], u: number[], v: number[]): Aff[] => p.map((c, i) => ({ c, a: u[i], b: v[i] }));
const p3 = (m = 6) => [ent(-m, m), ent(-m, m), ent(-m, m)];
const vNonNul = () => {
  for (;;) {
    const v = p3(3);
    if (v.filter((x) => x === 0).length <= 1) return v;
  }
};

function systeme(): ExerciceSU {
  const cas = selonPoids<CasSysteme>(["memeGauche", "deuxEquations", "multiple", "zero", "detNonNul", "detNul"], [14, 14, 14, 10, 32, 16]);
  for (;;) {
    const l1 = L();
    const l2 = L();
    const l3 = L();
    let A: Mat = [l1, l2, l3];
    let b = [ent(-9, 9), ent(-9, 9), ent(-9, 9)];
    if (cas === "memeGauche") {
      const [i, j] = parmi([[0, 1], [1, 2], [0, 2]]);
      A[j] = [...A[i]];
      b[j] = b[i] + entNonNul(-6, 6);
    } else if (cas === "deuxEquations") {
      A = [l1, l2];
      b = b.slice(0, 2);
    } else if (cas === "multiple") {
      const [i, j] = parmi([[0, 1], [1, 2], [0, 2], [1, 0]]);
      const k = parmi([-4, -3, 3, 4, 6, 12]);
      A[j] = A[i].map((x) => k * x);
      b[j] = k * b[i];
    } else if (cas === "zero") {
      const i = ent(0, 2);
      A[i] = [0, 0, 0];
      b[i] = 0;
    } else if (cas === "detNul") {
      const p = parmi([-2, -1, 1, 2]);
      const q = parmi([-2, -1, 1, 2]);
      A[2] = A[0].map((x, k) => p * x + q * A[1][k]);
      b[2] = ent(-9, 9);
      if (A[2].some((x) => x === 0 || Math.abs(x) > 12)) continue;
    }
    if (A.length === 3) {
      const d = det(A);
      if (cas === "detNonNul" && (d === 0 || Math.abs(d) > 200)) continue;
      // Hors des cas voulus, aucune « évidence » : pas deux lignes proportionnelles.
      if (cas === "detNonNul" || cas === "detNul") {
        const prop = (u: number[], v: number[]) => u.every((x, k) => x * v[0] === v[k] * u[0]);
        if (prop(A[0], A[1]) || prop(A[0], A[2]) || prop(A[1], A[2])) continue;
      }
    }
    return { ...vide, famille: "systeme", cas, A, b };
  }
}

function ensemble(): ExerciceSU {
  const possible = Math.random() < 0.5;
  const cas: CasEnsemble = possible ? selonPoids<CasEnsemble>(POSSIBLES, [16, 10, 8, 22, 18, 26]) : selonPoids<CasEnsemble>(["deuxPoints", "nombres", "deuxDroites", "droitePointHors", "planPointHors"], [26, 12, 20, 20, 22]);
  const P = p3();
  const u = vNonNul();
  const v = vNonNul();
  const colin = (x: number[], y: number[]) => x[0] * y[1] === x[1] * y[0] && x[0] * y[2] === x[2] * y[0] && x[1] * y[2] === x[2] * y[1];
  if (colin(u, v)) return ensemble();
  const surPlan = () => {
    const l = ent(-2, 2);
    const m = entNonNul(-2, 2);
    return P.map((c, i) => c + l * u[i] + m * v[i]);
  };
  const horsPlan = () => {
    const Q = surPlan();
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    // Décalage hors du plan : le long d'un axe dont la composante normale est non nulle.
    const k = n.findIndex((x) => x !== 0);
    Q[k] += entNonNul(-3, 3);
    return Q;
  };
  const base = { ...vide, famille: "ensemble" as const, cas };
  switch (cas) {
    case "point":
      return { ...base, morceaux: [pt(P)] };
    case "vide":
    case "espace":
      return base;
    case "droite":
      return { ...base, morceaux: [droite(P, u)] };
    case "plan":
      return { ...base, morceaux: [plan(P, u, v)] };
    case "planPoint":
      return { ...base, morceaux: [plan(P, u, v), pt(surPlan())] };
    case "planPointHors":
      return { ...base, morceaux: [plan(P, u, v), pt(horsPlan())] };
    case "deuxPoints": {
      const Q = P.map((c, i) => c + u[i]);
      return { ...base, morceaux: [pt(P), pt(Q)] };
    }
    case "nombres":
      return { ...base, nombres: P.map((x, i) => (x === 0 ? i + 2 : x)) };
    case "deuxDroites": {
      // Deux droites distinctes : même direction décalée, ou directions différentes.
      const Q = horsPlan();
      return { ...base, morceaux: [droite(P, u), droite(Q, Math.random() < 0.5 ? u : v)] };
    }
    case "droitePointHors": {
      const Q = P.map((c, i) => c + v[i]);
      return { ...base, morceaux: [droite(P, u), pt(Q)] };
    }
  }
}

export function construire(f: FamilleSU): ExerciceSU {
  return f === "systeme" ? systeme() : ensemble();
}
export const construireAvecVarianteId = (id: string): ExerciceSU => construire((CATALOGUE_VARIANTES.find((c) => c.id === id)?.id ?? "systeme") as FamilleSU);
export const genererExerciceSU = (): ExerciceSU => construire(selonPoids<FamilleSU>(["systeme", "ensemble"], [55, 45]));
export const estUnique = (e: ExerciceSU) => e.cas === "detNonNul";
export const estPossible = (e: ExerciceSU) => POSSIBLES.includes(e.cas as CasEnsemble);
