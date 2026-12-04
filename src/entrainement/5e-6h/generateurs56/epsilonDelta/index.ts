import { entre, melanger, nonNul, parmi } from "../communRbarre56";
import { divF, fr56, valF } from "../../commun56/fraction56";
import type { Fr56 } from "../../commun56/fraction56";

/**
 * `56gen68` — « Définition ε–δ : trouver δ pour un ε donné » (5e (6h), « Limites et asymptotes », point 5
 * `definition-formelle` ; manuel exploration 11, synthèse 10 (déf. 4.11 à 4.15), exercice 6). Couche A :
 * types et générateur (`Math.random()` seul, pour `?code=`).
 * - `affine` : f(x) = mx + p en a, b = f(a) ; |f(x) − b| = |m|·|x − a| ; δ = ε ⁄ |m|.
 * - `oscillante` : f(x) = b + k(x − a)·sin(1 ⁄ (x − a)) (ou cos), comme l'exploration 11 ; |f(x) − b| ≤ |k|·|x − a|.
 * - `infinie` : f(x) = c ⁄ (x − a) en a⁻ ou a⁺ (limite ±∞) ; |f(x)| = |c| ⁄ |x − a| ; δ = |c| ⁄ B.
 * - `infini` : f(x) = b + c ⁄ x en +∞ ou −∞ ; |f(x) − b| = |c| ⁄ |x| ; r = |c| ⁄ ε.
 * Écrans : la définition (choix parmi quatre énoncés), la constante k de l'écart, un δ (ou r) pour une marge
 * numérique, puis δ (ou r) en fonction de ε (ou de B). TOUT δ ≤ δ_max (tout r ≥ r_min) strictement positif
 * est juste : on vérifie, on ne compare pas à une seule valeur.
 */

export type VarianteED = "affine" | "oscillante" | "infinie" | "infini";
export type IdVarianteED = VarianteED;

export interface EnonceDef {
  id: string;
  latex: string;
}

export interface ExerciceED {
  variante: VarianteED;
  /** Point a (affine, oscillante, infinie) ; côté : a⁻ (−1), a⁺ (+1) pour `infinie`, ±∞ pour `infini`. */
  a: number;
  cote: -1 | 0 | 1;
  /** Limite b (affine, oscillante, infini). */
  b: number;
  /** affine : pente m et ordonnée p ; oscillante : coefficient k ; infinie, infini : numérateur c. */
  m: number;
  p: number;
  trig: "sin" | "cos";
  /** Constante de l'écart (|m|, |k| ou |c|). */
  k: number;
  /** Marge numérique ε (ou B pour `infinie`). */
  marge: Fr56;
  /** δ_max = ε ⁄ k (B : k ⁄ B) ; pour `infini`, r_min = k ⁄ ε. */
  seuil: Fr56;
  options: EnonceDef[];
  cleCollecteur: string;
}

export const MARGES_EPS: Fr56[] = [fr56(1, 100), fr56(1, 20), fr56(1, 1000), fr56(1, 50), fr56(1, 10), fr56(1, 500)];
export const MARGES_B: Fr56[] = [fr56(100), fr56(1000), fr56(500), fr56(10000)];

/** Signe de la limite infinie de `infinie` (+1 : +∞). */
export const signeInfini = (e: ExerciceED): number => Math.sign(e.m) * e.cote;

/* --- énoncés de la définition (les trois faux : quantificateurs échangés, rôles échangés, sens) ------- */

const xMoinsA = (a: number) => (a === 0 ? "x" : a > 0 ? `x-${a}` : `x+${-a}`);
const fMoinsB = (b: number) => (b === 0 ? "f(x)" : b > 0 ? `f(x)-${b}` : `f(x)+${-b}`);

function optionsDefinition(e: Omit<ExerciceED, "options" | "cleCollecteur">): EnonceDef[] {
  const IMP = "\\ \\Longrightarrow\\ ";
  if (e.variante === "infinie") {
    const s = signeInfini(e as ExerciceED);
    const cond = e.cote < 0 ? `${e.a}-\\delta<x<${e.a}` : `${e.a}<x<${e.a}+\\delta`;
    const concl = s > 0 ? "f(x)>B" : "f(x)<-B";
    const fausse = s > 0 ? "f(x)<B" : "f(x)>-B";
    return melanger([
      { id: "bonne", latex: `\\forall B>0,\\ \\exists\\delta>0:\\ ${cond}${IMP}${concl}` },
      { id: "quantif", latex: `\\exists B>0,\\ \\forall\\delta>0:\\ ${cond}${IMP}${concl}` },
      { id: "sens", latex: `\\forall B>0,\\ \\exists\\delta>0:\\ ${cond}${IMP}${fausse}` },
      { id: "deuxCotes", latex: `\\forall B>0,\\ \\exists\\delta>0:\\ 0<|${xMoinsA(e.a)}|<\\delta${IMP}${concl}` },
    ]);
  }
  if (e.variante === "infini") {
    const cond = e.cote > 0 ? "x>r" : "x<-r";
    const fausse = e.cote > 0 ? "x<r" : "x>-r";
    const ecart = `|${fMoinsB(e.b)}|`;
    return melanger([
      { id: "bonne", latex: `\\forall\\varepsilon>0,\\ \\exists r>0:\\ ${cond}${IMP}${ecart}<\\varepsilon` },
      { id: "quantif", latex: `\\exists\\varepsilon>0,\\ \\forall r>0:\\ ${cond}${IMP}${ecart}<\\varepsilon` },
      { id: "sensX", latex: `\\forall\\varepsilon>0,\\ \\exists r>0:\\ ${fausse}${IMP}${ecart}<\\varepsilon` },
      { id: "ecart", latex: `\\forall\\varepsilon>0,\\ \\exists r>0:\\ ${cond}${IMP}${ecart}>\\varepsilon` },
    ]);
  }
  const d = `|${xMoinsA(e.a)}|<\\delta`;
  const ec = `|${fMoinsB(e.b)}|<\\varepsilon`;
  return melanger([
    { id: "bonne", latex: `\\forall\\varepsilon>0,\\ \\exists\\delta>0:\\ ${d}${IMP}${ec}` },
    { id: "quantif", latex: `\\exists\\varepsilon>0,\\ \\forall\\delta>0:\\ ${d}${IMP}${ec}` },
    { id: "roles", latex: `\\forall\\delta>0,\\ \\exists\\varepsilon>0:\\ ${d}${IMP}${ec}` },
    { id: "implication", latex: `\\forall\\varepsilon>0,\\ \\exists\\delta>0:\\ ${ec}${IMP}${d}` },
  ]);
}

/* --- tirage ----------------------------------------------------------------------------------- */

function construire(variante: VarianteED): ExerciceED {
  const trig = Math.random() < 0.5 ? "sin" : "cos";
  let base: Omit<ExerciceED, "options" | "cleCollecteur">;
  if (variante === "affine") {
    const m = parmi([2, 3, 4, 5, 10]) * (Math.random() < 0.5 ? -1 : 1);
    const a = entre(-3, 3);
    const p = entre(-6, 6);
    const marge = parmi(MARGES_EPS);
    base = { variante, a, cote: 0, b: m * a + p, m, p, trig, k: Math.abs(m), marge, seuil: divF(marge, fr56(Math.abs(m))) };
  } else if (variante === "oscillante") {
    const m = nonNul(5);
    const k = Math.abs(m) === 1 ? 2 : Math.abs(m);
    const ms = Math.sign(m) * k;
    const marge = parmi(MARGES_EPS);
    base = { variante, a: entre(-3, 3), cote: 0, b: entre(-5, 5), m: ms, p: 0, trig, k, marge, seuil: divF(marge, fr56(k)) };
  } else if (variante === "infinie") {
    const c = parmi([1, 2, 3, 4, 5, 8]) * (Math.random() < 0.5 ? -1 : 1);
    const marge = parmi(MARGES_B);
    base = { variante, a: entre(-4, 4), cote: Math.random() < 0.5 ? -1 : 1, b: 0, m: c, p: 0, trig, k: Math.abs(c), marge, seuil: divF(fr56(Math.abs(c)), marge) };
  } else {
    const c = nonNul(9);
    const marge = parmi(MARGES_EPS);
    base = { variante, a: 0, cote: Math.random() < 0.5 ? -1 : 1, b: entre(-5, 5), m: c, p: 0, trig, k: Math.abs(c), marge, seuil: divF(fr56(Math.abs(c)), marge) };
  }
  const cle = variante === "infinie" ? `infinie/${base.cote < 0 ? "gauche" : "droite"}/${signeInfini(base as ExerciceED) > 0 ? "plus" : "moins"}` : variante === "infini" ? `infini/${base.cote > 0 ? "plus" : "moins"}` : `${variante}/k${base.k}`;
  return { ...base, options: optionsDefinition(base), cleCollecteur: cle };
}

export const CATALOGUE_VARIANTES: { id: IdVarianteED; label: string }[] = [
  { id: "affine", label: "Fonction affine en un réel : δ = ε ⁄ |m|" },
  { id: "oscillante", label: "Fonction qui oscille (comme l'exploration 11)" },
  { id: "infinie", label: "Limite infinie en a⁻ ou a⁺ : δ en fonction de B" },
  { id: "infini", label: "Limite en +∞ ou −∞ : r en fonction de ε" },
];

export function construireAvecVarianteId(id: IdVarianteED): ExerciceED {
  return construire(id);
}

export function genererExerciceED(): ExerciceED {
  return construireAvecVarianteId(parmi(CATALOGUE_VARIANTES).id);
}

/* --- valeurs ---------------------------------------------------------------------------------- */

export function evaluerF(e: ExerciceED, x: number): number {
  const T = e.trig === "sin" ? Math.sin : Math.cos;
  switch (e.variante) {
    case "affine":
      return e.m * x + e.p;
    case "oscillante":
      return e.b + e.m * (x - e.a) * T(1 / (x - e.a));
    case "infinie":
      return e.m / (x - e.a);
    case "infini":
      return e.b + e.m / x;
  }
}

/** δ_max (ou r_min) pour une marge quelconque (contrôle de la formule). */
export function seuilPour(e: ExerciceED, marge: number): number {
  if (e.variante === "infinie" || e.variante === "infini") return e.k / marge;
  return marge / e.k;
}
/** Le δ (ou r) proposé convient-il pour cette marge ? */
export function convient(e: ExerciceED, marge: number, v: number): boolean {
  if (!Number.isFinite(v) || v <= 0) return false;
  const s = seuilPour(e, marge);
  return e.variante === "infini" ? v >= s * (1 - 1e-9) : v <= s * (1 + 1e-9);
}
export const seuilVal = (e: ExerciceED): number => valF(e.seuil);
