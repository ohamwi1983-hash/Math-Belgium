// Copie 6e (4h) de `src/entrainement/6e-6h/generateurs6e/probabiliteHypergeometrique/index.ts` (64gen77, « Analyse combinatoire », chantier GÉNÉRATEURS B du 14/12/2026).
import type { ExerciceProbabiliteHypergeometrique } from "../../core6e/probabiliteHypergeometrique.types";
import { construireAucun, construireExactement, construireTous } from "./familleA";
import { construireFamilleB } from "./familleB";
import { construireFamilleC } from "./familleC";
import { tirerParmi } from "./aleatoire";

export { construireAucun, construireExactement, construireTous, construireFamilleB, construireFamilleC };

/**
 * Décomposition 6e (4h) — `64gen77` « Probabilités par dénombrement » (copie de `6gen47`, chantier GÉNÉRATEURS B du
 * 14/12/2026). Familles GARDÉES : A — on tire n éléments sans remise parmi N dont K « cherchés » ; probabilité
 * d'aucun ⁄ que des ⁄ exactement k éléments cherchés = cas favorables (Cₖᴷ·Cₙ₋ₖᴺ⁻ᴷ) sur cas possibles (Cₙᴺ) ; écran
 * « formule » puis valeur (ex. 21 : 2 trèfles parmi 52 ; 23 a ; 24 : aucune calculatrice défectueuse ; 26 a : gros lot ;
 * 28 a–c ; exploration 5, ampoules) ; B — trois tirages successifs sans remise dans une urne à deux couleurs :
 * séquence, nombre d'ordres C₃ᵃ, composition (ex. 22, sans remise). RETIRÉE : C (deux urnes indépendantes, loterie et
 * bonus : aucun exercice du manuel). Le manuel 4h ne nomme pas la loi : aucun texte élève ne la nomme.
 *
 * Couche A (6e) — `6gen47` « Probabilité hypergéométrique » (6e ch. 7, § 5). Catalogue : ordre figé
 * (codes imprimés). Tirage libre : chaque variante à parts égales.
 */

export type IdVarianteProbabiliteHypergeometrique = "A_aucun" | "A_tous" | "A_exactement" | "B_ordreComposition" | "C_lotoBonus";

export const CATALOGUE_VARIANTES: { id: IdVarianteProbabiliteHypergeometrique; label: string }[] = [
  { id: "A_aucun", label: "A — Cas favorables ⁄ cas possibles : aucun élément cherché" },
  { id: "A_tous", label: "A — Cas favorables ⁄ cas possibles : que des éléments cherchés" },
  { id: "A_exactement", label: "A — Cas favorables ⁄ cas possibles : exactement k éléments cherchés" },
  { id: "B_ordreComposition", label: "B — Ordre ou composition (urne à deux couleurs, sans remise)" },
];

const CONSTRUCTEURS: Record<IdVarianteProbabiliteHypergeometrique, () => ExerciceProbabiliteHypergeometrique> = {
  A_aucun: construireAucun,
  A_tous: construireTous,
  A_exactement: construireExactement,
  B_ordreComposition: construireFamilleB,
  C_lotoBonus: construireFamilleC,
};

export function construireAvecVarianteId(id: IdVarianteProbabiliteHypergeometrique): ExerciceProbabiliteHypergeometrique {
  return CONSTRUCTEURS[id]();
}

export function genererExerciceProbabiliteHypergeometrique(): ExerciceProbabiliteHypergeometrique {
  return CONSTRUCTEURS[tirerParmi(CATALOGUE_VARIANTES).id]();
}
