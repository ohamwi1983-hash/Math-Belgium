// Copie 6e (4h) de `6e-6h/generateurs6e/domaineDeriveeExponentielles/index.ts` (64gen7 ← 6gen7, chantier GÉNÉRATEURS A du 14/12/2026) — copiée pour que les deux années puissent diverger.
import type { ExerciceDomaineDeriveeExponentielle, FamilleDomaineDeriveeExponentielle } from "../../../6e-6h/core6e/domaineDeriveeExponentielles.types";
import { construireA } from "./familles/A";
import { construireB } from "./familles/B";
import { construireC } from "./familles/C";
import { construireD } from "./familles/D";
import { construireE } from "./familles/E";
import { construireF } from "./familles/F";

/** 6e (4h) (64gen7, copie de 6gen7) : familles A à E gardées (ex. 25 et 26 du manuel 4h : e^{3x}, (eˣ − 1)², 2^{√(x²−1)},
 * e^{1/x}, x²·e^{√x}, eˣ/(x − 3), (eˣ + 3)/(2x), 1/e^{3x−1}…) ; F « composition triple (trig / cyclométrique) » RETIRÉE
 * (arccos : rien de cyclométrique en 6e (4h)). Son code reste, hors catalogue. */
export const CATALOGUE_FAMILLES: { id: FamilleDomaineDeriveeExponentielle; label: string }[] = [
  { id: "A", label: "A — Application directe" },
  { id: "B", label: "B — Exposant à domaine restreint" },
  { id: "C", label: "C — Produit avec terme exponentiel" },
  { id: "D", label: "D — Quotient avec terme exponentiel" },
  { id: "E", label: "E — Simplifier avant de dériver" },
];

const CONSTRUCTEURS: Record<FamilleDomaineDeriveeExponentielle, () => ExerciceDomaineDeriveeExponentielle> = {
  A: construireA,
  B: construireB,
  C: construireC,
  D: construireD,
  E: construireE,
  F: construireF,
};

export function construireAvecFamilleId(familleId: FamilleDomaineDeriveeExponentielle): ExerciceDomaineDeriveeExponentielle {
  return CONSTRUCTEURS[familleId]();
}

/** Tirage ÉQUIPROBABLE parmi les 6 familles (spec : aucune pondération demandée pour ce
 * générateur — contrairement à `6gen6`, dont la famille G, instance unique, est délibérément plus
 * rare). */
export function tirerFamilleEquiprobable(): FamilleDomaineDeriveeExponentielle {
  return CATALOGUE_FAMILLES[Math.floor(Math.random() * CATALOGUE_FAMILLES.length)].id;
}

export function genererExerciceDomaineDeriveeExponentielle(): ExerciceDomaineDeriveeExponentielle {
  return construireAvecFamilleId(tirerFamilleEquiprobable());
}
