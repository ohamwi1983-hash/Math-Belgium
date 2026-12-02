// Copie 5e (6h) de `5e-4h/generateurs5e/sinusoidePoints/profil.ts` (56gen35 ← 5gen52, chantier D1 du 02/12/2026) — copiée pour que les deux années puissent diverger.
import type { ProfilInstance } from "../../../export/genererFeuilleExercices";
import type { ExerciceSinusoidePoints } from "../../../5e-4h/moteur5e/modeleSinusoidePoints";

/**
 * Profil d'instance de 5gen52 (tirage équilibré) :
 * - `forme` = la variante, plus le signe de A pour « sansPi » (A < 0 inverse l'ordre des extremums :
 *   la série B garde la même difficulté) ;
 * - aucun cas particulier : φ n'est jamais nul (la courbe est toujours décalée), A et b toujours
 *   présents ; pas de verdict à décider ;
 * - pas de `calcul` : tout est exact.
 */
export function profilSinusoidePoints(e: ExerciceSinusoidePoints): ProfilInstance {
  const e56 = e as ExerciceSinusoidePoints & { cos56?: unknown; unites56?: boolean };
  if (e56.cos56) return { casParticulier: null, forme: `cosinus-${e.A > 0 ? "pos" : "neg"}` };
  if (e56.unites56) return { casParticulier: null, forme: `unites-${e.A > 0 ? "pos" : "neg"}` };
  return { casParticulier: null, forme: e.variante === "sansPi" ? `sansPi-${e.A > 0 ? "pos" : "neg"}` : e.variante };
}
