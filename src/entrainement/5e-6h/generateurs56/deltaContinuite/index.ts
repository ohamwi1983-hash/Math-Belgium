import { entre, melanger, nonNul, parmi } from "../communRbarre56";
import { divF, fr56, valF } from "../../commun56/fraction56";
import type { Fr56 } from "../../commun56/fraction56";

/**
 * `56gen80` — « Trouver δ pour ε » (5e (6h), « Continuité », point 2 `critere-epsilon-delta` ; manuel : synthèse 2 —
 * 2x + 3 en 4, δ = ε ⁄ 2 —, critère 5.2, exercice 6). Copie adaptée de `epsilonDelta` (56gen68, « Limites et
 * asymptotes ») : même déroulé (définition, constante de l'écart, δ pour une marge numérique, δ en fonction de ε), mais
 * le critère de CONTINUITÉ (|f(x) − f(a)| < ε, x dans le domaine) et les fonctions de l'exercice 6.
 * - `affine` : f(x) = mx + p en a ; |f(x) − f(a)| = |m|·|x − a| ; δ = ε ⁄ |m| (ex. 6 a, c ; synthèse 2).
 * - `constante` : f(x) = c ; |f(x) − f(a)| = 0 = 0·|x − a| ; TOUT δ > 0 convient (ex. 6 d).
 * - `carre` : f(x) = x² + p en a ≠ 0 ; si |x − a| < 1, |x + a| < 2|a| + 1, d'où δ = min(1 ; ε ⁄ (2|a| + 1)) (ex. 6 b).
 *   Tout δ strictement positif au plus égal à √(a² + ε) − |a| (le plus grand δ qui convient) est juste.
 * TOUT δ qui convient est accepté : on vérifie, on ne compare pas à une seule valeur.
 */

export type VarianteDC = "affine" | "constante" | "carre";

export interface EnonceDef {
  id: string;
  latex: string;
}

export interface ExerciceDC {
  variante: VarianteDC;
  a: number;
  /** f(a). */
  b: number;
  /** affine : pente m, ordonnée p ; constante : p = c ; carre : f(x) = x² + p. */
  m: number;
  p: number;
  /** Constante de l'écart : |m|, 0, ou 2|a| + 1 (majorant de |x + a| quand |x − a| < 1). */
  k: number;
  marge: Fr56;
  /** δ proposé par le cours pour la marge (affine : ε ⁄ |m| ; carre : min(1 ; ε ⁄ k) ; constante : 1). */
  seuil: Fr56;
  options: EnonceDef[];
}

export const MARGES_EPS: Fr56[] = [fr56(1, 100), fr56(1, 20), fr56(1, 1000), fr56(1, 50), fr56(1, 10), fr56(1, 500)];

const xMoinsA = (a: number) => (a === 0 ? "x" : a > 0 ? `x-${a}` : `x+${-a}`);
const fMoinsB = (b: number) => (b === 0 ? "f(x)" : b > 0 ? `f(x)-${b}` : `f(x)+${-b}`);

function optionsDefinition(a: number, b: number): EnonceDef[] {
  const IMP = "\\ \\Longrightarrow\\ ";
  const d = `|${xMoinsA(a)}|<\\delta`;
  const ec = `|${fMoinsB(b)}|<\\varepsilon`;
  const pourX = "\\forall x\\in\\operatorname{dom}f";
  return melanger([
    { id: "bonne", latex: `\\forall\\varepsilon>0,\\ \\exists\\delta>0,\\ ${pourX} :\\ ${d}${IMP}${ec}` },
    { id: "quantif", latex: `\\exists\\varepsilon>0,\\ \\forall\\delta>0,\\ ${pourX} :\\ ${d}${IMP}${ec}` },
    { id: "roles", latex: `\\forall\\delta>0,\\ \\exists\\varepsilon>0,\\ ${pourX} :\\ ${d}${IMP}${ec}` },
    { id: "implication", latex: `\\forall\\varepsilon>0,\\ \\exists\\delta>0,\\ ${pourX} :\\ ${ec}${IMP}${d}` },
  ]);
}

function construire(variante: VarianteDC): ExerciceDC {
  const marge = parmi(MARGES_EPS);
  if (variante === "affine") {
    const m = parmi([2, 3, 4, 5, 10]) * (Math.random() < 0.5 ? -1 : 1);
    const a = entre(-3, 5);
    const p = entre(-6, 6);
    const b = m * a + p;
    return { variante, a, b, m, p, k: Math.abs(m), marge, seuil: divF(marge, fr56(Math.abs(m))), options: optionsDefinition(a, b) };
  }
  if (variante === "constante") {
    const c = nonNul(9);
    const a = entre(-4, 4);
    return { variante, a, b: c, m: 0, p: c, k: 0, marge, seuil: fr56(1), options: optionsDefinition(a, c) };
  }
  const a = nonNul(3);
  const p = entre(-3, 3);
  const k = 2 * Math.abs(a) + 1;
  const b = a * a + p;
  return { variante, a, b, m: 0, p, k, marge, seuil: divF(marge, fr56(k)), options: optionsDefinition(a, b) };
}

export const CATALOGUE_VARIANTES: { id: VarianteDC; label: string }[] = [
  { id: "affine", label: "Fonction affine : δ = ε ⁄ |m|" },
  { id: "constante", label: "Fonction constante : tout δ convient" },
  { id: "carre", label: "x² + p : δ = min(1 ; ε ⁄ (2|a| + 1))" },
];

export function construireAvecVarianteId(id: string): ExerciceDC {
  return construire((CATALOGUE_VARIANTES.find((c) => c.id === id)?.id ?? "affine") as VarianteDC);
}

export function genererExerciceDC(): ExerciceDC {
  return construireAvecVarianteId(parmi(CATALOGUE_VARIANTES).id);
}

export function evaluerF(e: ExerciceDC, x: number): number {
  if (e.variante === "affine") return e.m * x + e.p;
  if (e.variante === "constante") return e.p;
  return x * x + e.p;
}

/** Plus grand δ qui convient pour une marge (Infinity pour une constante). */
export function deltaMax(e: ExerciceDC, marge: number): number {
  if (e.variante === "affine") return marge / e.k;
  if (e.variante === "constante") return Infinity;
  return Math.sqrt(e.a * e.a + marge) - Math.abs(e.a);
}

/** Le δ proposé convient-il pour cette marge ? */
export function convient(e: ExerciceDC, marge: number, v: number): boolean {
  if (!Number.isFinite(v) || v <= 0) return false;
  return v <= deltaMax(e, marge) * (1 + 1e-9);
}

export const seuilVal = (e: ExerciceDC): number => valF(e.seuil);
