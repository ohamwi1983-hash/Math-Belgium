import type { Fr56, Valeur } from "../communLimitesCalcul/outils";
import { addF, entre, fr56, infini, melanger, parmi, pileOuFace, valEnt, valFr } from "../communLimitesCalcul/outils";

/**
 * `56gen74` — « Asymptotes d'une fonction irrationnelle » (5e (6h), « Limites et asymptotes », point 13
 * `asymptotes-irrationnelles` ; manuel : synthèse 22, exercices 19 série 2 et 20). Couche A : types et générateur
 * (`Math.random()` seul, pour `?code=`).
 *
 * Variantes :
 * - `affineRacine` : f(x) = αx + β + s√(c²x² + dx + e). En +∞, √(…) ≈ cx + d/(2c) ; en −∞, √(…) ≈ −cx − d/(2c)
 *   (|x| = −x). Coefficient de x : α + sc en +∞, α − sc en −∞ ; nul → asymptote horizontale, sinon oblique
 *   y = mx + p (Cauchy). Sept fois sur dix, une AH d'un côté et une AO de l'autre (synthèse 22, exemple 2) ; sinon
 *   deux AO de pentes différentes. Domaine ℝ (Δ < 0) ou ]−∞ ; r₁] ∪ [r₂ ; +∞[.
 * - `quotientRacine` : f(x) = (αx + β)/√(x² − k²) ou (αx + √(x² + e))/√(x² − k²) (synthèse 22, exemple 3) : AV x = k
 *   (à droite) et x = −k (à gauche), numérateur jamais nul en ±k (pas de « 0 ⁄ 0 » fantôme) ; AH différentes en +∞ et −∞.
 */

export type VarianteIrrationnelle = "affineRacine" | "quotientRacine";

export interface CoteAsymptote {
  /** Coefficient de x (0 : asymptote horizontale). */
  m: number;
  /** Ordonnée à l'origine de l'asymptote (AH : sa hauteur). */
  p: Fr56;
  /** Limite de f de ce côté. */
  limite: Valeur;
}

export interface ExerciceAffineRacine {
  variante: "affineRacine";
  alpha: number;
  beta: number;
  s: 1 | -1;
  c: number;
  d: number;
  e: number;
  /** Racines du radicande (p₁/c, p₂/c) ou `null` (Δ < 0, domaine ℝ). */
  racines: [Fr56, Fr56] | null;
  /** Ordre (tiré) des options du choix « domaine ». */
  ordre: string[];
  plus: CoteAsymptote;
  moins: CoteAsymptote;
}

export interface ExerciceQuotientRacine {
  variante: "quotientRacine";
  forme: "affine" | "racine";
  alpha: number;
  beta: number;
  e: number;
  k: number;
  /** Limites en k⁺ et (−k)⁻. */
  limK: Valeur;
  limMoinsK: Valeur;
  /** Valeur du numérateur en k et en −k (signe). */
  numK: number;
  numMoinsK: number;
  ahPlus: Fr56;
  ahMoins: Fr56;
  ordre: string[];
}

export type ExerciceIrrationnelle = ExerciceAffineRacine | ExerciceQuotientRacine;

export const CATALOGUE_VARIANTES: { id: VarianteIrrationnelle; label: string }[] = [
  { id: "affineRacine", label: "αx + β + √(c²x² + dx + e) : AH ou AO, différentes en +∞ et −∞" },
  { id: "quotientRacine", label: "Quotient avec √(x² − k²) au dénominateur : AV d'un seul côté, deux AH" },
];

function cote(m: number, p: Fr56, sens: 1 | -1): CoteAsymptote {
  return { m, p, limite: m === 0 ? valFr(p) : infini(Math.sign(m) * sens) };
}

function construireAffineRacine(): ExerciceAffineRacine {
  for (;;) {
    const c = entre(1, 3);
    const s: 1 | -1 = pileOuFace() ? 1 : -1;
    let alpha: number;
    if (Math.random() < 0.7) alpha = pileOuFace() ? -s * c : s * c;
    else {
      alpha = entre(-3, 3);
      if (Math.abs(alpha) === c) continue;
    }
    const beta = entre(-5, 5);
    let d: number;
    let e: number;
    let racines: [Fr56, Fr56] | null = null;
    if (Math.random() < 0.6) {
      const p1 = entre(-4, 3);
      const p2 = entre(p1 + 1, 4);
      d = -c * (p1 + p2);
      e = p1 * p2;
      racines = [fr56(p1, c), fr56(p2, c)];
    } else {
      const delta = entre(-4, 4);
      d = c * delta;
      e = Math.floor((delta * delta) / 4) + entre(1, 5);
    }
    if (d === 0 && beta === 0 && alpha === 0) continue;
    const demi = fr56(d, 2 * c);
    const plus = cote(alpha + s * c, addF(fr56(beta), fr56(s * demi.n, demi.d)), 1);
    const moins = cote(alpha - s * c, addF(fr56(beta), fr56(-s * demi.n, demi.d)), -1);
    return { variante: "affineRacine", alpha, beta, s, c, d, e, racines, plus, moins, ordre: melanger(racines ? ["bonne", "entre", "ouvert", "R"] : ["bonne", "positifs", "strict"]) };
  }
}

function construireQuotientRacine(): ExerciceQuotientRacine {
  for (;;) {
    const forme = pileOuFace() ? "affine" : "racine";
    const k = entre(1, 3);
    const alpha = forme === "affine" ? parmi([1, 2, 3, -1, -2, -3]) : parmi([1, 2, -1, -2]);
    const beta = forme === "affine" ? entre(-6, 6) : 0;
    const e = forme === "racine" ? entre(1, 8) : 0;
    const num = (x: number) => (forme === "affine" ? alpha * x + beta : alpha * x + Math.sqrt(x * x + e));
    const numK = num(k);
    const numMoinsK = num(-k);
    if (Math.abs(numK) < 1e-9 || Math.abs(numMoinsK) < 1e-9) continue;
    const ahPlus = forme === "affine" ? fr56(alpha) : fr56(alpha + 1);
    const ahMoins = forme === "affine" ? fr56(-alpha) : fr56(1 - alpha);
    return { variante: "quotientRacine", forme, alpha, beta, e, k, limK: infini(numK), limMoinsK: infini(numMoinsK), numK, numMoinsK, ahPlus, ahMoins, ordre: melanger(["bonne", "ferme", "entre", "prive"]) };
  }
}

export function construireAvecVarianteId(id: string): ExerciceIrrationnelle {
  return (CATALOGUE_VARIANTES.find((c) => c.id === id)?.id ?? "affineRacine") === "affineRacine" ? construireAffineRacine() : construireQuotientRacine();
}

export function genererExerciceIrrationnelle(): ExerciceIrrationnelle {
  return construireAvecVarianteId(parmi(CATALOGUE_VARIANTES).id);
}

/** Valeur numérique de f (contrôles indépendants). */
export function valeurF(e: ExerciceIrrationnelle, x: number): number {
  if (e.variante === "affineRacine") return e.alpha * x + e.beta + e.s * Math.sqrt(e.c * e.c * x * x + e.d * x + e.e);
  const n = e.forme === "affine" ? e.alpha * x + e.beta : e.alpha * x + Math.sqrt(x * x + e.e);
  return n / Math.sqrt(x * x - e.k * e.k);
}

export { valEnt };
