// Copie 5e (6h) de `5e-4h/generateurs5e/anglesRadians/profil.ts` (56gen33 ← 5gen51, chantier D1 du 02/12/2026) — copiée pour que les deux années puissent diverger.
import type { ProfilInstance } from "../../../export/genererFeuilleExercices";
import { quadrant, type ExerciceAnglesRadians } from "./moteur/modeleAnglesRadians";
import { val } from "../../../5e-4h/moteur5e/trigExact";

/**
 * Profil d'instance de 5gen51 (tirage équilibré), même principe que gen122 (4e) :
 * - `forme` = la variante (retirer ou ajouter des tours) : la série B garde le sens de la série A ;
 * - cas particulier = M dans le premier quadrant (3/16 des tirages) : aucun signe à chercher, l'angle
 *   réduit est son propre angle de référence — la lecture se raccourcit ;
 * - cas particulier aussi = angle réduit sur l'AXE HORIZONTAL (θ₀ = 0 ou π) — décision du professeur du
 *   10/12/2026 (audit « exercices bidons »), précisée le 11/12/2026 comme en 4e (gen122) : θ = 6π donne
 *   θ₀ = 0, cos = 1, sin = 0, tan = 0 qui se LISENT sans rien décider. θ₀ = π/2 ou 3π/2 restent tirés :
 *   « tan θ n'existe pas » est un VERDICT (un verdict n'est jamais un cas particulier) ;
 * - `calcul: 'exacte'` (revue des profils, 24/11/2026) : la consigne finit par « donne les valeurs
 *   exactes de cos θ, sin θ et tan θ », que la calculatrice donne directement (comme cos 210°) — jamais
 *   tiré « calculatrice autorisée ».
 */
export function profilAnglesRadians(e: ExerciceAnglesRadians): ProfilInstance {
  const q = quadrant(e);
  const axeHorizontal = q === "axe" && (val(e.reduit) === 0 || val(e.reduit) === 1);
  return { casParticulier: q === "I" ? "quadrant-I" : axeHorizontal ? "angle-sur-un-axe" : null, calcul: "exacte", forme: e.variante };
}

export const LIBELLE_CAS_ANGLES_RADIANS = "Inclure un cas particulier (point image dans le premier quadrant : aucun signe à chercher ; ou angle réduit 0 ou π : valeurs lues sur l'axe)";
