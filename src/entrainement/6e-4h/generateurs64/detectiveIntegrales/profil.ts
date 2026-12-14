// Copie 6e (4h) de `6e-6h/generateurs6e/detectiveIntegrales/profil.ts` (64gen21 ← 6gen84, chantier GÉNÉRATEURS A du chapitre 2, 14/12/2026) — copiée pour que les deux années puissent diverger.
import type { ProfilInstance } from "../../../export/genererFeuilleExercices";
import type { ExerciceDetectiveIntegrales } from "../../../6e-6h/core6e/detectiveIntegrales.types";
import { SCENARIOS } from "../../../6e-6h/moteur6e/modeleDetectiveIntegrales";

/**
 * Profil d'instance de 6gen84 pour le TIRAGE ÉQUILIBRÉ des évaluations (`.claude/rules/
 * feuilles-evaluations.md`, « Tirage équilibré ») — même principe que gen81/gen91 : même type
 * d'erreur, dans le même exercice support, à la même étape, dans toutes les séries.
 *
 * - La VARIANTE fixe le type d'erreur.
 * - `forme` = type d'erreur + exercice support + ligne fausse + scénario (ex.
 *   « aire|aireDeuxCourbes|L2|R2 » ; le scénario distingue « carré oublié » et « π oublié », même
 *   support et même ligne) :
 *   seuls les nombres changent d'une série à l'autre. Dans une variante, chaque forme sort avec une
 *   probabilité d'au moins 50 % (scénarios équiprobables, `index.ts`) : 20 000 essais suffisent
 *   largement.
 * - Cas particulier facultatif (10/12/2026, harmonisé avec 6gen25–28) : erreur « bornes inversées »
 *   (scénario B1) avec une borne inférieure nulle — F(0) = 0, l'erreur se réduit à un signe.
 * - Pas de `calcul` : toutes les instances sont exactes (rationnels, π, ln, √3), sans calculatrice.
 */
export function formeDetectiveIntegrales(e: ExerciceDetectiveIntegrales): string {
  const s = SCENARIOS[e.scenario];
  return [s.type, s.support, `L${s.ligne + 1}`, e.scenario].join("|");
}

export function profilDetectiveIntegrales(e: ExerciceDetectiveIntegrales): ProfilInstance {
  const borneNulle = e.scenario === "B1" && (e.donnees.a === 0 || e.donnees.b === 0);
  return { casParticulier: borneNulle ? "borne-nulle" : null, forme: formeDetectiveIntegrales(e) };
}

export const LIBELLE_CAS_DETECTIVE_INTEGRALES = "Inclure un cas particulier (bornes inversées avec une borne nulle)";
