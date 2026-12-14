// Copie 6e (4h) de `6e-6h/generateurs6e/quellePrimitive/profilEvaluation.ts` (64gen17 ← 6gen24, chantier GÉNÉRATEURS A du chapitre 2, 14/12/2026) — copiée pour que les deux années puissent diverger.
/**
 * Profil d'instance de `6gen24` (« Trouver la primitive vérifiant une condition initiale ») pour le
 * TIRAGE ÉQUILIBRÉ des évaluations (`.claude/rules/feuilles-evaluations.md`).
 *
 * - Cas particulier : F(a) = 0 (la primitive de référence s'annule au point de la condition), donc
 *   C = b se lit sans calcul. Les raccourcis propres au calcul de la primitive (6gen23) ne sont pas
 *   repris : l'enjeu de ce générateur est la condition initiale.
 * - Calculatrice : `calcul: 'exacte'` quand C est rationnel (C = b − F(a) sans ln, π ni racine) ;
 *   `'calculatrice'` sinon (C s'écrit exactement, 2 − ln 3 par exemple, mais sa valeur décimale
 *   demande la calculatrice). Mesures sur 5 000 tirages par variante : voir le rapport de la refonte.
 *   Exceptions (revue des profils, 24/11/2026) : A « diviser d'abord (fraction) » et C2, toujours
 *   rationnelles, n'ont pas de `calcul` (sinon jamais tirées « calculatrice autorisée »).
 */
import type { ProfilInstance } from "../../../export/genererFeuilleExercices";
import type { ExerciceQuellePrimitive } from "./core/quellePrimitive.types";

export const LIBELLE_CAS_QUELLE_PRIMITIVE = "Inclure un cas particulier (la primitive s'annule au point de la condition : C = b)";

export function estRationnel(v: number): boolean {
  if (!Number.isFinite(v)) return false;
  for (let d = 1; d <= 720; d++) {
    const n = Math.round(v * d);
    if (Math.abs(v - n / d) < 1e-9 * Math.max(1, Math.abs(v))) return true;
  }
  return false;
}

export function profilQuellePrimitive(e: ExerciceQuellePrimitive): ProfilInstance {
  const fa = e.exerciceBase.primitiveReference(e.a);
  const c = e.b - fa;
  const base = e.exerciceBase;
  const structurel = base.famille === "C" && base.sousType === "2";
  const casParticulier = Math.abs(fa) < 1e-12 && !structurel ? "C-egal-b" : null;
  if (!estRationnel(c)) return { casParticulier, calcul: "calculatrice" };
  // A « diviser d'abord (fraction) » et C2 : C toujours rationnel — pas de `calcul` (la calculatrice ne
  // donne pas la primitive), tirées interdite ou autorisée (revue des profils, 24/11/2026). Ailleurs,
  // `exacte` sert au mode « calculatrice interdite » (variantes mêlées exacte / calculatrice).
  if ((base.famille === "A" && base.sousType === "diviserFraction") || structurel) return { casParticulier };
  return { casParticulier, calcul: "exacte" };
}
