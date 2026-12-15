// Copie 6e (4h) de `6e-6h/moteur6e/typesDenombrementCombine.ts` (64gen75 ← 6gen44, « Analyse combinatoire », chantier GÉNÉRATEURS A du chapitre 6, 14/12/2026) — copiée pour que les deux années puissent diverger.
import type { ExerciceDenombrementCombine } from "../core/denombrementCombine.types";

/**
 * Écrans de `6gen44` (6e ch. 7, § 2). A : formule (forme vérifiée : « ! » ou C exigé), puis calcul ;
 * B : structure (choix fermé seul), calcul ; C répétition : formule, calcul ; C comparaison : formule
 * (choix fermé seul), calcul ; D : contrainte (choix fermé seul), deux termes, résultat ; E : formule,
 * nombre de mots, nombre d'anagrammes.
 */
export type PhaseDenombrementCombine = "aEcran1" | "aEcran2" | "bEcran1" | "bEcran2" | "dEcran1" | "dEcran2" | "dEcran3";

export function phasesPourExercice(e: ExerciceDenombrementCombine): PhaseDenombrementCombine[] {
  switch (e.famille) {
    case "A":
      return ["aEcran1", "aEcran2"];
    case "B":
      return ["bEcran1", "bEcran2"];
    case "D":
      return ["dEcran1", "dEcran2", "dEcran3"];
  }
}

export function estChoixDenombrementCombine(_e: ExerciceDenombrementCombine, p: PhaseDenombrementCombine): boolean {
  return p === "bEcran1" || p === "dEcran1";
}
