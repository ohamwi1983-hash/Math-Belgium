import { parmi, q, qVal } from "../communTrigo56/outilsTrigo56";
import type { NombrePi, Q } from "../communTrigo56/outilsTrigo56";

/**
 * `56gen46` — « Caractéristiques de sin, cos et tan » (5e (6h), « Fonctions trigonométriques », point 7
 * `tangente`, manuel synthèses 5 à 7, explorations 7 e et 8 b). Couche A : types et générateur.
 * - `reference` : x ↦ sin x, cos x ou tan x : domaine, période, ensemble image, racines, amplitude
 *   (« aucune » pour tan), asymptotes verticales (tan).
 * - `sinusoide` : A sin(ωx) + b ou A cos(ωx) + b : période 2π/|ω|, amplitude |A|, ensemble image
 *   [b − |A| ; b + |A|] ; racines seulement sans décalage vertical (b = 0, une fois sur deux).
 * - `tangente` : A tan(ωx) : période π/|ω|, domaine, racines, amplitude (aucune).
 * ω parmi 2, 3, 4, 1/2, 1/3, π, π/2, 2π (ω ≠ 1 : sinon rien ne change par rapport à la fonction de
 * référence) ; jamais de décalage horizontal (racines = propriété du cours, sans équation à résoudre).
 */

export type FnRef = "sin" | "cos" | "tan";
export type VarianteCT = "reference" | "sinusoide" | "tangente";
export type IdVarianteCT = VarianteCT;

export interface ExerciceReference {
  variante: "reference";
  fn: FnRef;
  cleCollecteur: string;
}
export interface ExerciceSinusoide {
  variante: "sinusoide";
  fn: "sin" | "cos";
  A: Q;
  omega: NombrePi;
  b: number;
  cleCollecteur: string;
}
export interface ExerciceTangente {
  variante: "tangente";
  A: Q;
  omega: NombrePi;
  cleCollecteur: string;
}
export type ExerciceCT = ExerciceReference | ExerciceSinusoide | ExerciceTangente;

const OMEGAS: NombrePi[] = [
  { c: q(2), pi: 0 },
  { c: q(3), pi: 0 },
  { c: q(4), pi: 0 },
  { c: q(1, 2), pi: 0 },
  { c: q(1, 3), pi: 0 },
  { c: q(1), pi: 1 },
  { c: q(1, 2), pi: 1 },
  { c: q(2), pi: 1 },
];
const AMPLITUDES_SIN: Q[] = [q(2), q(3), q(4), q(1, 2), q(3, 2), q(-1), q(-2), q(-3), q(-1, 2)];
const AMPLITUDES_TAN: Q[] = [q(1), q(1), q(2), q(3), q(-1), q(1, 2)];

/** Inverse de ω multiplié par un rationnel : (k/ω)·π, écrit comme c·πᵉ. */
export function surOmega(k: Q, omega: NombrePi): NombrePi {
  return { c: q(k.n * omega.c.d, k.d * omega.c.n), pi: omega.pi ? 0 : 1 };
}
/** Période : 2π/ω (sin, cos) ou π/ω (tan). */
export function periode(e: ExerciceCT): NombrePi {
  if (e.variante === "reference") return { c: q(e.fn === "tan" ? 1 : 2), pi: 1 };
  return surOmega(q(e.variante === "tangente" ? 1 : 2), e.omega);
}
export const absQ = (a: Q): Q => q(Math.abs(a.n), a.d);
export const valQ = qVal;

export function construireAvecVarianteId(id: IdVarianteCT): ExerciceCT {
  if (id === "reference") {
    const fn = parmi(["sin", "cos", "tan"] as const);
    return { variante: "reference", fn, cleCollecteur: `reference/${fn}` };
  }
  if (id === "sinusoide") {
    const fn = parmi(["sin", "cos"] as const);
    const A = parmi(AMPLITUDES_SIN);
    const omega = parmi(OMEGAS);
    const b = Math.random() < 0.5 ? 0 : parmi([-3, -2, -1, 1, 2, 3]);
    return { variante: "sinusoide", fn, A, omega, b, cleCollecteur: `sinusoide/${fn}/${b === 0 ? "racines" : "decale"}` };
  }
  const A = parmi(AMPLITUDES_TAN);
  const omega = parmi(OMEGAS.filter((o) => !(o.pi === 0 && o.c.d === 3)));
  return { variante: "tangente", A, omega, cleCollecteur: `tangente/${omega.pi ? "pi" : "rationnel"}` };
}

export const CATALOGUE_VARIANTES: { id: IdVarianteCT; label: string }[] = [
  { id: "reference", label: "Fonctions de référence sin, cos, tan" },
  { id: "sinusoide", label: "A sin(ωx) + b et A cos(ωx) + b" },
  { id: "tangente", label: "A tan(ωx)" },
];

export function genererExerciceCT(): ExerciceCT {
  return construireAvecVarianteId(parmi(CATALOGUE_VARIANTES).id);
}
