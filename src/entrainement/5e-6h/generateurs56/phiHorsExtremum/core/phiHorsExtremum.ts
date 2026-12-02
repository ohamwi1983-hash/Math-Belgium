// Copie 5e (6h) de `5e-4h/core5e/phiHorsExtremum.ts` (56gen38 ← 5gen54, chantier D2 du 02/12/2026) — copiée pour que les deux années puissent diverger.
import type { Q } from "../../../../5e-4h/ui5e/nombresTrigo";

/**
 * Couche core — `5gen54` « Choisir φ quand le départ n'est pas un extremum » (5e ch. 2, § 8, second
 * exemple de la grande roue). Modèle f(t) = A sin(ωt + φ) + b, A > 0, ω > 0, φ ∈ ]−π ; π].
 */

/** 5e (6h) : « roueForaine » AJOUTÉE EN FIN de catalogue (roue foraine de l'exploration du manuel : diamètre,
 * point le plus haut, nacelles, tours par heure, angle de départ en degrés). */
export type VariantePhi = "roue" | "extremes" | "roueForaine";
export type ModePhi = "exact" | "calcul";
export type SensDepart = "monte" | "descend";

export interface ContextePhi {
  id: string;
  variante: VariantePhi;
  /** Unité de la grandeur (« m », « cm », « °C »). */
  unite: string;
  /** Unité de temps, au long (« minutes ») et en abrégé (« min »). */
  tempsLong: string;
  tempsCourt: string;
  /** Nom de la fonction (« h », « T »). */
  nomFonction: string;
  /** Verbes de départ : « monte » / « descend », « augmente » / « diminue ». */
  verbeMonte: string;
  verbeDescend: string;
  /** Sujet du verbe (« la nacelle », « la mer »…). */
  sujet: string;
  /** Question du maximum (« la nacelle est-elle au plus haut »). */
  phraseMax: string;
  /** Même chose, forme affirmative (« la nacelle est au plus haut », « a lieu la pleine mer »). */
  phraseMaxDecl: string;
  /** Décimales de la grandeur. */
  decimales: number;
}

export interface ExercicePhiHorsExtremum {
  variante: VariantePhi;
  mode: ModePhi;
  contexte: ContextePhi;
  /** Rayon et hauteur du centre (variante « roue »). */
  r?: number;
  h?: number;
  /** Variante « roueForaine » : diamètre (m), point le plus haut (m), nombre de nacelles (donnée inutile, comme
   * dans le manuel), tours par heure, angle de départ en degrés (signé : au-dessus / au-dessous de l'horizontale
   * qui passe par le centre). */
  diametre?: number;
  sommet?: number;
  nacelles?: number;
  toursHeure?: number;
  angleDepart?: number;
  max: number;
  min: number;
  /** Période (exacte, rationnelle). */
  T: Q;
  y0: number;
  sens: SensDepart;
  A: number;
  b: number;
  /** ω = (2/T)·π, exact. */
  omegaPi: Q;
  omega: number;
  /** m = sin φ = (y₀ − b)/A, exact. */
  m: Q;
  /** Candidats exacts (mode « exact ») en multiples de π, sinon null. */
  phi1Pi: Q | null;
  phi2Pi: Q | null;
  phi1: number;
  phi2: number;
  /** φ retenu (φ₁ si la grandeur monte, φ₂ sinon : cos φ₁ > 0 > cos φ₂). */
  phi: number;
  phiPi: Q | null;
  /** Premier instant t > 0 du maximum ; exact (multiple rationnel de l'unité de temps) en mode « exact ». */
  tMax: number;
  tMaxQ: Q | null;
  /** Ordre d'affichage des trois options du choix fermé. */
  ordreOptions: ("phi1" | "phi2" | "deux")[];
}

export function f(e: ExercicePhiHorsExtremum, t: number, phi = e.phi): number {
  return e.A * Math.sin(e.omega * t + phi) + e.b;
}
