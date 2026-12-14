// Copie 6e (4h) de `6e-6h/generateurs6e/inequationsExponentielles/index.ts` (64gen6Expo ← 6gen10, chantier GÉNÉRATEURS A du 14/12/2026) — copiée pour que les deux années puissent diverger.
import type { ExerciceInequationExponentielle, SousTypeC, SousTypeD } from "../../../6e-6h/core6e/inequationsExponentielles.types";
import { tirerParmi } from "./aleatoire";
import { construireA } from "./familles/A";
import { construireB } from "./familles/B";
import { construireC } from "./familles/C";
import { construireD } from "./familles/D";
import { construireE } from "./familles/E";

/**
 * Catalogue à granularité FINE (7 entrées — A/B/D1/D2 famille pleine, C-f/C-k et D-constant/
 * D-variable comme sous-types distincts) — même principe que `equationsExponentielles/index.ts`
 * (6gen9) : forcer chaque sous-type individuellement depuis le panneau dev, sans dépendre du
 * hasard.
 */
export type IdVarianteInequationExponentielle = "A" | "B" | "C-f" | "C-k" | "D-constant" | "D-variable" | "E";

/** 6e (4h) (64gen6, partie exponentielle, copie de 6gen10) : familles de l'ex. 49 du manuel 4h (« Pour aller plus
 * loin ») — A même base (2^{x+1} ≤ 4, (0,125)^{1−3x} > 4^{2x+3}, 3^{x²−2} ≤ 1/3), B multiple d'une puissance comparé à un
 * nombre (eˣ − 2 > 0, 4e^{−x} ≤ −1, (2/5)ˣ < 3), C-f x(eˣ − 1) ≥ 0, D produits (e^x − 2)(4 − eˣ) ≤ 0, (5·2ˣ + 1)(3 − 2ˣ) > 0.
 * RETIRÉES du catalogue : C-k (deux bases, trinôme en exposant, logarithmes des deux membres) et E (bases différentes,
 * même exposant) — aucun exercice de ce type au manuel 4h. Leur code reste, hors catalogue. */
export const CATALOGUE_FAMILLES: { id: IdVarianteInequationExponentielle; label: string }[] = [
  { id: "A", label: "A — Même base" },
  { id: "B", label: "B — Multiple d'une puissance comparé à un nombre" },
  { id: "C-f", label: "C — Produit x·(aˣ − 1)" },
  { id: "D-constant", label: "D — Produit, 1 facteur à signe constant" },
  { id: "D-variable", label: "D — Produit, 2 facteurs variables (tableau de signes)" },
];

export function construireAvecFamilleId(id: IdVarianteInequationExponentielle): ExerciceInequationExponentielle {
  switch (id) {
    case "A":
      return construireA();
    case "B":
      return construireB();
    case "C-f":
      return construireC("f");
    case "C-k":
      return construireC("k");
    case "D-constant":
      return construireD("constant");
    case "D-variable":
      return construireD("variable");
    case "E":
      return construireE();
  }
}

const SOUS_TYPES_C: SousTypeC[] = ["f"];
const SOUS_TYPES_D: SousTypeD[] = ["constant", "variable"];

/**
 * Tirage à 2 niveaux — famille ÉQUIPROBABLE parmi A/B/C/D/E (spec explicite : "Tirage aléatoire
 * d'1 famille parmi 5 ... équiprobable"), PUIS sous-type équiprobable À L'INTÉRIEUR de C/D —
 * jamais un tirage uniforme direct sur les 7 entrées du catalogue, qui sur-représenterait C/D (2
 * entrées chacune) par rapport à A/B/E (1 entrée chacune).
 */
export function genererExerciceInequationExponentielle(): ExerciceInequationExponentielle {
  const famille = tirerParmi(["A", "B", "C", "D"] as const);
  switch (famille) {
    case "A":
      return construireA();
    case "B":
      return construireB();
    case "C":
      return construireC(tirerParmi(SOUS_TYPES_C));
    case "D":
      return construireD(tirerParmi(SOUS_TYPES_D));
  }
}
