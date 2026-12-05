import type { SaisieChamp } from "../../5e-4h/ui5e/ecransTrigo.types";

/**
 * Plusieurs points (ou plusieurs valeurs) demandés sur un écran du socle (6gen123–6gen143, lot 3 de la saisie) : UNE ligne
 * par point, « + Ajouter un point », « × » pour retirer — comme les listes du professeur au 6e ch. 9 (`textesLieux.ts`,
 * `champListePointsUI` : un point « (… ; …) » par ligne), jamais une liste tapée avec « ; ». Les lignes sont jointes par
 * « ; », la chaîne que lisaient déjà les vérifications (`lirePoints`). `aucun` : choix préalable « Aucun … / Au moins un … »
 * (jamais de mot à taper).
 */
export function listePoints(aucun?: { libelle: string; auMoinsUne: string; valeur: string }): SaisieChamp {
  return {
    type: "liste",
    ajouter: "+ Ajouter un point",
    etiquette: (i, n) => (n === 1 ? "\\text{point} :" : `\\text{point ${i + 1}} :`),
    ...(aucun ? { aucune: aucun } : {}),
  };
}

/** Valeurs d'un paramètre (« k = », « k_1 = »…), précédées au besoin de « Aucune … / Au moins une … ». */
export function listeValeurs(nom: string, aucune?: { libelle: string; auMoinsUne: string; valeur: string }): SaisieChamp {
  return {
    type: "liste",
    ajouter: "+ Ajouter une valeur",
    etiquette: (i, n) => (n === 1 ? `${nom} =` : `${nom}_{${i + 1}} =`),
    ...(aucune ? { aucune } : {}),
  };
}
