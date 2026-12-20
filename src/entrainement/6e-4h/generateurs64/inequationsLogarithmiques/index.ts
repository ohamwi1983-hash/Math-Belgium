// Copie 6e (4h) de `6e-6h/generateurs6e/inequationsLogarithmiques/index.ts` (64gen6Log ← 6gen15, chantier GÉNÉRATEURS A du 14/12/2026) — copiée pour que les deux années puissent diverger.
import type { ExerciceInequationLogarithmique, SousTypeB, SousTypeC } from "../../../6e-6h/core6e/inequationsLogarithmiques.types";
import { tirerParmi } from "./aleatoire";
import { construireA } from "./familles/A";
import { construireB, construireBDirect, construireBRacine } from "./familles/B";
import { construireC } from "./familles/C";
import { construireD } from "./familles/D";
import { construireE } from "./familles/E";
import { construireF } from "./familles/F";

/**
 * Catalogue à granularité FINE pour `6gen15` — même principe que
 * `generateurs6e/inequationsExponentielles/index.ts` (6gen10) : chaque sous-type/famille est
 * forçable individuellement depuis le panneau dev. **Extension délibérée par rapport à 6gen10** :
 * la famille A n'a PAS de sous-type structurel, mais le tirage `base>1`/`base<1` reste le piège
 * pédagogique CENTRAL de ce générateur entier (rappelé dans chaque famille A/B/C/D) — un entretien
 * manuel exhaustif exige de pouvoir forcer les deux cas sans dépendre du hasard (retirer jusqu'à
 * tomber sur le bon signe). D'où des entrées `A-sup1`/`A-inf1` (et l'équivalent pour B/C/D)
 * qu'aucun catalogue de 6gen10 n'avait — `construireAvecFamilleId` boucle une génération normale
 * jusqu'à obtenir le signe de base demandé (retry borné, jamais un chemin de génération séparé
 * dupliqué).
 */
export type IdVarianteInequationLogarithmique =
  | "A-sup1"
  | "A-inf1"
  | "B-direct-sup1"
  | "B-direct-inf1"
  | "B-racine-sup1"
  | "B-racine-inf1"
  | "C-produit-sup1"
  | "C-produit-inf1"
  | "C-quotient-sup1"
  | "C-quotient-inf1"
  | "D-sup1"
  | "D-inf1"
  | "E"
  | "F";

/** 6e (4h) (64gen6, partie logarithmique, copie de 6gen15) : familles de l'ex. 50 du manuel 4h (« Pour aller plus
 * loin ») — A log_base(u) R k (ln(3x + 1) < 0, log₂(x + 1) ≤ 3, log_{1/2}(x − 5) > 1, log₀,₁(3x + 1) < −3), B comparaison
 * directe affine (ln(−x + 4) < ln x, log_{2/3}(x − 4) ≥ log_{2/3}(2 − x)), C logarithmes combinés en produit ou en quotient
 * (log(x + 2) + log(x + 1) < log 2, log_{1/2}(x − 1) − log_{1/2}(2x − 3) > −1). RETIRÉES du catalogue : B « avec racine »,
 * D (quadratique en log x), E (domaine vide par construction), F (base paramétrique a) — rien de tel au manuel 4h. Leur
 * code reste, hors catalogue. */
export const CATALOGUE_FAMILLES: { id: IdVarianteInequationLogarithmique; label: string }[] = [
  { id: "A-sup1", label: "A — logₐ(u) comparé à k, base > 1" },
  { id: "A-inf1", label: "A — logₐ(u) comparé à k, base < 1" },
  { id: "B-direct-sup1", label: "B — logₐ(u) comparé à logₐ(v), base > 1" },
  { id: "B-direct-inf1", label: "B — logₐ(u) comparé à logₐ(v), base < 1" },
  { id: "C-produit-sup1", label: "C — Combiner en un produit, base > 1" },
  { id: "C-produit-inf1", label: "C — Combiner en un produit, base < 1" },
  { id: "C-quotient-sup1", label: "C — Combiner en un quotient, base > 1" },
  { id: "C-quotient-inf1", label: "C — Combiner en un quotient, base < 1" },
];

const MAX_TENTATIVES_SIGNE = 200;

function construireAvecSigneImpose<T extends { baseSuperieureA1: boolean }>(generer: () => T, superieureA1: boolean): T {
  for (let i = 0; i < MAX_TENTATIVES_SIGNE; i++) {
    const ex = generer();
    if (ex.baseSuperieureA1 === superieureA1) return ex;
  }
  throw new Error("construireAvecSigneImpose : aucune instance du signe de base demandé trouvée après le nombre maximal de tentatives");
}

export function construireAvecFamilleId(id: IdVarianteInequationLogarithmique): ExerciceInequationLogarithmique {
  switch (id) {
    case "A-sup1":
      return construireAvecSigneImpose(construireA, true);
    case "A-inf1":
      return construireAvecSigneImpose(construireA, false);
    case "B-direct-sup1":
      return construireAvecSigneImpose(construireBDirect, true);
    case "B-direct-inf1":
      return construireAvecSigneImpose(construireBDirect, false);
    case "B-racine-sup1":
      return construireAvecSigneImpose(construireBRacine, true);
    case "B-racine-inf1":
      return construireAvecSigneImpose(construireBRacine, false);
    case "C-produit-sup1":
      return construireAvecSigneImpose(() => construireC("produit"), true);
    case "C-produit-inf1":
      return construireAvecSigneImpose(() => construireC("produit"), false);
    case "C-quotient-sup1":
      return construireAvecSigneImpose(() => construireC("quotient"), true);
    case "C-quotient-inf1":
      return construireAvecSigneImpose(() => construireC("quotient"), false);
    case "D-sup1":
      return construireAvecSigneImpose(construireD, true);
    case "D-inf1":
      return construireAvecSigneImpose(construireD, false);
    case "E":
      return construireE();
    case "F":
      return construireF();
  }
}

const SOUS_TYPES_B: SousTypeB[] = ["direct"];
const SOUS_TYPES_C: SousTypeC[] = ["produit", "quotient"];

/**
 * Tirage à 2 niveaux — famille ÉQUIPROBABLE parmi A/B/C/D/E/F (spec explicite : "Tirage aléatoire
 * d'1 famille parmi 6... équiprobable"), PUIS sous-type équiprobable À L'INTÉRIEUR de B/C — jamais
 * un tirage uniforme direct sur le catalogue fin, qui sur-représenterait B/C/D (2-4 entrées
 * chacune, dont le signe de base) par rapport à E/F (1 chacune).
 */
export function genererExerciceInequationLogarithmique(): ExerciceInequationLogarithmique {
  const famille = tirerParmi(["A", "B", "C"] as const);
  switch (famille) {
    case "A":
      return construireA();
    case "B":
      return construireB(tirerParmi(SOUS_TYPES_B));
    case "C":
      return construireC(tirerParmi(SOUS_TYPES_C));
  }
}
