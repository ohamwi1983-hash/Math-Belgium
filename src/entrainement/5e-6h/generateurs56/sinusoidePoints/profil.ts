// Copie 5e (6h) de `5e-4h/generateurs5e/sinusoidePoints/profil.ts` (56gen35 ← 5gen52, chantier D1 du 02/12/2026) — copiée pour que les deux années puissent diverger.
import type { ProfilInstance } from "../../../export/genererFeuilleExercices";
import type { ExerciceSinusoidePoints } from "../../../5e-4h/moteur5e/modeleSinusoidePoints";

/**
 * Profil d'instance de 5gen52 (tirage équilibré) :
 * - `forme` = la variante, plus le signe de A pour « sansPi » (A < 0 inverse l'ordre des extremums :
 *   la série B garde la même difficulté) ;
 * - φ n'est jamais nul (la courbe est toujours décalée) ; pas de verdict à décider ;
 * - paramètres au choix (audit « exercices bidons », règle du professeur du 10/12/2026 : un paramètre neutre
 *   n'est un cas particulier que si une ÉTAPE disparaît ; comme 5gen8 / 56gen34) : `pulsation-1` (ω = 1 :
 *   T = 2π ⁄ ω et Φ = −φ ⁄ ω ne demandent plus de division) et `sans-decalage-vertical` (b = 0 : la droite
 *   y = b est l'axe et les ordonnées b ± A des points clés se réduisent à ±A) sont des cas particuliers
 *   facultatifs ; `amplitude-1` (A = ±1) est `variete` : A se lit et les ordonnées b ± 1 se calculent quand même.
 *   Pulsation sans objet quand l'axe est gradué sans π (ω = rπ, la division reste) ;
 * - pas de `calcul` : tout est exact.
 */
export const PARAMETRES_SINUSOIDE_POINTS = [
  { id: "amplitude-1", label: "Amplitude ≠ 1", variete: true },
  { id: "pulsation-1", label: "Pulsation ≠ 1" },
  { id: "sans-decalage-vertical", label: "Décalage vertical" },
];

/** Marqueurs d'absence des paramètres neutres (identifiants de `PARAMETRES_SINUSOIDE_POINTS`). */
function parametresNeutres(e: ExerciceSinusoidePoints): Pick<ProfilInstance, "casParticulier" | "parametresNonApplicables"> {
  const marques = [Math.abs(e.A) === 1 && "amplitude-1", e.enPi && e.omega.n === e.omega.d && "pulsation-1", e.b === 0 && "sans-decalage-vertical"].filter((c): c is string => !!c);
  return { casParticulier: marques.length ? marques.join("+") : null, ...(e.enPi ? {} : { parametresNonApplicables: ["pulsation-1"] }) };
}
export function profilSinusoidePoints(e: ExerciceSinusoidePoints): ProfilInstance {
  const e56 = e as ExerciceSinusoidePoints & { cos56?: unknown; unites56?: boolean };
  if (e56.cos56) return { ...parametresNeutres(e), forme: `cosinus-${e.A > 0 ? "pos" : "neg"}` };
  if (e56.unites56) return { ...parametresNeutres(e), forme: `unites-${e.A > 0 ? "pos" : "neg"}` };
  return { ...parametresNeutres(e), forme: e.variante === "sansPi" ? `sansPi-${e.A > 0 ? "pos" : "neg"}` : e.variante };
}
