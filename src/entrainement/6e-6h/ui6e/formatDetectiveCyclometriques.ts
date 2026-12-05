import type { ExerciceDetectiveCyclo } from "../core6e/detectiveCyclometriques.types";
import { copie, descriptionFragments } from "../moteur6e/modeleDetectiveCyclometriques";
import type { AideEcran, ChampEcran, Frag, OptionEcran } from "./ecransExp.types";
import { lx, tx } from "./ecransExp.types";

/**
 * Couche C — textes de `6gen152` « Le détective d'erreurs : réciproques et arcfonctions » :
 * consignes, options, champs, aides à deux niveaux, réponses. Source unique de l'écran, du papier et
 * du corrigé (même patron que 6gen144).
 */

type E = ExerciceDetectiveCyclo;
export type PhaseDetectiveCyclo = "ligne" | "erreur" | "correction";
export const PHASES: PhaseDetectiveCyclo[] = ["ligne", "erreur", "correction"];
const t = tx;
const l = lx;

export const CONSIGNE_GLOBALE = "Une seule ligne de cette résolution est fausse (les lignes suivantes en découlent). Trouve-la, explique l'erreur et corrige la résolution.";

export function consigneGenerale(e: E): Frag[] {
  return [t("Un élève a résolu l'exercice suivant. "), ...copie(e).enonce, t(" Une seule ligne de sa résolution est fausse ; les lignes suivantes en découlent.")];
}

export const numeroLigneFausse = (e: E): number => copie(e).ligneFausse + 1;

export function consigne(e: E, phase: PhaseDetectiveCyclo): Frag[] {
  const k = numeroLigneFausse(e);
  if (phase === "ligne") return [t("Quelle ligne est fausse ? (la première ligne qui contient une erreur)")];
  if (phase === "erreur") return [t(`Quelle erreur a été commise à la ligne ${k} ?`)];
  const v = copie(e).valeurs;
  return [t(`Corrige la résolution à partir de la ligne ${k} : donne `), ...v.flatMap((x, i) => [...(i > 0 ? [t(" et ")] : []), l(x.labelLatex.replace(/=$/, ""))]), t(v.some((x) => x.genre === "nombre" || x.genre === "fonction") ? (v.length > 1 ? " (valeurs exactes)." : " (valeur exacte).") : ".")];
}

export function libelle(_e: E, phase: PhaseDetectiveCyclo): string {
  return phase === "ligne" ? "Ligne fausse" : phase === "erreur" ? "Erreur" : "Correction";
}

export function optionsLigne(e: E): OptionEcran[] {
  return copie(e).lignes.map((_, i) => ({ id: `L${i + 1}`, fragments: [t(`Ligne ${i + 1}`)] }));
}

export function optionsErreur(e: E): OptionEcran[] {
  return e.options.map((id) => ({ id, fragments: descriptionFragments(id, e) }));
}

export function champs(e: E): ChampEcran[] {
  return copie(e).valeurs.map((v) => ({ label: v.label, labelLatex: v.labelLatex, placeholder: placeholderEcran(v), apercu: v.genre === "fonction", ...(v.genre === "ensemble" ? { saisie: SAISIE_SOLUTIONS } : {}) }));
}

/** Lot 3 de la saisie : solutions = « Aucune solution / Au moins une solution » puis un champ par solution (comme `EtapeZeros`
 * du professeur), jamais une liste tapée avec « ; » ni « ∅ » tapé ; placeholder = un EXEMPLE (jamais « valeur exacte »). */
const SAISIE_SOLUTIONS = { type: "liste", ajouter: "+ Ajouter une solution", aucune: { libelle: "Aucune solution", auMoinsUne: "Au moins une solution", valeur: "∅" } } as const;
function placeholderEcran(v: { genre: string; placeholder: string }): string {
  if (v.genre === "ensemble") return "ex : −17/3";
  if (v.genre === "fonction") return "ex : √(13 − x²) ou sqrt(13-x^2)";
  return "ex : 13/7, √13/7 ou 3π/13";
}

export function reponse(e: E, phase: PhaseDetectiveCyclo): Frag[] {
  if (phase === "ligne") return [t(`Ligne ${numeroLigneFausse(e)}`)];
  if (phase === "erreur") return descriptionFragments(e.variante, e);
  return copie(e).valeurs.flatMap((v, i) => [...(i > 0 ? [t(" ; ")] : []), l(v.latex)]);
}

export const recap = reponse;

export function messageIllisible(e: E, phase: PhaseDetectiveCyclo): string {
  void phase;
  const genres = new Set(copie(e).valeurs.map((v) => v.genre));
  if (genres.has("fonction")) return "Expression non reconnue : écris une expression en x ou une valeur exacte, par exemple 6/(1+36x²), (x+7)/6 ou 2√3/3. Cette saisie ne compte pas comme une tentative.";
  if (genres.has("ensemble")) return "Solution non reconnue : écris une solution par champ, par exemple 5 ou −1. Cette saisie ne compte pas comme une tentative.";
  if (genres.has("intervalle")) return "Borne non reconnue : écris chaque borne comme une valeur exacte, par exemple −1/3, 2−π/2 ou π. Cette saisie ne compte pas comme une tentative.";
  return "Nombre non reconnu : écris une valeur exacte, par exemple 7π/12, −π/4 ou 3/2. Cette saisie ne compte pas comme une tentative.";
}

export function aide1(e: E, phase: PhaseDetectiveCyclo): AideEcran {
  const c = copie(e);
  if (phase === "ligne") return { texte: [t("Contrôle les lignes l'une après l'autre : la règle employée est-elle juste ? Une ligne qui découle correctement d'une ligne fausse n'est pas « la » ligne fausse.")] };
  if (phase === "erreur") {
    const k = numeroLigneFausse(e);
    return { texte: [t(k === 1 ? "Refais toi-même le calcul de la ligne 1 à partir de l'énoncé, sans regarder la copie, puis compare." : `Refais toi-même le passage de la ligne ${k - 1} à la ligne ${k}, sans regarder la copie, puis compare.`)] };
  }
  return c.regleCours;
}

export function aide2(e: E, phase: PhaseDetectiveCyclo): AideEcran | null {
  const c = copie(e);
  if (phase === "ligne") return { texte: [t("Règle employée par chaque ligne : "), ...c.regles.map((r, i) => t(`${i > 0 ? " ; " : ""}ligne ${i + 1} : ${r}`)), t(". Laquelle est mal appliquée ?")] };
  if (phase === "erreur") return c.regleCours;
  return c.aideCorrection;
}

export function explicationChoix(e: E, phase: PhaseDetectiveCyclo): string {
  if (phase === "ligne") return `La première erreur est à la ligne ${numeroLigneFausse(e)} ; les lignes suivantes en découlent.`;
  return "";
}
