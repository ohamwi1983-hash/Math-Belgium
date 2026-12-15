// Copie 6e (4h) de `6e-6h/core6e/denombrementCombine.types.ts` (64gen75 ← 6gen44, « Analyse combinatoire », chantier GÉNÉRATEURS A du chapitre 6, 14/12/2026) — copiée pour que les deux années puissent diverger.
/**
 * Couche A (6e) — types de `6gen44` « Dénombrement combiné et sélections contraintes » (6e ch. 7,
 * § 2). Refonte de l'audit du chapitre (lots B et C) : multinomiale calculable (n ≤ 15 : plus de
 * nombre de 29 chiffres à saisir), contextes en prose qui ne nomment pas la structure, Γ pour p ≥ 2,
 * comparaison discernables / indiscernables à verdict tiré, variante « anagrammes » (Mississippi).
 * Copie 6e (4h) `64gen75` : familles C (combinaisons avec répétition, discernables ⁄ indiscernables) et E (anagrammes,
 * faites par 64gen73) RETIRÉES ; restent A (groupes nommés), B (et ⁄ ou ⁄ rôle à part ⁄ un seul choix), D (deux personnes).
 */

export interface ExerciceDenombCombA {
  famille: "A";
  n: number;
  k: number;
  noms: string[];
  tailles: number[];
  /** Ce que l'on répartit (« élèves », « joueurs »…). */
  objets: string;
  resultat: number;
}

export type SousTypeDenombCombB = "roleDistingue" | "poolsSepares" | "memeContrainte" | "partitionComplementaire";

export interface ExerciceDenombCombB {
  famille: "B";
  sousType: SousTypeDenombCombB;
  /** Contexte (formules entre `$…$`). */
  contexte: string;
  n: number;
  k: number;
  n1: number;
  k1: number;
  n2: number;
  k2: number;
  resultat: number;
}

export type SousTypeDenombCombD = "exclusionPaire" | "coupleIndissociable" | "contrainteRiche";
export type TypeContrainteD = "exclusion" | "indissociable";

export interface ExerciceDenombCombD {
  famille: "D";
  sousType: SousTypeDenombCombD;
  typeContrainte: TypeContrainteD;
  contexte: string;
  n: number;
  k: number;
  terme1: number;
  terme2: number;
  resultatFinal: number;
}

export type ExerciceDenombrementCombine = ExerciceDenombCombA | ExerciceDenombCombB | ExerciceDenombCombD;

export type FamilleDenombrementCombine = ExerciceDenombrementCombine["famille"];
