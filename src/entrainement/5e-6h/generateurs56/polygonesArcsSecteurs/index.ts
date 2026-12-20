// Copie 5e (6h) de `5e-4h/generateurs5e/polygonesArcsSecteurs/index.ts` (56gen31 ← 5gen7, chantier D1 du 02/12/2026) — copiée pour que les deux années puissent diverger.
/**
 * Couche A (5e) — 5gen7 ("Polygones, arcs et secteurs : lecture de diagramme"). r et n tirés
 * indépendamment ; les écrans 3 ("arc multi-pas") et 5 ("secteur multi-pas") sont chacun inclus
 * avec probabilité 50%, INDÉPENDAMMENT l'un de l'autre (spec : "tiré aléatoirement, présent ou
 * non", jamais dit qu'ils devraient partager la même paire de sommets — voir CLAUDE.md section
 * 5gen7 pour la discussion complète de ce choix).
 */
import type { ExercicePolygonesArcsSecteurs, SegmentMultiPas } from "../../../5e-4h/core5e/polygonesArcsSecteurs.types";

const R_MIN = 1;
const R_MAX = 5;
const N_MIN = 5;
const N_MAX = 12;
const PROBABILITE_ECRAN_OPTIONNEL = 0.5;

function entierAleatoire(min: number, max: number): number {
  return min + Math.floor(Math.random() * (max - min + 1));
}

export function circonference(r: number): number {
  return 2 * Math.PI * r;
}
export function aireCercle(r: number): number {
  return Math.PI * r * r;
}
export function longueurArc(r: number, n: number, k: number): number {
  return (k * 2 * Math.PI * r) / n;
}
export function aireSecteur(r: number, n: number, k: number): number {
  return (k * Math.PI * r * r) / n;
}

/** Tire une paire de sommets à k crans d'écart (2 ≤ k ≤ floor(n/2)) — toujours réalisable pour
 * n≥5 (floor(n/2)≥2). */
export function tirerSegmentMultiPas(n: number): SegmentMultiPas {
  const indexDepart = entierAleatoire(0, n - 1);
  const kMax = Math.floor(n / 2);
  const k = entierAleatoire(2, kMax);
  const indexArrivee = (indexDepart + k) % n;
  return { indexDepart, indexArrivee, k };
}

/** Force la présence des 2 écrans optionnels ("arc multi-pas"/"secteur multi-pas") plutôt que de
 * la tirer aléatoirement — voir le panneau dev-only (`SelecteurVarianteDev`), CLAUDE.md section
 * 5gen7 : le seul point de tirage de haut niveau réellement présent dans ce générateur. */
export function construireAvecPresence(arcMultiPas: boolean, secteurMultiPas: boolean): ExercicePolygonesArcsSecteurs {
  const r = entierAleatoire(R_MIN, R_MAX);
  const n = entierAleatoire(N_MIN, N_MAX);
  return {
    r,
    n,
    arcMultiPas: arcMultiPas ? tirerSegmentMultiPas(n) : null,
    secteurMultiPas: secteurMultiPas ? tirerSegmentMultiPas(n) : null,
  };
}

export function genererExercicePolygonesArcsSecteurs(): ExercicePolygonesArcsSecteurs {
  return construireAvecPresence(Math.random() < PROBABILITE_ECRAN_OPTIONNEL, Math.random() < PROBABILITE_ECRAN_OPTIONNEL);
}

/** Variantes forçables — MÊME catalogue pour l'adaptateur d'export (`exportEvaluation.ts`) et pour
 * l'appli (`App5gen7.tsx`, lecture de `?code=`), avec les identifiants du sélecteur de l'appli
 * (« 00 » … « 11 » : présence de l'arc puis du secteur couvrant plusieurs côtés). Le code d'un
 * exercice imprimé encode l'indice dans CE tableau. */
export const CATALOGUE_VARIANTES_POLYGONES = [
  { id: "00", label: "Arc et secteur entre sommets consécutifs seulement" },
  { id: "10", label: "Avec un arc sur plusieurs côtés" },
  { id: "01", label: "Avec un secteur sur plusieurs côtés" },
  { id: "11", label: "Avec un arc et un secteur sur plusieurs côtés" },
];

export function genererPolygonesAvecVariante(id: string): ExercicePolygonesArcsSecteurs {
  return construireAvecPresence(id[0] === "1", id[1] === "1");
}
