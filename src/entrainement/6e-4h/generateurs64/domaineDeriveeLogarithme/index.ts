// Copie 6e (4h) de `6e-6h/generateurs6e/domaineDeriveeLogarithme/index.ts` (64gen8 ← 6gen16, chantier GÉNÉRATEURS A du 14/12/2026) — copiée pour que les deux années puissent diverger.
import type { ExerciceDomaineDeriveeLogarithme, FamilleDomaineDeriveeLogarithme } from "../../../6e-6h/core6e/domaineDeriveeLogarithme.types";
import { construireA } from "./familles/A";
import { construireB } from "./familles/B";
import { construireC } from "./familles/C";
import { construireD } from "./familles/D";
import { construireE } from "./familles/E";
import { construireF } from "./familles/F";
import { construireG } from "./familles/G";

/** 6e (4h) (64gen8, copie de 6gen16) : familles A à E gardées (ex. 25 et 26 du manuel 4h : ln(3x − x²), log(4 + x²),
 * log₃(2x + 7), log₀,₅(x² − 5x + 6), log₄ √(1 − x²), x ln x − x, ln x/(2x), (ln x)³ − ln x³, ln((3x + 2)/(3x − 2))…) ;
 * F « synthèse transversale » (arcsin, hyperboliques) et G « dérivation logarithmique » RETIRÉES (le manuel 4h ne fait
 * ni cyclométrique ni dérivation logarithmique). Leur code reste, hors catalogue. */
export const CATALOGUE_FAMILLES: { id: FamilleDomaineDeriveeLogarithme; label: string }[] = [
  { id: "A", label: "A — Application directe" },
  { id: "B", label: "B — Domaine avec une racine ou un second degré" },
  { id: "C", label: "C — Produit avec terme logarithmique" },
  { id: "D", label: "D — Quotient avec terme logarithmique" },
  { id: "E", label: "E — Simplifier avant de dériver" },
];

const CONSTRUCTEURS: Record<FamilleDomaineDeriveeLogarithme, () => ExerciceDomaineDeriveeLogarithme> = {
  A: construireA,
  B: construireB,
  C: construireC,
  D: construireD,
  E: construireE,
  F: construireF,
  G: construireG,
};

export function construireAvecFamilleId(familleId: FamilleDomaineDeriveeLogarithme): ExerciceDomaineDeriveeLogarithme {
  return CONSTRUCTEURS[familleId]();
}

/** Tirage ÉQUIPROBABLE parmi les 7 familles (spec : "Tirage aléatoire d'1 famille parmi 7 (A à G,
 * équiprobable)"). */
export function tirerFamilleEquiprobable(): FamilleDomaineDeriveeLogarithme {
  return CATALOGUE_FAMILLES[Math.floor(Math.random() * CATALOGUE_FAMILLES.length)].id;
}

export function genererExerciceDomaineDeriveeLogarithme(): ExerciceDomaineDeriveeLogarithme {
  return construireAvecFamilleId(tirerFamilleEquiprobable());
}
