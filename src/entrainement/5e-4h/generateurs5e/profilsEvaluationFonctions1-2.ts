/**
 * Profils d'instance (tirage équilibré des évaluations, `AdaptateurFeuilleExercices.profilInstance`,
 * méthode : `.claude/rules/feuilles-evaluations.md`) de 5gen1 (domaine de définition) et 5gen2
 * (décomposition), chapitre 1 de 5e.
 *
 * `calcul` absent (sans objet) : toutes les valeurs sont exactes par construction ; avec `'exacte'`,
 * une évaluation « calculatrice autorisée » ne trouverait aucune instance conforme (même convention
 * que `profilsEvaluationLogarithmes.ts` / `profilsEvaluationComplexes34-36.ts`).
 *
 * 5gen1 — `forme` = famille (structure √N/D ou N/√D distinguée pour « racine sur fraction »).
 * Aucun cas particulier depuis la revue du 10/12/2026 (« cas particulier facultatif partout ») :
 * « pas de CE » est le VERDICT du premier écran (« Aucune CE / Au moins une CE ») et l'objet de la
 * variante « Pas de CE » ; une condition toujours vraie (Δ < 0, dénominateur jamais nul) est l'objet des
 * variantes « Rationnelle — dénominateur jamais nul » et « Racine impaire — Δ < 0 » (le nom de la variante
 * annonce le cas) et un verdict (Δ < 0 se découvre en calculant). Ils sortent donc comme les autres.
 *
 * 5gen2 — `forme` = nombre de couches. Aucun cas particulier : une décomposition se fait toujours
 * en entier.
 */
import type { ProfilInstance } from "../../export/genererFeuilleExercices";
import type { ExerciceDomaineDefinition } from "../core5e/domaineDefinition.types";
import type { ExerciceDecompositionFonction } from "../core5e/decompositionFonction.types";

export function profilDomaineDefinition(e: ExerciceDomaineDefinition): ProfilInstance {
  const forme = e.famille === "racineSurFraction" ? `racineSurFraction-${e.structure}` : e.famille;
  return { casParticulier: null, forme };
}

export function profilDecompositionFonction(e: ExerciceDecompositionFonction): ProfilInstance {
  return { casParticulier: null, forme: `${e.couches.length}-couches` };
}
