// Copie 6e (4h) de `6e-6h/generateurs6e/denombrementFondamental/index.ts` (64gen70 ← 6gen43, « Analyse combinatoire », chantier GÉNÉRATEURS A du chapitre 6, 14/12/2026) — copiée pour que les deux années puissent diverger.
import type { ExerciceDenombrementFondamental } from "./core/denombrementFondamental.types";
import { construireBorneSuperieure, construireContientUnChiffre, construireParite, construirePositionFixeeDernier, construirePositionFixeePremiers, construireTotal } from "./familleA";
import { construireDirect } from "./familleB";
import { construireArrangement, construireCartesContraintes, construireFamilleC, construireMotsLettresDistinctes, construireMotsPositionFixee, construireMotsRepetition } from "./familleC";
import { construireConsecutivesOrdreFixe, construireConsecutivesOrdreLibre, construireGrouper } from "./familleD";
import { tirerParmi } from "./aleatoire";

/**
 * Copie 6e (4h) `64gen70` — « Dénombrement fondamental et arrangements » (« Analyse combinatoire », points `groupements`,
 * `arrangements`). Décomposition de 6gen43 réduite au manuel 4h :
 * - GARDÉES : A principe multiplicatif case par case (« petites cases ») — total (ex. 2 résolu, 3 a), dernier chiffre imposé
 *   (ex. 2 a), premier(s) chiffre(s) imposé(s) (ex. 2 b, 3 c), contient un chiffre par le contraire (ex. 2 c), premier chiffre
 *   borné (ex. 3 b), pair ⁄ multiple de 5 en deux cas (ex. 3 e, 3 f, 7 c) ; B diagonales d'un polygone (ex. 8) ; C reconnaître
 *   Pₙ, Aₙᵖ, Bₙᵖ, Cₙᵖ puis calculer (ex. 4, 6 a b, 9 a, 11 a b c, 13, 14 a) ; D blocs (livres par discipline ex. 15 b, lettres
 *   groupées ex. 11 c).
 * - RETIRÉES : A « contient deux chiffres » (inclusion des complémentaires : pas une formule du manuel 4h), B « trouver n »
 *   (équation du second degré), E permutations circulaires (table ronde, collier : hors synthèse 4h).
 * Le catalogue de la copie est PROPRE (indices des `?code=` 4h) ; les familles gardées tirent comme 6gen43.
 *
 * Origine — Couche A (6e) — `6gen43` « Dénombrement fondamental et arrangements » (6e ch. 7, § 1).
 *
 * Catalogue : l'ORDRE est figé (codes `?code=` imprimés : l'indice de variante y est encodé) ; la
 * variante ajoutée par l'audit (« C — arrangement simple ») est EN FIN de liste.
 * Tirage libre (audit, lot C) : chaque variante à parts égales — avant, la famille était tirée
 * d'abord, et chacune des 7 variantes A ne sortait qu'à 3 % ; la famille C compte pour ses quatre
 * groupements, tirés à parts égales (verdict équilibré).
 */

export type IdVarianteDenombrementFondamental =
  | "A_total"
  | "A_positionFixeeDernier"
  | "A_positionFixeePremiers"
  | "A_contientUnChiffre"
  | "A_borneSuperieure"
  | "A_parite"
  | "B_direct"
  | "C_cartesContraintes"
  | "C_motsLettresDistinctes"
  | "C_motsRepetition"
  | "C_motsPositionFixee"
  | "D_grouper"
  | "D_consecutivesOrdreFixe"
  | "D_consecutivesOrdreLibre"
  | "C_arrangement";

export const CATALOGUE_VARIANTES: { id: IdVarianteDenombrementFondamental; label: string }[] = [
  { id: "A_total", label: "A — Nombres à n chiffres distincts : total" },
  { id: "A_positionFixeeDernier", label: "A — Dernier chiffre imposé" },
  { id: "A_positionFixeePremiers", label: "A — Premier(s) chiffre(s) imposé(s)" },
  { id: "A_contientUnChiffre", label: "A — Contient un chiffre donné (complément)" },
  { id: "A_borneSuperieure", label: "A — Premier chiffre borné" },
  { id: "A_parite", label: "A — Pair ou multiple de 5 (deux cas selon le 0)" },
  { id: "B_direct", label: "B — Diagonales d'un polygone convexe" },
  { id: "C_cartesContraintes", label: "C — Mains de cartes (combinaison)" },
  { id: "C_motsLettresDistinctes", label: "C — Mots avec toutes les lettres (permutation)" },
  { id: "C_motsRepetition", label: "C — Codes avec répétition (arrangement avec répétition)" },
  { id: "C_motsPositionFixee", label: "C — Mots, lettres imposées (permutation)" },
  { id: "D_grouper", label: "D — Grouper par catégorie" },
  { id: "D_consecutivesOrdreFixe", label: "D — Lettres côte à côte, ordre imposé" },
  { id: "D_consecutivesOrdreLibre", label: "D — Lettres côte à côte, ordre libre" },
  { id: "C_arrangement", label: "C — Podium, bureau, tiercé (arrangement simple)" },
];

const CONSTRUCTEURS: Record<IdVarianteDenombrementFondamental, () => ExerciceDenombrementFondamental> = {
  A_total: construireTotal,
  A_positionFixeeDernier: construirePositionFixeeDernier,
  A_positionFixeePremiers: construirePositionFixeePremiers,
  A_contientUnChiffre: construireContientUnChiffre,
  A_borneSuperieure: construireBorneSuperieure,
  A_parite: construireParite,
  B_direct: () => construireDirect(),
  C_cartesContraintes: construireCartesContraintes,
  C_motsLettresDistinctes: construireMotsLettresDistinctes,
  C_motsRepetition: construireMotsRepetition,
  C_motsPositionFixee: construireMotsPositionFixee,
  D_grouper: construireGrouper,
  D_consecutivesOrdreFixe: construireConsecutivesOrdreFixe,
  D_consecutivesOrdreLibre: construireConsecutivesOrdreLibre,
  C_arrangement: construireArrangement,
};

export function construireAvecVarianteId(id: IdVarianteDenombrementFondamental): ExerciceDenombrementFondamental {
  return CONSTRUCTEURS[id]();
}

/** Parts égales : 6 variantes A, 1 B, 4 groupements C (`construireFamilleC`), 3 D. */
const TIRAGE_LIBRE: (() => ExerciceDenombrementFondamental)[] = [
  construireTotal,
  construirePositionFixeeDernier,
  construirePositionFixeePremiers,
  construireContientUnChiffre,
  construireBorneSuperieure,
  construireParite,
  () => construireDirect(),
  construireFamilleC,
  construireFamilleC,
  construireFamilleC,
  construireFamilleC,
  construireGrouper,
  construireConsecutivesOrdreFixe,
  construireConsecutivesOrdreLibre,
];

export function genererExerciceDenombrementFondamental(): ExerciceDenombrementFondamental {
  return tirerParmi(TIRAGE_LIBRE)();
}
