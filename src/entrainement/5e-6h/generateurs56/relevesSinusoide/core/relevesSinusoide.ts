// Copie 5e (6h) de `5e-4h/core5e/relevesSinusoide.ts` (56gen41 ← 5gen57, chantier D2 du 02/12/2026) — copiée pour que les deux années puissent diverger.
/**
 * Couche core — `56gen41` « Modéliser des relevés réels par une sinusoïde » (5e (6h), « Fonctions
 * trigonométriques », point « Modéliser »). Copie enrichie de 5gen57 :
 * - l'étape « durée au-dessus d'un seuil » (une inéquation) est RETIRÉE (équations et inéquations hors du
 *   chapitre, décision du professeur du 02/12/2026) ;
 * - quatre relevés AJOUTÉS EN FIN de catalogue, tirés des exercices du manuel : Juneau (durée du jour, extrêmes en
 *   h min s), Uccle (températures minimales mensuelles réelles, comparaison modèle / relevés), marée de la règle
 *   des douzièmes (comparaison règle / modèle), températures d'une journée (instant du maximum à déduire).
 * Les relevés des trois contextes d'origine sont les valeurs du modèle arrondies ; ceux d'Uccle sont réels
 * (le modèle s'en écarte, c'est ce que l'écran « écart » fait mesurer).
 */

export type VarianteReleves = "maree" | "jour" | "temperature" | "juneau" | "uccle" | "maree12" | "temp24h";

export interface LigneReleve {
  /** Libellé lisible (« pleine mer », « 21 juin », « janvier »). */
  libelle: string;
  t: number;
  valeur: number;
  /** Heure « 3 h 12 » (marées). */
  heure?: string;
}

/** Comparaison d'une ligne du tableau avec le modèle (Uccle : relevé réel ; marée : règle des douzièmes). */
export interface EcartReleve {
  libelle: string;
  t: number;
  valeurTable: number;
  modele: number;
  /** valeur du tableau − valeur du modèle. */
  ecart: number;
}

/** Températures d'une journée : comment l'énoncé situe le maximum. */
export interface Indice24h {
  type: "min" | "moyenne" | "deuxMoyennes";
  /** Heure donnée (minimum, première moyenne, ou première des deux moyennes). */
  h: number;
}

export interface ExerciceRelevesSinusoide {
  variante: VarianteReleves;
  /** Lieu (« un port de la mer du Nord », « Bruxelles »…). */
  lieu: string;
  /** Unité de la grandeur et du temps. */
  unite: string;
  uniteTemps: string;
  /** Décimales de la grandeur dans le tableau. */
  decimales: number;
  releves: LigneReleve[];
  max: number;
  min: number;
  T: number;
  /** T lue entre deux maximums (marée) ou donnée (un an, un jour). */
  tDonnee: boolean;
  tMax: number;
  tMin: number;
  A: number;
  b: number;
  omega: number;
  phi: number;
  /** Prévision : instant et libellé (« à 7 h », « le 1er mai »). */
  tPrev: number;
  libellePrev: string;
  prevision: number;
  /** Décimales de la prévision demandée. */
  decimalesPrev: number;
  /** Écran « écart » (Uccle, marée des douzièmes) ; `null` sinon. */
  ecart: EcartReleve | null;
  /** Températures d'une journée : indice donné pour l'instant du maximum. */
  indice24h?: Indice24h;
  cleCollecteur: string;
}

export function modele(e: ExerciceRelevesSinusoide, t: number): number {
  return e.A * Math.sin(e.omega * t + e.phi) + e.b;
}
