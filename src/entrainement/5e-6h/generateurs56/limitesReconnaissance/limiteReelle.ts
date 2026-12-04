// Copie 5e (6h) de `5e-4h/generateurs5e/limites/limiteReelle.ts` (56gen57 ← 5gen20, chantier D1 « Limites et asymptotes » du 04/12/2026) — copiée pour que les deux années puissent diverger.
/**
 * Couche A (5e) — Famille 0 de 5gen20 : "Nombre réel" (substitution directe, résultat fini).
 * Construction à l'envers : `a` et `D(a)` (non nul) sont choisis EN PREMIER, `bD` s'en déduit —
 * aucun rejet/régénération possible, `D(a)≠0` est garanti par construction et non par un test.
 */
import type { ExerciceLimiteReelle } from "../../../5e-4h/core5e/limites.types";
import { entierAleatoire, entierNonNul, reduireFraction } from "../../../5e-4h/generateurs5e/limites/fraction";

export function genererExerciceLimiteReelle(): ExerciceLimiteReelle {
  const a = entierAleatoire(-4, 4);

  const kN = entierNonNul(4);
  const bN = entierAleatoire(-6, 6);

  const kD = entierNonNul(4);
  const dA = entierNonNul(6);
  const bD = dA - kD * a;

  const nA = kN * a + bN;

  return {
    famille: "limiteReelle",
    a,
    kN,
    bN,
    kD,
    bD,
    limite: reduireFraction(nA, dA),
  };
}
