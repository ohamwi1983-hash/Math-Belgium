import type { AideEcran, ChampEcran, DefinitionEcrans, Frag, OptionEcran } from "../../5e-4h/ui5e/ecransTrigo.types";
import { listePoints } from "./saisieListePoints";
import type { ExerciceDL, PhaseDL } from "../core6e/detectiveLieux";
import { PHASES_DL } from "../core6e/detectiveLieux";
import { copie, descriptionFragments, nombreLignes } from "../moteur6e/modeleDetectiveLieux";
import { l, t } from "./outilsLieuxLotH2";
import { approchee, aReprendre, diagnostiquer, messageIllisible, piege } from "../moteur6e/verificationDetectiveLieux";
import { correctionDetailleeDL } from "../generateurs6e/detectiveLieux/corrigeDetaille";
import { avecValeurExacte } from "./consigneValeurExacte";

/**
 * Couche C — textes de `6gen131` « Détective d'erreurs : lieux, droites et cercles » : consignes,
 * options, champ de l'écran 3, aides à deux niveaux, réponses. Source unique de l'écran, du papier et du
 * corrigé (modèle `moteur6e/modeleDetectiveLieux.ts`).
 */

type E = ExerciceDL;
export type { PhaseDL };
export const PHASES = PHASES_DL;

export const CONSIGNE_GLOBALE = "Une seule ligne de cette résolution est fausse (les lignes suivantes en découlent). Trouve-la, explique l'erreur et corrige la résolution.";

export function consigneGenerale(e: E): Frag[] {
  return [t("Un élève a résolu l'exercice suivant. "), ...copie(e).enonce, t(" Une seule ligne de sa résolution est fausse ; les lignes suivantes en découlent.")];
}

export const numeroLigneFausse = (e: E): number => copie(e).ligneFausse + 1;

export function libelle(_e: E, p: PhaseDL): string {
  return p === "ligne" ? "Ligne fausse" : p === "erreur" ? "Erreur" : "Correction";
}

export function consigne(e: E, p: PhaseDL): Frag[] {
  if (p === "ligne") return [t("Quelle ligne est fausse ? (la première ligne qui contient une erreur)")];
  if (p === "erreur") return [t(`Quelle erreur a été commise à la ligne ${numeroLigneFausse(e)} ?`)];
  return [t(`Corrige la résolution à partir de la ligne ${numeroLigneFausse(e)} : donne `), ...copie(e).demande, t(".")];
}

export function optionsLigne(e: E): OptionEcran[] {
  return Array.from({ length: nombreLignes(e) }, (_, i) => ({ id: `L${i + 1}`, fragments: [t(`Ligne ${i + 1}`)] }));
}

export function optionsErreur(e: E): OptionEcran[] {
  return e.options.map((id) => ({ id, fragments: descriptionFragments(id, e) }));
}

export function champs(e: E): ChampEcran[] {
  const c = copie(e);
  const ph = { points: "ex : (−13 ; 7/2)", nombre: "ex : 3√11 ou 3sqrt(11)", equation: e.variante === "tangente" ? "ex : y = 7x − 41 ou y = −x + 13" : "ex : x^2 + y^2 − 7x + 3y = 0" }[c.type];
  return [{ label: "Correction", placeholder: ph, ...(c.type === "points" ? { saisie: listePoints() } : {}) }];
}

export function reponse(e: E, p: PhaseDL): Frag[] {
  if (p === "ligne") return [t(`Ligne ${numeroLigneFausse(e)}`)];
  if (p === "erreur") return descriptionFragments(e.variante, e);
  const c = copie(e);
  const demande = c.demande.map((f, i) => (f.type === "texte" ? { ...f, valeur: f.valeur.replace(/ \(séparées par « ou »\)/, "").replace(/^./, (x) => (i === 0 ? x.toUpperCase() : x)) } : f));
  return [...demande, t(" : "), l(c.reponseL)];
}

export const recap = reponse;

export function aide1(e: E, p: PhaseDL): AideEcran {
  if (p === "ligne") return { texte: [t("Contrôle les lignes l'une après l'autre : la règle employée est-elle juste ? Une ligne qui découle correctement d'une ligne fausse n'est pas « la » ligne fausse.")] };
  if (p === "erreur") {
    const k = numeroLigneFausse(e);
    return { texte: [t(k === 1 ? "Refais toi-même la ligne 1 à partir de l'énoncé, sans regarder la copie, puis compare." : `Refais toi-même le passage de la ligne ${k - 1} à la ligne ${k}, sans regarder la copie, puis compare.`)] };
  }
  return copie(e).regleCours;
}

export function aide2(e: E, p: PhaseDL): AideEcran | null {
  const c = copie(e);
  if (p === "ligne") return { texte: [t("Règle employée par chaque ligne : "), ...c.regles.map((r, i) => t(`${i > 0 ? " ; " : ""}ligne ${i + 1} : ${r}`)), t(". Laquelle est mal appliquée ?")] };
  if (p === "erreur") return c.regleCours;
  return c.aideCorrection;
}

export function explicationChoix(e: E, p: PhaseDL): string {
  if (p === "ligne") return `La première erreur est à la ligne ${numeroLigneFausse(e)} ; les lignes suivantes en découlent.`;
  return "";
}

/** `6gen131` : ligne fausse (choix jugé ✗ / ✓), erreur (choix jugé, 4 descriptions), correction
 * (points, nombre exact ou équation, trois tentatives). */
export const DEFINITION_DL: DefinitionEcrans<E, PhaseDL> = {
  phases: () => PHASES,
  estChoix: (_e, p) => p !== "correction",
  mode: (e, p) => {
    if (p === "ligne") return { type: "choix", options: optionsLigne(e) };
    if (p === "erreur") return { type: "choix", options: optionsErreur(e) };
    return { type: "champs", champs: champs(e) };
  },
  libelle,
  consigneGenerale,
  copie: (e, p) => ({ lignes: copie(e).lignes, signalee: p === "ligne" ? null : copie(e).ligneFausse }),
  consigne,
  consigneEcran: avecValeurExacte(consigne, (e, p) => p === "correction" && copie(e).type === "nombre"),
  approchee,
  aReprendre,
  aide1,
  aide2,
  aidesChoixDeuxNiveaux: true,
  diagnostiquer,
  piege,
  piegeChoixRevele: true,
  bonneOption: (e, p) => (p === "ligne" ? `L${numeroLigneFausse(e)}` : e.variante),
  messageIllisible,
  reponseAttendue: reponse,
  recap,
  explicationChoix,
  correction: correctionDetailleeDL,
};
