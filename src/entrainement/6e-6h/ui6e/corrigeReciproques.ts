import type { Arcfonction } from "../core6e/cyclometrique.types";
import type { EnsembleReelGuide } from "../core6e/ensembleReel.types";
import type { EtapeCorrection, FragmentConsigne, LigneCalcul } from "../../export/genererFeuilleExercices";
import { ligne } from "../../export/corrigeTableau";
import { finaliserCorrige } from "./corrigeLogarithmes1";
import { sansRepetition } from "./corrigeLogarithmes2";
import { formatEnsembleReelLatex } from "./formatEnsembleReel";

/**
 * Briques communes du corrigé détaillé « comme au tableau » du chapitre 1 de 6e (fonctions
 * réciproques et cyclométriques : 6gen1 à 6gen5) — règle `.claude/rules/feuilles-evaluations.md`
 * (« Corrigé détaillé — comme au tableau »). SANS `docx` : importé par les adaptateurs papier ET par
 * les générateurs interactifs (corrigé de l'étape révélée).
 *
 * Réutilise les briques des chapitres 2 et 3 (nombres exacts, termes signés, `finaliserCorrige`,
 * `sansRepetition`) ; ajoute les renvois `COURS_*` aux points du chapitre (1 à 11), les noms et
 * dérivées des arcfonctions, les valeurs remarquables et l'écriture des ensembles.
 */

export { affine, finaliserCorrige, frac, justif, listeEt, nb, parE, parN, rationnel, sommeTermes, terme } from "./corrigeLogarithmes1";
export { dec, sansRepetition, vaut } from "./corrigeLogarithmes2";

// Renvois aux points du cours, redécoupé le 17/12/2026 en 11 points (une constante par point, choisie par le SENS de
// l'étape ; les anciennes constantes `COURS_RECIPROQUE`, `COURS_CYCLO`… ont été retirées pour que tsc signale chaque usage).
export const COURS_DEFINIR_RECIPROQUE = "(cours, point 1)";
export const COURS_TROUVER_RECIPROQUE = "(cours, point 2)";
export const COURS_RESTREINDRE = "(cours, point 3)";
export const COURS_DERIVER_RECIPROQUE = "(cours, point 4)";
export const COURS_DEFINIR_ARC = "(cours, point 5)";
export const COURS_PROPRIETES_ARC = "(cours, point 6)";
export const COURS_COMPOSER_ARC = "(cours, point 7)";
export const COURS_EQUATIONS_ARC = "(cours, point 8)";
export const COURS_DERIVEES_ARC = "(cours, point 9)";
export const COURS_GRAPHES_ARC = "(cours, point 10)";
export const COURS_ETUDE_ARC = "(cours, point 11)";

type Fragments = FragmentConsigne[];

export const NOM_ARC: Record<Arcfonction, string> = { arcsin: "\\arcsin", arccos: "\\arccos", arctan: "\\arctan" };
export const NOM_TRIG_DE_ARC: Record<Arcfonction, string> = { arcsin: "\\sin", arccos: "\\cos", arctan: "\\tan" };

/** Domaine de définition d'une arcfonction (LaTeX). */
export const DOMAINE_ARC: Record<Arcfonction, string> = { arcsin: "[-1\\,;\\,1]", arccos: "[-1\\,;\\,1]", arctan: "\\mathbb{R}" };

/** Ensemble image (intervalle de restriction de la fonction trigonométrique). */
export const IMAGE_ARC: Record<Arcfonction, string> = {
  arcsin: "\\left[-\\dfrac{\\pi}{2}\\,;\\,\\dfrac{\\pi}{2}\\right]",
  arccos: "[0\\,;\\,\\pi]",
  arctan: "\\left]-\\dfrac{\\pi}{2}\\,;\\,\\dfrac{\\pi}{2}\\right[",
};

/** Formule de la dérivée d'une arcfonction en son argument `u` (lettre générique). */
export const DERIVEE_ARC_U: Record<Arcfonction, string> = {
  arcsin: "\\left(\\arcsin u\\right)'=\\dfrac{u'}{\\sqrt{1-u^{2}}}",
  arccos: "\\left(\\arccos u\\right)'=-\\dfrac{u'}{\\sqrt{1-u^{2}}}",
  arctan: "\\left(\\arctan u\\right)'=\\dfrac{u'}{1+u^{2}}",
};

/** Ensemble en LaTeX (bornes exactes, dénominateur jusqu'à 300). */
export function ensembleL(e: EnsembleReelGuide): string {
  return formatEnsembleReelLatex(e, 300);
}

/** Un nombre `x` appartient-il à l'ensemble ? (bornes à 1e-9 près). */
export function appartientEnsemble(x: number, e: EnsembleReelGuide): boolean {
  const EPS = 1e-9;
  if (e.forme === "reel") return true;
  if (e.forme === "prive_points") return !e.points.some((p) => Math.abs(p - x) < EPS);
  return e.morceaux.some((m) => {
    if (m.inf !== null && (x < m.inf - EPS || (Math.abs(x - m.inf) < EPS && !m.infInclus))) return false;
    if (m.sup !== null && (x > m.sup + EPS || (Math.abs(x - m.sup) < EPS && !m.supInclus))) return false;
    return true;
  });
}

/** Lignes sans répétition (même LaTeX, `\dfrac`/`\frac` près). */
export function lignesPropres(lignes: LigneCalcul[]): LigneCalcul[] {
  return sansRepetition(lignes);
}

/** Ligne de calcul (réexport, pour n'importer qu'un module dans les corrigés du chapitre). */
export { ligne };

/** Finition des corrigés du chapitre : fractions lisibles, justifications insécables. */
export function finaliser(etapes: EtapeCorrection[]): EtapeCorrection[] {
  return finaliserCorrige(etapes);
}

/** Fragments « texte » suivis d'un renvoi au cours. */
export function avecRenvoi(fr: Fragments, renvoi: string): Fragments {
  return [...fr, { type: "texte", valeur: ` ${renvoi}.` }];
}
