import type { ExerciceInequationExponentielle } from "../../../6e-6h/core6e/inequationsExponentielles.types";
import type { ExerciceInequationLogarithmique } from "../../../6e-6h/core6e/inequationsLogarithmiques.types";
import type { ProfilInstance } from "../../../export/genererFeuilleExercices";
import { profilInequationsExponentielles } from "../../../6e-6h/generateurs6e/profilsEvaluationExponentielles";
import { profilInequationsLogarithmiques } from "../../../6e-6h/generateurs6e/profilsEvaluationLogarithmes";
import { CATALOGUE_FAMILLES as CATALOGUE_EXPO, construireAvecFamilleId as construireExpo, genererExerciceInequationExponentielle } from "../inequationsExponentielles";
import { CATALOGUE_FAMILLES as CATALOGUE_LOG, construireAvecFamilleId as construireLog, genererExerciceInequationLogarithmique } from "../inequationsLogarithmiques";

/**
 * `64gen6` — « Résoudre une inéquation exponentielle ou logarithmique » (6e (4h), « Fonctions exponentielles et
 * logarithmes », ex. 49 et 50 du manuel, « Pour aller plus loin ») : UN générateur qui réunit deux copies séparées,
 * celle de `6gen10` (inéquations exponentielles, `../inequationsExponentielles`) et celle de `6gen15` (inéquations
 * logarithmiques, `../inequationsLogarithmiques`), chacune avec ses écrans, ses aides, son corrigé et son adaptateur
 * d'origine — seules les familles du manuel 4h sont gardées (voir l'en-tête de chaque catalogue).
 *
 * Module LÉGER (aucun adaptateur, aucun `docx`) : l'appli (`App64gen6.tsx`) et l'adaptateur papier
 * (`./exportEvaluation.ts`) tirent avec les MÊMES fonctions (le `?code=` rouvre le même exercice).
 *
 * Catalogue : variantes exponentielles puis logarithmiques (ids d'origine, tous distincts). Tirage libre : une
 * inéquation exponentielle ou logarithmique à parts égales, puis le tirage libre d'origine de la copie.
 */

export type ExerciceInequation64 = ExerciceInequationExponentielle | ExerciceInequationLogarithmique;

/** Une inéquation logarithmique a toujours un écran de conditions d'existence (`ceEcran1`) ; jamais l'exponentielle. */
export function estInequationLog(x: ExerciceInequation64): x is ExerciceInequationLogarithmique {
  return typeof x === "object" && x !== null && "ceEcran1" in x;
}

export const CATALOGUE_INEQUATIONS_64: { id: string; label: string }[] = [
  ...CATALOGUE_EXPO.map((v) => ({ id: v.id, label: `Exponentielle — ${v.label}` })),
  ...CATALOGUE_LOG.map((v) => ({ id: v.id, label: `Logarithmique — ${v.label}` })),
];

const IDS_LOG = new Set<string>(CATALOGUE_LOG.map((v) => v.id));

export function estVarianteLog(id: string): boolean {
  return IDS_LOG.has(id);
}

export function genererInequation64(): ExerciceInequation64 {
  return Math.random() < 0.5 ? genererExerciceInequationExponentielle() : genererExerciceInequationLogarithmique();
}

export function construireInequation64(id: string): ExerciceInequation64 {
  return estVarianteLog(id) ? construireLog(id as Parameters<typeof construireLog>[0]) : construireExpo(id as Parameters<typeof construireExpo>[0]);
}

export function profilInequation64(x: ExerciceInequation64): ProfilInstance {
  return estInequationLog(x) ? profilInequationsLogarithmiques(x) : profilInequationsExponentielles(x);
}
