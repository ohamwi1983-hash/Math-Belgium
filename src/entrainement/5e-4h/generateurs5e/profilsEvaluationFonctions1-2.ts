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
 * Cas particulier `radicande-sans-constante` (audit « exercices bidons », décision du professeur du 10/12/2026) : un
 * radicande, un dénominateur (ou, sous la racine d'un quotient, son numérateur ou son dénominateur) DÉVELOPPÉ et sans
 * terme constant — √(−2x), 3/x², √(x² − 5x), (3x + 3)/(2x² + 6x) — : la résolution de la condition est immédiate (x = 0
 * se lit, Δ remplacé par une mise en évidence). Une forme déjà factorisée (x²(x + 4), x(x − 2)²) n'en est pas un : la
 * racine 0 s'y lit comme les autres. Jamais sur une instance « aucune CE » (verdict).
 *
 * 5gen2 — `forme` = nombre de couches. Aucun cas particulier : une décomposition se fait toujours
 * en entier.
 */
import type { ProfilInstance } from "../../export/genererFeuilleExercices";
import type { ExerciceDomaineDefinition } from "../core5e/domaineDefinition.types";
import type { ExerciceDecompositionFonction } from "../core5e/decompositionFonction.types";

export const LIBELLE_CAS_DOMAINE_DEFINITION = "Inclure un cas particulier (radicande ou dénominateur sans terme constant)";

/** Polynôme développé (sans parenthèse dans son écriture) de degré ≥ 1 et sans terme constant. */
function sansTermeConstant(coeffs: readonly number[], latex: string): boolean {
  return coeffs.length > 1 && (coeffs[0] ?? 0) === 0 && coeffs.some((c) => c !== 0) && !latex.includes("(");
}

export function profilDomaineDefinition(e: ExerciceDomaineDefinition): ProfilInstance {
  const forme = e.famille === "racineSurFraction" ? `racineSurFraction-${e.structure}` : e.famille;
  let sansConstante = false;
  if (!e.aucuneCE) {
    if (e.famille === "fractionSousRacine") sansConstante = sansTermeConstant(e.numerateur, e.numerateurLatex) || sansTermeConstant(e.denominateur, e.denominateurLatex);
    else if (e.famille !== "pasDeCE") sansConstante = e.slots.some((s) => sansTermeConstant(s.coeffs, s.latex));
  }
  return { casParticulier: sansConstante ? "radicande-sans-constante" : null, forme };
}

export function profilDecompositionFonction(e: ExerciceDecompositionFonction): ProfilInstance {
  return { casParticulier: null, forme: `${e.couches.length}-couches` };
}
