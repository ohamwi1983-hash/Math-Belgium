// Copie 6e (4h) de `6e-6h/generateurs6e/denombrementCombine/index.ts` (64gen75 ← 6gen44, « Analyse combinatoire », chantier GÉNÉRATEURS A du chapitre 6, 14/12/2026) — copiée pour que les deux années puissent diverger.
import type { ExerciceDenombrementCombine } from "./core/denombrementCombine.types";
import { construireFamilleA } from "./familleA";
import { construireMemeContrainte, construirePartitionComplementaire, construirePoolsSepares, construireRoleDistingue } from "./familleB";
import { construireContrainteRiche, construireCoupleIndissociable, construireExclusionPaire } from "./familleD";
import { tirerParmi } from "./aleatoire";

export { construireFamilleA } from "./familleA";
export { construireMemeContrainte, construirePartitionComplementaire, construirePoolsSepares, construireRoleDistingue } from "./familleB";
export { construireContrainteRiche, construireCoupleIndissociable, construireExclusionPaire } from "./familleD";

/**
 * Copie 6e (4h) `64gen75` — « Sélections avec contraintes » (« Analyse combinatoire », point `combinaisons`).
 * GARDÉES : A groupes NOMMÉS de tailles imposées (permutation avec répétition Q, ex. 19), B rôle à part (capitaine puis
 * groupe), « et » (deux choix indépendants : ex. 10 c, 13, 18), « ou » (l'un ou l'autre groupe), un seul choix qui fixe
 * le reste (ex. 9 a, 10 a, 13 c), D deux personnes jamais ensemble (ex. 17 b) ou ensemble ou pas du tout (couple
 * indissociable, ex. 17 c), deux catégories. RETIRÉES : C (combinaisons avec répétition, discernables ⁄ indiscernables :
 * pas au manuel 4h) et E (anagrammes : faites par 64gen73).
 *
 * Origine — Couche A (6e) — `6gen44` « Dénombrement combiné et sélections contraintes » (6e ch. 7, § 2).
 * Catalogue : ordre figé (codes imprimés) ; « E — anagrammes » AJOUTÉE EN FIN de liste.
 * Tirage libre (audit, lot C) : chaque variante à parts égales, sauf D où le verdict (exclusion /
 * indissociable) est tiré d'abord, à parts égales.
 */

export type IdVarianteDenombrementCombine =
  | "A_multinomial"
  | "B_roleDistingue"
  | "B_poolsSepares"
  | "B_memeContrainte"
  | "B_partitionComplementaire"
  | "D_exclusionPaire"
  | "D_coupleIndissociable"
  | "D_contrainteRiche";

export const CATALOGUE_VARIANTES: { id: IdVarianteDenombrementCombine; label: string }[] = [
  { id: "A_multinomial", label: "A — Répartition en groupes nommés (permutation avec répétition)" },
  { id: "B_roleDistingue", label: "B — Rôle distingué + reste en combinaison" },
  { id: "B_poolsSepares", label: "B — Deux choix indépendants (et)" },
  { id: "B_memeContrainte", label: "B — L'un ou l'autre groupe (ou)" },
  { id: "B_partitionComplementaire", label: "B — Partage en deux groupes complémentaires" },
  { id: "D_exclusionPaire", label: "D — Deux personnes jamais ensemble (soustraction)" },
  { id: "D_coupleIndissociable", label: "D — Ensemble ou pas du tout (addition)" },
  { id: "D_contrainteRiche", label: "D — Jamais ensemble, deux catégories" },
];

const CONSTRUCTEURS: Record<IdVarianteDenombrementCombine, () => ExerciceDenombrementCombine> = {
  A_multinomial: construireFamilleA,
  B_roleDistingue: construireRoleDistingue,
  B_poolsSepares: construirePoolsSepares,
  B_memeContrainte: construireMemeContrainte,
  B_partitionComplementaire: construirePartitionComplementaire,
  D_exclusionPaire: construireExclusionPaire,
  D_coupleIndissociable: construireCoupleIndissociable,
  D_contrainteRiche: construireContrainteRiche,
};

export function construireAvecVarianteId(id: IdVarianteDenombrementCombine): ExerciceDenombrementCombine {
  return CONSTRUCTEURS[id]();
}

function construireFamilleDEquilibree(): ExerciceDenombrementCombine {
  return Math.random() < 0.5 ? tirerParmi([construireExclusionPaire, construireContrainteRiche])() : construireCoupleIndissociable();
}

const TIRAGE_LIBRE: (() => ExerciceDenombrementCombine)[] = [
  construireFamilleA,
  construireRoleDistingue,
  construirePoolsSepares,
  construireMemeContrainte,
  construirePartitionComplementaire,
  construireFamilleDEquilibree,
  construireFamilleDEquilibree,
  construireFamilleDEquilibree,
];

export function genererExerciceDenombrementCombine(): ExerciceDenombrementCombine {
  return tirerParmi(TIRAGE_LIBRE)();
}
