// Copie 6e (4h) de `6e-6h/core6e/quelleFormule.ts` (64gen71 ← 6gen100, « Analyse combinatoire », chantier GÉNÉRATEURS A du chapitre 6, 14/12/2026) — copiée pour que les deux années puissent diverger.
import { arr, comb, fact, multinomiale } from "../../../../6e-6h/ui6e/nombresCombinatoireLotH";

/**
 * Couche A — modèle de `6gen100` « Quelle formule ? Reconnaître le groupement » (6e ch. 7, § 1).
 * Le TYPE de groupement est le verdict : tiré à parts égales AVANT le contexte et les nombres. Les
 * réponses aux trois questions du cours (ordre ? répétition ? tous utilisés ?) découlent du type ;
 * la troisième n'est posée que si l'ordre compte (méthode du cours).
 *
 * Copie 6e (4h) `64gen71` : les CINQ groupements du schéma de décision du manuel 4h (synthèse 5, fig. 1) —
 * arrangement simple, combinaison simple, permutation simple, arrangement avec répétition, permutation avec
 * répétition. Retirés : combinaison avec répétition et permutation circulaire (pas au manuel 4h). Comme dans le
 * schéma du manuel, si l'ordre ne compte pas, c'est une combinaison : les questions 2 (répétition) et 3 (tous
 * utilisés) ne sont posées que si l'ordre compte.
 */

export type Type100 = "arrangement" | "combinaison" | "permutation" | "arrRep" | "permRep";
export type Phase100 = "ordre" | "repetition" | "tous" | "type" | "calcul";

export const TYPES_100: Type100[] = ["arrangement", "combinaison", "permutation", "arrRep", "permRep"];

export type Contexte100 =
  | "podium"
  | "bureau"
  | "codeDistinct"
  | "comite"
  | "cartes"
  | "pizza"
  | "poignees"
  | "livres"
  | "oral"
  | "photo"
  | "pin"
  | "motsLettres"
  | "urneRemise"
  | "mot"
  | "boules"
  | "groupes"
  | "saison";

export interface Exercice100 {
  type: Type100;
  contexte: Contexte100;
  n: number;
  p: number;
  /** Permutation avec répétition : effectifs des éléments identiques (somme n). */
  effectifs?: number[];
  /** Mot dont on permute les lettres (contexte `mot`). */
  mot?: string;
}

export const REPONSES_100: Record<Type100, { ordre: boolean; repetition: boolean; tous: boolean | null }> = {
  arrangement: { ordre: true, repetition: false, tous: false },
  combinaison: { ordre: false, repetition: false, tous: null },
  permutation: { ordre: true, repetition: false, tous: true },
  arrRep: { ordre: true, repetition: true, tous: false },
  permRep: { ordre: true, repetition: true, tous: true },
};

export function phases100(e: Exercice100): Phase100[] {
  // Schéma du manuel 4h : « l'ordre a-t-il de l'importance ? » non → combinaison (pas de question 2 ni 3).
  return REPONSES_100[e.type].ordre ? ["ordre", "repetition", "tous", "type", "calcul"] : ["ordre", "type", "calcul"];
}

export function valeur100(e: Exercice100): number {
  switch (e.type) {
    case "arrangement":
      return arr(e.n, e.p);
    case "combinaison":
      return comb(e.n, e.p);
    case "permutation":
      return fact(e.n);
    case "arrRep":
      return e.n ** e.p;
    case "permRep":
      return multinomiale(e.n, e.effectifs ?? []);
  }
}
