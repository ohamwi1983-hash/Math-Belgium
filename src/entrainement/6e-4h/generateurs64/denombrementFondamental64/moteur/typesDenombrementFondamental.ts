// Copie 6e (4h) de `6e-6h/moteur6e/typesDenombrementFondamental.ts` (64gen70 ← 6gen43, « Analyse combinatoire », chantier GÉNÉRATEURS A du chapitre 6, 14/12/2026) — copiée pour que les deux années puissent diverger.
import type { ExerciceDenombrementFondamental } from "../core/denombrementFondamental.types";

/**
 * Écrans de `6gen43` (6e ch. 7, § 1). Famille A : un écran par liste de valeurs attendues
 * (`valeursEcrans`, 1 à 3) ; B : 1 ; C : groupement (choix fermé, seul sur son écran), puis calcul ; D : unités,
 * rangement des unités, résultat. (6e (4h) : B « inverse » et E circulaire retirées.)
 */
export type PhaseDenombrementFondamental = "a1" | "a2" | "a3" | "b1" | "c1" | "c2" | "d1" | "d2" | "d3";

export function phasesPourExercice(e: ExerciceDenombrementFondamental): PhaseDenombrementFondamental[] {
  switch (e.famille) {
    case "A":
      return (["a1", "a2", "a3"] as const).slice(0, e.valeursEcrans.length);
    case "B":
      return ["b1"];
    case "C":
      return ["c1", "c2"];
    case "D":
      return ["d1", "d2", "d3"];
  }
}

export function estChoixDenombrementFondamental(_e: ExerciceDenombrementFondamental, p: PhaseDenombrementFondamental): boolean {
  return p === "c1";
}
