import type { ProfilInstance } from "../../../export/genererFeuilleExercices";
import type { ExerciceCercleConditions } from "../../core/cercleConditions.types";

/**
 * Profil d'instance de gen93 (tirage équilibré des évaluations). `forme` = la variante (fiche validée) ;
 * aucun verdict (le cercle existe toujours), pas de `calcul` (centre et r² entiers, rayon exact).
 * Cas particulier (décision du professeur, 10/12/2026) : une médiatrice demandée est parallèle à un axe
 * (côté [AB] ou [BC] parallèle à un axe) — elle s'écrit « x = k » ou « y = k » sans calcul. Le générateur
 * exclut déjà deux médiatrices parallèles aux axes à la fois et ne garde la configuration qu'environ une
 * fois sur quatre : la recherche bornée trouve toujours un exercice complet.
 */
export const LIBELLE_CAS_CERCLE_CONDITIONS = "Inclure un cas particulier (un côté parallèle à un axe : sa médiatrice s'écrit x = k ou y = k sans calcul)";

export function profilCercleConditions(e: ExerciceCercleConditions): ProfilInstance {
  const axiale = Object.values(e.droites).some((d) => d !== undefined && (d.a === 0 || d.b === 0));
  return { casParticulier: axiale ? "cote-parallele-axe" : null, forme: e.variante };
}
