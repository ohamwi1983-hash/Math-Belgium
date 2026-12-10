import type { ProfilInstance } from "../../../export/genererFeuilleExercices";
import type { ExerciceDroitesRemarquables } from "../../core/droitesRemarquables.types";

/**
 * Profil d'instance de gen94 (tirage équilibré des évaluations). `forme` = la variante (fiche validée) ;
 * aucun verdict, pas de `calcul` (points de concours entiers, longueurs exactes).
 * Cas particulier (décision du professeur, 10/12/2026) : une droite demandée (médiatrice, hauteur,
 * médiane, ou la droite (BC) de la variante « aire ») est parallèle à un axe — elle s'écrit « x = k » ou
 * « y = k » sans calcul (en « aire », la hauteur se lit alors comme un écart de coordonnées). Le
 * générateur n'en met jamais deux à la fois et les bride déjà : la recherche bornée trouve toujours un
 * exercice complet.
 */
export const LIBELLE_CAS_DROITES_REMARQUABLES = "Inclure un cas particulier (une droite demandée parallèle à un axe : elle s'écrit x = k ou y = k sans calcul)";

export function profilDroitesRemarquables(e: ExerciceDroitesRemarquables): ProfilInstance {
  const axiale = Object.values(e.droites).some((d) => d !== undefined && (d.a === 0 || d.b === 0));
  return { casParticulier: axiale ? "cote-parallele-axe" : null, forme: e.variante };
}
