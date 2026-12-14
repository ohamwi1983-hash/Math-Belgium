import type { ChampEcran } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { StatutVerification } from "../../../5e-4h/moteur/statutVerification";
import { lireNombre56, proche } from "../../commun56/lecture56";

/**
 * Champs de correction des détectives 56gen177–56gen180, à la façon du professeur (`.claude/rules/saisie-reponses.md`) :
 * un champ par nombre, étiquette KaTeX « k = » à gauche, placeholder « ex : … » hors tirages ; plusieurs valeurs = choix
 * « Aucune valeur ⁄ Au moins une valeur » puis un champ par valeur (« + Ajouter une valeur », comme `EtapeTrouverQ`).
 */

export const FIN = " Cette saisie ne compte pas comme une tentative.";
export const AUCUNE_VALEUR = "\u0002aucune";
export const SEP_VALEURS = " ; ";

export function champNombre(label: string, labelLatex: string, placeholder: string, extra: Partial<ChampEcran> = {}): ChampEcran {
  return { label, labelLatex, placeholder, ...extra };
}

/** Plusieurs valeurs d'une lettre (`m = …`, puis `m_1 =`, `m_2 =`). */
export function champListeValeurs(lettre: string, placeholder: string): ChampEcran {
  return {
    label: `Valeurs de ${lettre}`,
    placeholder,
    saisie: {
      type: "liste",
      ajouter: "+ Ajouter une valeur",
      etiquette: (i, n) => (n <= 1 ? `${lettre}=` : `${lettre}_{${i + 1}}=`),
      joindre: (v) => v.join(SEP_VALEURS),
      aucune: { libelle: "Aucune valeur", auMoinsUne: "Au moins une valeur", valeur: AUCUNE_VALEUR },
    },
  };
}

/** Valeurs lues (`null` : une valeur illisible ; `[]` : « Aucune valeur »). */
export function lireValeurs(brut: string): number[] | null {
  if (brut === AUCUNE_VALEUR) return [];
  const lus = brut.split(SEP_VALEURS).map((t) => (t.trim() === "" ? null : lireNombre56(t)));
  if (lus.some((x) => x === null)) return null;
  return lus as number[];
}

/** Même ensemble de valeurs (ordre libre, doublons ignorés). */
export function memesValeurs(a: number[], b: number[]): boolean {
  const u = (t: number[]) => t.filter((x, i) => t.findIndex((y) => proche(x, y)) === i);
  const ua = u(a);
  const ub = u(b);
  return ua.length === ub.length && ua.every((x) => ub.some((y) => proche(x, y)));
}

export function statutValeurs(brut: string, attendues: number[]): StatutVerification {
  const v = lireValeurs(brut);
  if (v === null) return "parse_error";
  return memesValeurs(v, attendues) ? "correct" : "not_equivalent";
}

/** Lecture d'un nombre : retire « ° », « J », « N », « cm » finaux (unités tolérées). */
export function lireNombreUnite(brut: string): number | null {
  const t = (brut ?? "").trim().replace(/\s*(°|degrés?|J|joules?|N|cm|m)\s*$/i, "");
  return lireNombre56(t);
}
