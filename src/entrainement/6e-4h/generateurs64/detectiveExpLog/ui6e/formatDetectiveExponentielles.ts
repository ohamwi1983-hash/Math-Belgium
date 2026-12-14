// Copie 6e (4h) de `src/entrainement/6e-6h/ui6e/formatDetectiveExponentielles.ts` (64gen14, « Fonctions exponentielles et logarithmes »).
import type { ExerciceDetectiveExp } from "../core6e/detectiveExponentielles.types";
import { copie, descriptionFragments, DESCRIPTION_CORRECTE, LIGNES_PAR_SCENARIO } from "../moteur6e/modeleDetectiveExponentielles";
import type { AideEcran, ChampEcran, Frag, OptionEcran } from "../../../../6e-6h/ui6e/ecransExp.types";
import { lx, tx } from "../../../../6e-6h/ui6e/ecransExp.types";

/**
 * Couche C — textes de 6gen144 « Le détective d'erreurs : exponentielles » : consignes, options,
 * champs, aides à deux niveaux, réponses. Source unique de l'écran, du papier et du corrigé.
 */

type E = ExerciceDetectiveExp;
export type PhaseDetectiveExp = "ligne" | "erreur" | "correction";
export const PHASES: PhaseDetectiveExp[] = ["ligne", "erreur", "correction"];

export const CONSIGNE_GLOBALE = "Une seule ligne de cette résolution est fausse (les lignes suivantes en découlent). Trouve-la, explique l'erreur et corrige la résolution.";

export function consigneGenerale(e: E): Frag[] {
  return [tx("Un élève a résolu l'exercice suivant. "), ...copie(e).enonce, tx(" Une seule ligne de sa résolution est fausse ; les lignes suivantes en découlent.")];
}

export const numeroLigneFausse = (e: E): number => copie(e).ligneFausse + 1;

export function consigne(e: E, phase: PhaseDetectiveExp): Frag[] {
  const k = numeroLigneFausse(e);
  if (phase === "ligne") return [tx("Quelle ligne est fausse ? (la première ligne qui contient une erreur)")];
  if (phase === "erreur") return [tx(`Quelle erreur a été commise à la ligne ${k} ?`)];
  const v = copie(e).valeurs;
  return [tx(`Corrige la résolution à partir de la ligne ${k} : donne `), ...v.flatMap((x, i) => [...(i > 0 ? [tx(" et ")] : []), lx(x.labelLatex.replace(/=$/, ""))]), tx(v.some((x) => x.genre === "nombre" || x.genre === "fonction") ? " (valeurs exactes)." : ".")];
}

export function libelle(_e: E, phase: PhaseDetectiveExp): string {
  return phase === "ligne" ? "Ligne fausse" : phase === "erreur" ? "Erreur" : "Correction";
}

export function optionsLigne(e: E): OptionEcran[] {
  return Array.from({ length: LIGNES_PAR_SCENARIO[e.scenario] }, (_, i) => ({ id: `L${i + 1}`, fragments: [tx(`Ligne ${i + 1}`)] }));
}

export function optionsErreur(e: E): OptionEcran[] {
  return e.options.map((id) => ({ id, fragments: descriptionFragments(id, e) }));
}

export function champs(e: E): ChampEcran[] {
  return copie(e).valeurs.map((v) => ({ label: v.label, labelLatex: v.labelLatex, placeholder: placeholderEcran(v), ...(v.genre === "ensemble" ? { saisie: SAISIE_SOLUTIONS } : v.genre === "limite" ? { saisie: { type: "limite" as const } } : {}) }));
}

/** Lot 3 de la saisie : solutions = « Aucune solution / Au moins une solution » puis un champ par solution (comme `EtapeZeros`
 * du professeur) ; limite infinie = boutons « +∞ » / « −∞ » (comme 5gen20) ; placeholder = un EXEMPLE hors tirages. */
const SAISIE_SOLUTIONS = { type: "liste", ajouter: "+ Ajouter une solution", aucune: { libelle: "Aucune solution", auMoinsUne: "Au moins une solution", valeur: "∅" } } as const;
function placeholderEcran(v: { genre: string; placeholder: string }): string {
  if (v.genre === "ensemble") return "ex : −17/3";
  if (v.genre === "limite") return "ex : −17/3";
  if (v.genre === "fonction") return "ex : 13e^(−7x) ou 13*e^(-7x)";
  return "ex : 13/7 ou 1 037,13";
}

export function reponse(e: E, phase: PhaseDetectiveExp): Frag[] {
  if (phase === "ligne") return [tx(`Ligne ${numeroLigneFausse(e)}`)];
  if (phase === "erreur") return descriptionFragments(DESCRIPTION_CORRECTE[e.variante], e);
  return copie(e).valeurs.flatMap((v, i) => [...(i > 0 ? [tx(" ; ")] : []), lx(v.latex)]);
}

export const recap = reponse;

export function messageIllisible(e: E, phase: PhaseDetectiveExp): string {
  void phase;
  const genres = new Set(copie(e).valeurs.map((v) => v.genre));
  if (genres.has("fonction")) return "Expression non reconnue : écris une expression en x ou une valeur exacte, par exemple −10e^(−2x), 6*ln(2)*2^(3x−3) ou 6ln2. Cette saisie ne compte pas comme une tentative.";
  if (genres.has("ensemble")) return "Solution non reconnue : écris une solution par champ, par exemple 2 ou 5/3. Cette saisie ne compte pas comme une tentative.";
  if (genres.has("intervalle")) return "Borne non reconnue : écris chaque borne comme un nombre, par exemple 3/2 ou −4. Cette saisie ne compte pas comme une tentative.";
  if (genres.has("limite")) return "Limite non reconnue : écris un nombre, par exemple 0 ou 3/2 ; pour une limite infinie, touche +∞ ou −∞. Cette saisie ne compte pas comme une tentative.";
  return "Nombre non reconnu : écris un nombre, par exemple 0,85, 12282,5 ou 3/2. Cette saisie ne compte pas comme une tentative.";
}

export function aide1(e: E, phase: PhaseDetectiveExp): AideEcran {
  const c = copie(e);
  if (phase === "ligne") return { texte: [tx("Contrôle les lignes l'une après l'autre : la règle employée est-elle juste ? Une ligne qui découle correctement d'une ligne fausse n'est pas « la » ligne fausse.")] };
  if (phase === "erreur") {
    const k = numeroLigneFausse(e);
    return { texte: [tx(k === 1 ? "Refais toi-même le calcul de la ligne 1 à partir de l'énoncé, sans regarder la copie, puis compare." : `Refais toi-même le passage de la ligne ${k - 1} à la ligne ${k}, sans regarder la copie, puis compare.`)] };
  }
  return c.regleCours;
}

export function aide2(e: E, phase: PhaseDetectiveExp): AideEcran | null {
  const c = copie(e);
  if (phase === "ligne") return { texte: [tx("Règle employée par chaque ligne : "), ...c.regles.flatMap((r, i) => [tx(`${i > 0 ? " ; " : ""}ligne ${i + 1} : ${r}`)]), tx(". Laquelle est mal appliquée ?")] };
  if (phase === "erreur") return c.regleCours;
  return c.aideCorrection;
}

export function explicationChoix(e: E, phase: PhaseDetectiveExp): string {
  if (phase === "ligne") return `La première erreur est à la ligne ${numeroLigneFausse(e)} ; les lignes suivantes en découlent.`;
  return "";
}
