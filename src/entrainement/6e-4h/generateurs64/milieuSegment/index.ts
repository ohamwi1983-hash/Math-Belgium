// Copie 6e (4h) de `5e-6h/generateurs56/milieuGravite/index.ts` (64gen34 ← 56gen139, chantier GÉNÉRATEURS A du chapitre 3 « Calcul vectoriel dans l'espace », 14/12/2026) — copiée pour que les deux années puissent diverger.
/**
 * `64gen34` — « Milieu d'un segment » (6e (4h), « Calcul vectoriel dans l'espace », coordonnées du milieu ; manuel 4h :
 * synthèse 4 (3.9 : coordonnées du milieu, justifiées par le parallélogramme ; remarque AM = MB), exercices 6 b (centres de
 * faces et centre d'un cube = milieux de diagonales) et 7 (retrouver la formule du milieu avec AM = MB)). Copie de
 * 56gen139 (5e (6h)) « Milieu et centre de gravité ». Chantier GÉNÉRATEURS A du 14/12/2026.
 *
 * Familles : `milieu` et `extremite` GARDÉES (milieu d'un segment ; extrémité B quand on connaît A et le milieu M, avec
 * AB = 2·AM — la remarque AM = MB du manuel) ; `gravite` et `sommet` RETIRÉES (centre de gravité d'un triangle : pas au
 * manuel 4h).
 *
 * DÉCOMPOSITION
 * - Raisonnement : milieu = moyenne des coordonnées ; extrémité B d'un segment dont on connaît A et le milieu M :
 *   AB = 2·AM, donc B = A + 2·AM.
 * - Pièges : demi-différence, somme non divisée, M + AM (on retrouve… M), facteur 2 oublié.
 * - Écrans : `milieu` 1 ; `extremite` 2 (AM, B).
 * - Aides : 1) la formule ; 2) posée pour l'instance (première coordonnée).
 */
import type { V3 } from "../../../5e-6h/generateurs56/communVectorielle";
import { add, mul, pointAleatoire, selonPoids, sub } from "../../../5e-6h/generateurs56/communVectorielle";

export type FamilleMG = "milieu" | "extremite";
export const CATALOGUE_VARIANTES: { id: FamilleMG; label: string }[] = [
  { id: "milieu", label: "Milieu d'un segment" },
  { id: "extremite", label: "Extrémité d'un segment dont on connaît le milieu" },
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
    // Milieu ⁄ extrémité : au moins une coordonnée demi-entière pour le milieu (sinon la moyenne se lit trop vite).
    if (famille === "milieu" && [ab.x, ab.y, ab.z].every((c) => c % 2 === 0)) continue;
    return { famille, A, B, C };
  }
}

export function construireAvecVarianteId(id: string): ExerciceMG {
  return construire((CATALOGUE_VARIANTES.find((c) => c.id === id)?.id ?? "milieu") as FamilleMG);
}
export function genererExerciceMG(): ExerciceMG {
  return construire(selonPoids<FamilleMG>(["milieu", "extremite"], [50, 50]));
}

export const milieuAB = (e: ExerciceMG) => mul(add(e.A, e.B), 0.5);
