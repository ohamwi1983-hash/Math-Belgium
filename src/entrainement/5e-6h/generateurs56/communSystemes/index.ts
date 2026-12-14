/**
 * Module commun des générateurs 56gen165–176 (5e (6h), « Géométrie analytique de l'espace », chantier GÉNÉRATEURS B du
 * 14/12/2026 : matrices, déterminants, systèmes d'équations linéaires — Gauss ligne par ligne, Cramer, interprétation
 * géométrique, discussion —, détective d'erreurs). Rationnels exacts (`rationnel.ts`), lecture exacte des saisies
 * (`polynome.ts`), matrices ⁄ déterminants ⁄ Gauss ⁄ ensemble des solutions (`matrices.ts`), étapes en données et
 * saisies (`etapes.ts`).
 */
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
export * from "./rationnel";
export * from "./matrices";
export * from "./etapes";
export { remonter } from "./resolution";
export type { Remontee } from "./resolution";
export { lirePoly, coefficientsUneVariable, formeAffine, LAMBDA, MU, XYZ } from "./polynome";
export type { Poly, Variable } from "./polynome";
export const t = tx;
export const l = lx;
/** Indices KaTeX « a_{23} ». */
export const aij = (i: number, j: number, lettre = "a") => `${lettre}_{${i + 1}${j + 1}}`;
export const ORDINAL = ["première", "deuxième", "troisième", "quatrième"];
