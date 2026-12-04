import type { Fr56, Valeur } from "../communLimitesCalcul/outils";
import { entre, fr56, infini, parmi, pileOuFace, valFr } from "../communLimitesCalcul/outils";

/**
 * `56gen72` — « Discuter une limite selon un paramètre r » (5e (6h), « Limites et asymptotes », point 10
 * `binome-conjugue` ; manuel : exercice 18). Couche A : types et générateur (`Math.random()` seul, pour `?code=`).
 *
 * Variantes :
 * - `rationnelle` : f(x) = (px − qr) / (c(x − a)(x − b)) en a (exercice 18 a : (2x − 3r)/(3x² − 12) en 2). Valeur
 *   critique r₀ = pa/q (forme 0 ⁄ 0, limite p/(c(a − b))) ; sinon « nombre ⁄ 0 » : ±∞ selon le côté et le signe de
 *   pa − qr.
 * - `racine` : f(x) = (r ± √(x² + r²)) / (±(√(x² + m²) − m)) en 0 (exercice 18 b : (r + √(x² + r²))/(−2 + √(x² + 4))).
 *   Forme 0 ⁄ 0 pour r ⩽ 0 (signe +) ou r ⩾ 0 (signe −), car √(r²) = |r| ; limite −s·m/r pour r ≠ 0 dans ce cas
 *   (s = signe du dénominateur), ±∞ sinon (r = 0 compris).
 */

export type VarianteDiscussion = "rationnelle" | "racine";

export interface ExerciceRationnelle {
  variante: "rationnelle";
  p: number;
  q: number;
  c: number;
  a: number;
  b: number;
  r0: Fr56;
  /** Limite pour r = r₀. */
  limCritique: Fr56;
  /** Pour r > r₀ puis r < r₀ : limites en a⁻ et a⁺. */
  plusGrand: [Valeur, Valeur];
  plusPetit: [Valeur, Valeur];
}

export interface ExerciceRacine {
  variante: "racine";
  /** Numérateur r + √(x² + r²) (+1) ou r − √(x² + r²) (−1). */
  sN: 1 | -1;
  /** Dénominateur √(x² + m²) − m (+1, tend vers 0⁺) ou m − √(x² + m²) (−1). */
  sD: 1 | -1;
  m: number;
  /** Limite (infinie) pour r = 0 et pour l'autre signe de r. */
  limAutre: Valeur;
}

export type ExerciceDiscussion = ExerciceRationnelle | ExerciceRacine;

export const CATALOGUE_VARIANTES: { id: VarianteDiscussion; label: string }[] = [
  { id: "rationnelle", label: "Fonction rationnelle : valeur critique de r (0 ⁄ 0 ou ±∞)" },
  { id: "racine", label: "Racines carrées : √(r²) = |r|, forme 0 ⁄ 0 selon le signe de r" },
];

const nonNul = (a: number, b: number) => {
  for (;;) {
    const x = entre(a, b);
    if (x !== 0) return x;
  }
};

function construireRationnelle(): ExerciceRationnelle {
  for (;;) {
    const a = nonNul(-4, 4);
    const b = entre(-5, 5);
    if (b === a) continue;
    const c = entre(1, 3);
    const p = entre(1, 5);
    const q = parmi([1, 2, 3, 4, -1, -2, -3]);
    const r0 = fr56(p * a, q);
    if (r0.n === 0) continue;
    const limCritique = fr56(p, c * (a - b));
    // r > r₀ : signe de N(a) = pa − qr = q(r₀ − r) est celui de −q. Dénominateur juste à droite de a : signe de (a − b).
    const sNum = -Math.sign(q);
    const sDroite = Math.sign(a - b);
    const plusGrand: [Valeur, Valeur] = [infini(-sNum * sDroite), infini(sNum * sDroite)];
    const plusPetit: [Valeur, Valeur] = [infini(sNum * sDroite), infini(-sNum * sDroite)];
    return { variante: "rationnelle", p, q, c, a, b, r0, limCritique, plusGrand, plusPetit };
  }
}

function construireRacine(): ExerciceRacine {
  const sN: 1 | -1 = pileOuFace() ? 1 : -1;
  const sD: 1 | -1 = pileOuFace() ? 1 : -1;
  const m = entre(1, 6);
  return { variante: "racine", sN, sD, m, limAutre: infini(sN * sD) };
}

function construire(v: VarianteDiscussion): ExerciceDiscussion {
  return v === "rationnelle" ? construireRationnelle() : construireRacine();
}

export function construireAvecVarianteId(id: string): ExerciceDiscussion {
  return construire((CATALOGUE_VARIANTES.find((c) => c.id === id)?.id ?? "rationnelle") as VarianteDiscussion);
}

export function genererExerciceDiscussion(): ExerciceDiscussion {
  return construire(parmi(CATALOGUE_VARIANTES).id);
}

/** Limite exacte pour la valeur critique (rationnelle). */
export const limCritiqueV = (e: ExerciceRationnelle): Valeur => valFr(e.limCritique);

/** Limite dans le cas 0 ⁄ 0 strict (racine), fonction de r : −sD·m/r. */
export const limiteFI = (e: ExerciceRacine) => (r: number) => (-e.sD * e.m) / r;

/** Valeur numérique de f (contrôles indépendants). */
export function valeurF(e: ExerciceDiscussion, x: number, r: number): number {
  if (e.variante === "rationnelle") return (e.p * x - e.q * r) / (e.c * (x - e.a) * (x - e.b));
  const N = r + e.sN * Math.sqrt(x * x + r * r);
  const D = e.sD * (Math.sqrt(x * x + e.m * e.m) - e.m);
  return N / D;
}
