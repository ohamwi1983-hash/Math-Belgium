/**
 * `56gen139` — « Milieu et centre de gravité » (5e (6h), « Géométrie vectorielle du plan et de l'espace », composantes ;
 * manuel : synthèse 3 b, exploration 1 e, exercices 4, 9 a et 11 a). Copie 3D du cas « milieu d'un segment » de 4e gen20,
 * plus le centre de gravité d'un triangle (exercice 4 b : relation vectorielle AG = ⅔·AI). Chantier GÉNÉRATEURS A du
 * 13/12/2026.
 *
 * DÉCOMPOSITION
 * - Raisonnement : milieu = moyenne des coordonnées ; extrémité B d'un segment dont on connaît A et le milieu M :
 *   AB = 2·AM, donc B = A + 2·AM ; centre de gravité G = (A + B + C)⁄3 (G aux deux tiers de la médiane AI) ; sommet
 *   manquant C = 3G − A − B.
 * - Pièges : demi-différence, somme non divisée, M + AM (on retrouve… M), facteur 2 oublié ; G = milieu de deux
 *   sommets, division par 2 au lieu de 3, G = I ; valeur approchée de 7⁄3 (refusée sans tentative).
 * - Écrans : `milieu` 1 ; `extremite` 2 (AM, B) ; `gravite` 2 (I milieu de [BC], G) ; `sommet` 1 (C).
 * - Aides : 1) la formule ; 2) posée pour l'instance (première coordonnée).
 */
import type { V3 } from "../communVectorielle";
import { add, mul, pointAleatoire, selonPoids, sub } from "../communVectorielle";

export type FamilleMG = "milieu" | "extremite" | "gravite" | "sommet";
export const CATALOGUE_VARIANTES: { id: FamilleMG; label: string }[] = [
  { id: "milieu", label: "Milieu d'un segment" },
  { id: "extremite", label: "Extrémité d'un segment dont on connaît le milieu" },
  { id: "gravite", label: "Centre de gravité d'un triangle" },
  { id: "sommet", label: "Sommet d'un triangle dont on connaît le centre de gravité" },
];

export interface ExerciceMG {
  famille: FamilleMG;
  A: V3;
  B: V3;
  C: V3;
}

function construire(famille: FamilleMG): ExerciceMG {
  for (;;) {
    const A = pointAleatoire(5);
    const B = pointAleatoire(5);
    const C = pointAleatoire(5);
    const ab = sub(B, A);
    if (Math.abs(ab.x) + Math.abs(ab.y) + Math.abs(ab.z) < 3) continue;
    // Pour le sommet manquant, G est donné à coordonnées entières : on construit C en conséquence.
    if (famille === "sommet") {
      const s = add(add(A, B), C);
      if ([s.x, s.y, s.z].some((c) => c % 3 !== 0)) continue;
    }
    // Milieu ⁄ extrémité : au moins une coordonnée demi-entière pour le milieu (sinon la moyenne se lit trop vite).
    if (famille === "milieu" && [ab.x, ab.y, ab.z].every((c) => c % 2 === 0)) continue;
    return { famille, A, B, C };
  }
}

export function construireAvecVarianteId(id: string): ExerciceMG {
  return construire((CATALOGUE_VARIANTES.find((c) => c.id === id)?.id ?? "milieu") as FamilleMG);
}
export function genererExerciceMG(): ExerciceMG {
  return construire(selonPoids<FamilleMG>(["milieu", "extremite", "gravite", "sommet"], [20, 25, 35, 20]));
}

export const milieuAB = (e: ExerciceMG) => mul(add(e.A, e.B), 0.5);
export const milieuBC = (e: ExerciceMG) => mul(add(e.B, e.C), 0.5);
export const gravite = (e: ExerciceMG) => mul(add(add(e.A, e.B), e.C), 1 / 3);
