// Copie 5e (6h) de `5e-4h/generateurs5e/approximationAffine/index.ts` (56gen95 ← 5gen68, chantier D2 « Dérivées et applications » du 07/12/2026) — copiée pour que les deux années puissent diverger.
import type { ExerciceApproximationAffine, FonctionApproximation, VarianteApproximationAffine } from "./core/approximationAffine";
import { erreur, valeurExacte } from "./core/approximationAffine";

/**
 * Couche A — générateur de `5gen68` « Approximation affine ». `Math.random()` seul (le `?code=`
 * rejoue le tirage). Le SIGNE de h est tiré AVANT la boucle de rejet (moitié des exercices avec
 * h < 0 : le piège « h négatif » n'est jamais biaisé par le rejet). Rejet : erreur commise
 * < 2·10⁻⁶ (la valeur de la calculatrice, à 9 décimales, n'en donnerait plus trois chiffres) ou
 * > 0,4 % de la valeur (l'approximation ne serait plus crédible : 1,03⁶ ≈ 1,18 pour 1,194).
 */

function parmi<T>(t: readonly T[]): T {
  return t[Math.floor(Math.random() * t.length)]!;
}

const CENTIEMES = [0.01, 0.02, 0.03, 0.04, 0.05];

function tirer(variante: VarianteApproximationAffine, signe: number): ExerciceApproximationAffine {
  const base = { variante, n: 1, aPi: 0, contexte: null as ExerciceApproximationAffine["contexte"] };
  switch (variante) {
    case "racine": {
      const a = parmi([1, 4, 16, 25]);
      const h = signe * parmi(a <= 4 ? [...CENTIEMES, 0.06, 0.08, 0.1] : [...CENTIEMES, 0.1, 0.2, 0.3]);
      return { ...base, fn: "racine", a, h };
    }
    case "puissance": {
      const a = parmi([1, 1, 2, 10]);
      const n = a === 1 ? parmi([2, 3, 4, 5, 6]) : a === 2 ? parmi([2, 3, 4]) : parmi([2, 3]);
      return { ...base, fn: "puissance", a, n, h: signe * parmi(CENTIEMES) };
    }
    case "inverse": {
      const a = parmi([1, 2, 4, 5, 10]);
      const h = signe * parmi(a >= 4 ? [...CENTIEMES, 0.1, 0.2] : CENTIEMES);
      return { ...base, fn: "inverse", a, h };
    }
    case "trigo": {
      const [fn, aPi] = parmi<[FonctionApproximation, number]>([
        ["sin", 0],
        ["tan", 0],
        ["sin", 1],
        ["cos", 0.5],
      ]);
      return { ...base, fn, aPi, a: aPi * Math.PI, h: signe * parmi([0.05, 0.1, 0.15, 0.2]) };
    }
    case "contexte": {
      if (Math.random() < 0.5) return { ...base, fn: "puissance", n: 3, contexte: "cube", a: parmi([2, 3, 4, 5, 6, 8, 10]), h: signe * parmi(CENTIEMES) };
      return { ...base, fn: "puissance", n: 2, contexte: "carre", a: parmi([10, 12, 15, 20, 25, 30, 40, 50]), h: signe * parmi([0.1, 0.2, 0.3, 0.5]) };
    }
    case "manuel":
      return tirerManuel(base, signe);
  }
}

/** Copie 5e (6h), variante `manuel` (un tiers chacune) : √(x + c) avec a + c carré parfait (1, 4, 16, 25 : f′(a) =
 * 1 ⁄ (2√(a + c)) décimal ; √(1 + x) près de 0 compris) ; 1 ⁄ (x² + 1) en a = ±1, ±2, ±3 (f(a) et f′(a) = −2a ⁄ (a² + 1)²
 * décimaux) ; polynôme p·x³ + q·x² + r à coefficients entiers près d'un entier, f′(a) ≠ 0 (manuel : −2x³ + 7x² − 9 près
 * de 2 → f(2,1) ≈ 3,4 contre 3,348). */
function tirerManuel(base: { variante: VarianteApproximationAffine; n: number; aPi: number; contexte: ExerciceApproximationAffine["contexte"] }, signe: number): ExerciceApproximationAffine {
  const u = Math.random();
  if (u < 1 / 3) {
    const s = parmi([1, 4, 16, 25]);
    const c = s === 1 ? 1 : parmi([-3, -2, -1, 1, 2, 3, 5, 7].filter((k) => s - k >= 0));
    const h = signe * parmi(s <= 4 ? CENTIEMES : [...CENTIEMES, 0.1, 0.2]);
    return { ...base, fn: "racineAffine", a: s - c, h, c };
  }
  if (u < 2 / 3) return { ...base, fn: "inverseCarre", a: parmi([-3, -2, -1, 1, 2, 3]), h: signe * parmi(CENTIEMES) };
  for (;;) {
    const p = parmi([-2, -1, 1, 2]);
    const q = parmi([-7, -5, -4, -3, -2, 2, 3, 4, 5, 7]);
    const r = parmi([-9, -7, -5, -3, -1, 1, 2, 4, 6, 8]);
    const a = parmi([-1, 1, 2, 3]);
    if (3 * p * a * a + 2 * q * a === 0) continue;
    return { ...base, fn: "polynome", a, h: signe * parmi([...CENTIEMES, 0.1]), coefs: [p, q, r] };
  }
}

export function construire(variante: VarianteApproximationAffine): ExerciceApproximationAffine {
  const signe = Math.random() < 0.5 ? -1 : 1;
  for (;;) {
    const e = tirer(variante, signe);
    const err = erreur(e);
    // Approximation crédible : erreur ≤ 0,4 % de la valeur (au moins 0,004 en absolu).
    if (err >= 2e-6 && err <= 0.004 * Math.max(1, Math.abs(valeurExacte(e)))) return e;
  }
}

export const CATALOGUE_VARIANTES: { id: VarianteApproximationAffine; label: string }[] = [
  { id: "racine", label: "√N près d'un carré parfait" },
  { id: "puissance", label: "Puissance Nⁿ près de 1, 2 ou 10" },
  { id: "inverse", label: "Inverse 1/N" },
  { id: "trigo", label: "sin, cos, tan près de 0, π/2 ou π (radians)" },
  { id: "contexte", label: "En contexte : cube ou plaque qui se dilate" },
  // Copie 5e (6h) : variante AJOUTÉE EN FIN (indice 5), codes 0–4 et tirage libre de l'adaptateur inchangés.
  { id: "manuel", label: "Fonctions du manuel : √(x + c), 1 ⁄ (x² + 1), polynôme" },
];

/** Les cinq variantes de 5gen68 (tirage libre de l'adaptateur et des codes, inchangé). */
const VARIANTES_ORIGINE = CATALOGUE_VARIANTES.slice(0, 5);

export function construireAvecVarianteId(id: string): ExerciceApproximationAffine {
  const v = CATALOGUE_VARIANTES.find((x) => x.id === id);
  return construire(v ? v.id : parmi(VARIANTES_ORIGINE).id);
}

export function genererExerciceApproximationAffine(): ExerciceApproximationAffine {
  return construire(parmi(VARIANTES_ORIGINE).id);
}

/** Tirage libre de l'appli 5e (6h) : fonctions du manuel une fois sur quatre. */
export function genererExercice56gen95Libre(): ExerciceApproximationAffine {
  return Math.random() < 1 / 4 ? construire("manuel") : genererExerciceApproximationAffine();
}
