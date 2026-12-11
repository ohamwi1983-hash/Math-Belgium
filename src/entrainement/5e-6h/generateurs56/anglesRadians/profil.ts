// Copie 5e (6h) de `5e-4h/generateurs5e/anglesRadians/profil.ts` (56gen33 ← 5gen51, chantier D1 du 02/12/2026) — copiée pour que les deux années puissent diverger.
import type { ProfilInstance } from "../../../export/genererFeuilleExercices";
import { quadrant, type ExerciceAnglesRadians } from "./moteur/modeleAnglesRadians";

/**
 * Profil d'instance de 5gen51 (tirage équilibré), même principe que gen122 (4e) :
 * - `forme` = la variante (retirer ou ajouter des tours) : la série B garde le sens de la série A ;
 * - cas particulier = M dans le premier quadrant (3/16 des tirages) : aucun signe à chercher, l'angle
 *   réduit est son propre angle de référence — la lecture se raccourcit ;
 * - cas particulier aussi = angle réduit SUR UN AXE (0, π/2, π, 3π/2 ; ≈ 26 % des tirages) — décision du
 *   professeur du 10/12/2026 (audit « exercices bidons ») qui remplace l'ancien choix « verdict » : θ = 6π
 *   donne θ₀ = 0, cos = 1, sin = 0 sans angle de référence ni signe à chercher (même raccourci que le premier
 *   quadrant). « tan θ n'existe pas » n'est jamais filtré à part : il ne sort que sur un axe ;
 * - `calcul: 'exacte'` (revue des profils, 24/11/2026) : la consigne finit par « donne les valeurs
 *   exactes de cos θ, sin θ et tan θ », que la calculatrice donne directement (comme cos 210°) — jamais
 *   tiré « calculatrice autorisée ».
 */
export function profilAnglesRadians(e: ExerciceAnglesRadians): ProfilInstance {
  const q = quadrant(e);
  return { casParticulier: q === "I" ? "quadrant-I" : q === "axe" ? "angle-sur-un-axe" : null, calcul: "exacte", forme: e.variante };
}

export const LIBELLE_CAS_ANGLES_RADIANS = "Inclure un cas particulier (point image dans le premier quadrant ou sur un axe : aucun signe à chercher)";
