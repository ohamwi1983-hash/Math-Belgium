import { entre, pileOuFace } from "../communOndes/outilsOndes";

/**
 * `56gen49` — « Règle des douzièmes : hauteur de la marée » (5e (6h), « Fonctions trigonométriques », point 11
 * `ondes-marees`, exercice 16 du manuel). Couche A : types et générateur (`Math.random()` seul, pour `?code=`).
 *
 * Une marée montante (basse mer → pleine mer) ou descendante (pleine mer → basse mer) dure D minutes ; l'heure-marée
 * vaut D/6 (D multiple de 6 : heure-marée entière, sans l'arrondi du manuel — 323/6 ≈ 54 donne 11 h 17 au lieu de
 * 11 h 16). Pendant les heures-marée successives, la mer monte (ou descend) de 1, 2, 3, 3, 2, 1 douzièmes du marnage
 * M = |pleine mer − basse mer|, multiple de 0,12 m (un douzième s'écrit au centième). On demande la hauteur après
 * k heures-marée (k de 1 à 5) et on la compare au modèle sinusoïdal h(t) = b ∓ A cos(πt/D). Aucune question « à
 * quelle heure… » (ce serait une équation, hors du chapitre).
 */

export type VarianteDouziemes = "montante" | "descendante";

export interface ExerciceDouziemes {
  variante: VarianteDouziemes;
  /** Heure du début de la marée (minutes depuis minuit). */
  debut: number;
  /** Durée de la marée (min), multiple de 6. */
  D: number;
  /** Hauteurs (m) à basse mer et à pleine mer. */
  basse: number;
  pleine: number;
  /** Nombre d'heures-marée écoulées (1 à 5). */
  k: number;
  cleCollecteur: string;
}

export const CUMUL_DOUZIEMES = [0, 1, 3, 6, 9, 11, 12];

export const CATALOGUE_VARIANTES: { id: VarianteDouziemes; label: string }[] = [
  { id: "montante", label: "Marée montante : de la basse mer à la pleine mer" },
  { id: "descendante", label: "Marée descendante : de la pleine mer à la basse mer" },
];

export const heureMaree = (e: ExerciceDouziemes) => e.D / 6;
export const marnage = (e: ExerciceDouziemes) => Math.round((e.pleine - e.basse) * 100) / 100;
export const fin = (e: ExerciceDouziemes) => e.debut + e.D;
export const instant = (e: ExerciceDouziemes) => e.debut + e.k * heureMaree(e);
export const fractionCumulee = (e: ExerciceDouziemes) => CUMUL_DOUZIEMES[e.k] / 12;
/** Hauteur par la règle des douzièmes après k heures-marée. */
export function hauteurRegle(e: ExerciceDouziemes): number {
  const v = (CUMUL_DOUZIEMES[e.k] * marnage(e)) / 12;
  return Math.round((e.variante === "montante" ? e.basse + v : e.pleine - v) * 1e6) / 1e6;
}
/** Modèle sinusoïdal : h(t) = b ∓ A cos(πt/D), t en minutes depuis le début de la marée. */
export const milieu = (e: ExerciceDouziemes) => (e.basse + e.pleine) / 2;
export const demiMarnage = (e: ExerciceDouziemes) => marnage(e) / 2;
export function hauteurModele(e: ExerciceDouziemes, t = e.k * heureMaree(e)): number {
  const c = Math.cos((Math.PI * t) / e.D);
  return e.variante === "montante" ? milieu(e) - demiMarnage(e) * c : milieu(e) + demiMarnage(e) * c;
}

function construire(variante: VarianteDouziemes): ExerciceDouziemes {
  const D = 6 * entre(55, 66);
  const debut = entre(0, 15 * 60 + 59);
  const basse = entre(10, 70) * 0.05;
  const M = 0.12 * entre(25, 96);
  const pleine = Math.round((basse + M) * 100) / 100;
  const k = entre(1, 5);
  return { variante, debut, D, basse: Math.round(basse * 100) / 100, pleine, k, cleCollecteur: `${variante}/k${k}` };
}

export function construireAvecVarianteId(id: string): ExerciceDouziemes {
  return construire(id === "descendante" ? "descendante" : "montante");
}

export function genererExerciceDouziemes(): ExerciceDouziemes {
  return construire(pileOuFace() ? "montante" : "descendante");
}

