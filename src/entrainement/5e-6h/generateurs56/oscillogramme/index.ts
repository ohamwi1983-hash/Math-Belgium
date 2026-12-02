import type { Rat } from "../communOndes/outilsOndes";
import { entre, moins, parmi, rat, reduirePhase } from "../communOndes/outilsOndes";

/**
 * `56gen50` — « Tension et courant alternatifs : lire un oscillogramme » (5e (6h), « Fonctions trigonométriques »,
 * point 11 `ondes-marees`, exercices 19 et 20 du manuel). Couche A : types et générateur (`Math.random()` seul).
 *
 * Variantes : `oscillogramme` — écran d'oscilloscope quadrillé (sensibilités horizontale en ms par division et
 * verticale en V par division), U(t) = a sin(ωt + φ) avec t en secondes : a, T et f, ω exacte (multiple de π),
 * φ par l'abscisse d'un maximum M (ωt_M + φ = π/2, ramené dans ]−π ; π]) ; `courant` — i(t) = I_max sin(100πt + φ)
 * (réseau à 50 Hz) sur un quadrillage gradué en secondes et en ampères : T = 0,02 s et f = 50 Hz depuis ω, I_max lu,
 * φ par le premier maximum, i(0) calculé (valeur exacte). Le maximum tombe toujours sur une ligne du quadrillage.
 */

export type VarianteOscillogramme = "oscillogramme" | "courant";

export interface ExerciceOscillogramme {
  variante: VarianteOscillogramme;
  /** Amplitude (V ou A). */
  a: number;
  /** Période en millisecondes. */
  Tms: number;
  /** Sensibilités : ms (oscillogramme) ou s (courant) par carreau ; V ou A par carreau. */
  pasT: number;
  pasY: number;
  /** Carreaux par période et rang du carreau du premier maximum (t_M = j · pasT). */
  n: number;
  j: number;
  /** Déphasage (en tours de π), dans ]−π ; π] ; avant réduction : π/2 − ωt_M. */
  phiBrut: Rat;
  phi: Rat;
  /** Nombre de carreaux affichés en t et en ordonnée (de −ny/2 à ny/2). */
  nx: number;
  ny: number;
  cleCollecteur: string;
}

export const CATALOGUE_VARIANTES: { id: VarianteOscillogramme; label: string }[] = [
  { id: "oscillogramme", label: "Oscillogramme d'une tension : a, T, f, ω et φ" },
  { id: "courant", label: "Courant alternatif i(t) = I_max sin(100πt + φ) : T, f, I_max, φ et i(0)" },
];

/** (ms par division, divisions par période) : périodes dont 1000/T est entier. */
const OSCILLO: [number, number][] = [
  [0.5, 4],
  [0.5, 8],
  [0.5, 10],
  [1, 4],
  [1, 8],
  [1, 10],
  [2, 4],
  [2, 10],
  [5, 4],
  [5, 8],
  [5, 10],
];

export const tMs = (e: ExerciceOscillogramme) => (e.variante === "oscillogramme" ? e.j * e.pasT : e.j * e.pasT * 1000);
/** ω en multiple de π (rad/s) : 2π / T. */
export const omegaSurPi = (e: ExerciceOscillogramme) => 2000 / e.Tms;
export const frequence = (e: ExerciceOscillogramme) => 1000 / e.Tms;

function construire(variante: VarianteOscillogramme): ExerciceOscillogramme {
  if (variante === "oscillogramme") {
    const [pasT, n] = parmi(OSCILLO);
    const pasY = parmi([0.5, 1, 2, 5]);
    const nv = entre(2, 4);
    const j = entre(0, n - 1);
    // φ = π/2 − 2πj/n.
    const phiBrut = moins(rat(1, 2), rat(2 * j, n));
    const phi = reduirePhase(phiBrut);
    return { variante, a: nv * pasY, Tms: pasT * n, pasT, pasY, n, j, phiBrut, phi, nx: Math.min(24, 2 * n + (n === 4 ? 4 : 2)), ny: 2 * (nv + 1), cleCollecteur: `oscillo/n${n}/j${j}` };
  }
  const a = entre(1, 4);
  const pasY = a <= 2 ? 0.5 : 1;
  const j = entre(0, 7);
  const phiBrut = moins(rat(1, 2), rat(j, 4));
  const phi = reduirePhase(phiBrut);
  return { variante, a, Tms: 20, pasT: 0.0025, pasY, n: 8, j, phiBrut, phi, nx: 20, ny: 2 * (Math.round(a / pasY) + 1), cleCollecteur: `courant/j${j}` };
}

export function construireAvecVarianteId(id: string): ExerciceOscillogramme {
  return construire(id === "courant" ? "courant" : "oscillogramme");
}

export function genererExerciceOscillogramme(): ExerciceOscillogramme {
  return construireAvecVarianteId(parmi(CATALOGUE_VARIANTES).id);
}

/** Valeur du signal en t (secondes). */
export function signal(e: ExerciceOscillogramme, tS: number): number {
  return e.a * Math.sin(omegaSurPi(e) * Math.PI * tS + (e.phi.n / e.phi.d) * Math.PI);
}
