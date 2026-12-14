// Copie 6e (4h) de `src/entrainement/6e-6h/generateurs6e/calculAires/index.ts` (64gen22, « Intégrales et primitives »).
/**
 * 64gen22 — « Calcul d'aires par intégrale » (6e (4h), « Intégrales et primitives ») : copie de 6gen26, mêmes écrans
 * (racines ⁄ intersections, signe, intégrale, aire), mêmes aides, même corrigé, même papier ; seules les familles que
 * le manuel 4h demande sont gardées (catalogue ET tirage libre) :
 * - A — aire entre une courbe et l'axe Ox, bornes données (exponentielle, 1 ⁄ x, cosinus) : ex. 19 (fig. 52, 56, 57),
 *   ex. 22 ;
 * - B — parabole et axe Ox, bornes = racines à trouver : ex. 23 a ;
 * - C — signe qui change (trois racines), découper et sommer les morceaux : ex. 19 (fig. 55, 60), 20, 23 b ;
 * - D — entre deux courbes, bornes données (lues sur la figure) ou intersections à trouver : ex. 19 (fig. 53, 54, 58,
 *   59), 21, 23 d.
 * Retirées : B « cubique à racine double » (aucun exercice du manuel 4h) et D « paramètre m » (retrouver m pour une
 * aire donnée : pas au manuel 4h). Leur code reste dans les fichiers partagés de la 6e (6h) (non tirés ici).
 */
import type { ExerciceCalculAires, FamilleCalculAires } from "../../../../../6e-6h/core6e/calculAires.types";
import { construireFamilleAireA, construireFamilleAireA_Exponentielle, construireFamilleAireA_Rationnelle, construireFamilleAireA_Trigonometrique } from "../../../../../6e-6h/generateurs6e/calculAires/familleA";
import { construireFamilleAireB, construireFamilleAireB_Cubique, construireFamilleAireB_Parabole } from "../../../../../6e-6h/generateurs6e/calculAires/familleB";
import { construireFamilleAireC } from "../../../../../6e-6h/generateurs6e/calculAires/familleC";
import { construireFamilleAireD, construireFamilleAireD_BornesATrouver, construireFamilleAireD_BornesDonnees, construireFamilleAireD_Parametre } from "../../../../../6e-6h/generateurs6e/calculAires/familleD";

/**
 * Couche A (6e) — point d'entrée `6gen26` ("Calcul d'aires par intégrale", chapitre 4). Tirage
 * ÉQUIPROBABLE de la famille (A à D) — voir en-tête de chaque `familleX.ts` pour la construction
 * détaillée et le contrat de réutilisation de 6gen23.
 */

export {
  construireFamilleAireA,
  construireFamilleAireA_Exponentielle,
  construireFamilleAireA_Rationnelle,
  construireFamilleAireA_Trigonometrique,
  construireFamilleAireB,
  construireFamilleAireB_Parabole,
  construireFamilleAireB_Cubique,
  construireFamilleAireC,
  construireFamilleAireD,
  construireFamilleAireD_BornesDonnees,
  construireFamilleAireD_BornesATrouver,
  construireFamilleAireD_Parametre,
};

/** Les ids d'origine (6gen26) sont gardés : « B_cubique » et « D_parametre » restent dans le type (branches mortes), hors
 * catalogue et hors tirage. */
export type IdVarianteCalculAires = "A_exponentielle" | "A_rationnelle" | "A_trigonometrique" | "B_parabole" | "B_cubique" | "C" | "D_bornesDonnees" | "D_bornesATrouver" | "D_parametre";

/** Catalogue de variantes `{id,label}` + `construireAvecVarianteId` — convention permanente
 * (CLAUDE.md). Les 3 sous-types de la famille D sont forçables individuellement (le sous-type
 * "parametre" tire équiprobablement entre ses 2 motifs — pas assez d'enjeu pédagogique distinct pour
 * justifier 2 entrées séparées au panneau dev). */
export const CATALOGUE_VARIANTES: { id: IdVarianteCalculAires; label: string }[] = [
  { id: "A_exponentielle", label: "A — Aire courbe/axe, exponentielle" },
  { id: "A_rationnelle", label: "A — Aire courbe/axe, rationnelle (1/x)" },
  { id: "A_trigonometrique", label: "A — Aire courbe/axe, trigonométrique (cos)" },
  { id: "B_parabole", label: "B — Bornes à trouver, parabole" },
  { id: "C", label: "C — Signe changeant, découper et sommer" },
  { id: "D_bornesDonnees", label: "D — Entre 2 courbes, bornes données" },
  { id: "D_bornesATrouver", label: "D — Entre 2 courbes, bornes à trouver" },
];

export function construireAvecVarianteId(id: IdVarianteCalculAires): ExerciceCalculAires {
  switch (id) {
    case "A_exponentielle":
      return construireFamilleAireA_Exponentielle();
    case "A_rationnelle":
      return construireFamilleAireA_Rationnelle();
    case "A_trigonometrique":
      return construireFamilleAireA_Trigonometrique();
    case "B_parabole":
      return construireFamilleAireB_Parabole();
    case "B_cubique":
      return construireFamilleAireB_Cubique();
    case "C":
      return construireFamilleAireC();
    case "D_bornesDonnees":
      return construireFamilleAireD_BornesDonnees();
    case "D_bornesATrouver":
      return construireFamilleAireD_BornesATrouver();
    case "D_parametre":
      return construireFamilleAireD_Parametre();
  }
}

const FAMILLES: FamilleCalculAires[] = ["A", "B", "C", "D"];

/** 6e (4h) : B = parabole seule ; D = bornes données ou à trouver (une chance sur deux), jamais « paramètre ». */
const CONSTRUCTEURS_PAR_FAMILLE: Record<FamilleCalculAires, () => ExerciceCalculAires> = {
  A: construireFamilleAireA,
  B: construireFamilleAireB_Parabole,
  C: construireFamilleAireC,
  D: () => (Math.random() < 0.5 ? construireFamilleAireD_BornesDonnees() : construireFamilleAireD_BornesATrouver()),
};

/** Tirage à 1 niveau pour A/B/C, 2 niveaux pour D (famille ÉQUIPROBABLE, puis `construireFamilleAireD`
 * tire son propre sous-type équiprobable) — jamais un tirage uniforme direct parmi les 9 entrées de
 * `CATALOGUE_VARIANTES` (biaiserait A, qui a 3 sous-types, contre C qui n'en a aucun). */
export function genererExerciceCalculAires(): ExerciceCalculAires {
  const famille = FAMILLES[Math.floor(Math.random() * FAMILLES.length)];
  return CONSTRUCTEURS_PAR_FAMILLE[famille]();
}
