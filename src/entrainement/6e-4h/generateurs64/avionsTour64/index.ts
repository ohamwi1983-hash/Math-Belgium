/**
 * `64gen37` — « Avions et tour de contrôle : vecteurs-positions » (6e (4h), « Calcul vectoriel dans l'espace » ; chantier
 * GÉNÉRATEURS B du 14/12/2026). COPIE SÉPARÉE de `56gen142` « Avions et drone » (5e (6h)) réduite à l'exploration 5 du
 * manuel 4h : deux avions repérés depuis la tour de contrôle (a. vecteurs-positions en km, c. distance d'un avion à la
 * tour, d. vecteur joignant les deux avions), puis la distance entre les deux avions (synthèse 5, 3.10).
 * - Gardée : `avions`. Petit ajustement : un écran « distance du premier avion à la tour » (question c de l'exploration 5)
 *   s'ajoute entre la position et le vecteur.
 * - Retirée : `drone` (somme de déplacements successifs) — aucun exercice du manuel 4h.
 * Les 56gen d'origine ne changent pas.
 *
 * DÉCOMPOSITION
 * - Raisonnement : un repère orthonormé lié au sol (x vers l'est, y vers le nord, z = altitude), une même unité pour les
 *   trois axes ; position = vecteur-position (composantes) ; distance à la tour = norme du vecteur-position ; vecteur d'un
 *   avion à l'autre = différence des positions ; distance entre les avions = norme de ce vecteur.
 * - Pièges propres au contexte : altitude en mètres mélangée aux kilomètres (700 m = 0,7 km), ouest ⁄ sud = composante
 *   négative, vecteur pris dans le mauvais sens (du second au premier), distance « à plat » (sans l'altitude ou sans la
 *   différence d'altitude), carré de la distance.
 * - Écrans : position du premier avion (km) ; distance du premier avion à la tour ; vecteur du premier au second ;
 *   distance entre les avions — distances en km avec trois décimales (au mètre près).
 * - Aides : 1) la règle ; 2) posée pour l'instance.
 * - Vérification : composantes exactes (décimaux) ; distance arrondie : écart toléré d'une demi-unité du dernier chiffre.
 */
import type { V3 } from "../../../5e-6h/generateurs56/communVectorielle";
import { ent, entNonNul, v3 } from "../../../5e-6h/generateurs56/communVectorielle";

export type FamilleAV = "avions";
export const CATALOGUE_VARIANTES: { id: FamilleAV; label: string }[] = [{ id: "avions", label: "Deux avions repérés depuis la tour de contrôle" }];

export interface ExerciceAV {
  famille: FamilleAV;
  /** Positions en km (x est, y nord, z altitude). */
  P1: V3;
  P2: V3;
}

function construire(famille: FamilleAV): ExerciceAV {
  // Altitudes en centaines de mètres (700 m = 0,7 km), positions horizontales en km (signes variés) — tirage de 56gen142.
  for (;;) {
    const P1 = v3(entNonNul(-8, 8), entNonNul(-8, 8), ent(3, 60) / 10);
    const P2 = v3(entNonNul(-8, 8), entNonNul(-8, 8), ent(3, 80) / 10);
    if (P1.z === P2.z || (P1.x === P2.x && P1.y === P2.y)) continue;
    return { famille, P1, P2 };
  }
}

export function construireAvecVarianteId(id: string): ExerciceAV {
  return construire((CATALOGUE_VARIANTES.find((c) => c.id === id)?.id ?? "avions") as FamilleAV);
}
export function genererExerciceAV(): ExerciceAV {
  return construire("avions");
}
