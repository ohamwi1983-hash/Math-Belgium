/**
 * Exemples « ex : … » des champs de texte du socle combinatoire copié (`AppCombinatoire64`, 64gen70 et 64gen75 ; chantier
 * GÉNÉRATEURS A du chapitre 6 de 6e (4h), 14/12/2026). Les écrans de 6gen43–48 n'ont pas de placeholder (écart de l'original
 * à la règle A-0.3 de `saisie-reponses.md`, non corrigé en 6e (6h)) : la copie en ajoute un, choisi HORS des tirages
 * (contrôlé par `scripts/verif-6e4h/ch6-A-pur.mjs` : jamais jugé juste).
 */
import type { ChampCombi } from "../../6e-6h/ui6e/fragmentsCombinatoire";

/** Exemples des champs de texte sans placeholder (hors des tirages de 64gen70 et 64gen75 : contrôlé par les tests purs). */
export const PLACEHOLDER_NOMBRE_64 = "ex : 1 037";
export const PLACEHOLDER_FORMULE_64 = "ex : 17!/(4!·9!)";

/** Champs de l'écran avec un exemple « ex : … » quand le format n'en donne pas. */
export function avecExemples(champs: ChampCombi[]): ChampCombi[] {
  return champs.map((c) => (c.type === "texte" && !c.placeholder ? { ...c, placeholder: c.nature === "formule" ? PLACEHOLDER_FORMULE_64 : PLACEHOLDER_NOMBRE_64 } : c));
}
