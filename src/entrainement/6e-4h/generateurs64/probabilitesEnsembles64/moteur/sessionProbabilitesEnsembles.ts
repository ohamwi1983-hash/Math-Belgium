// Copie 6e (4h) de `6e-6h/moteur6e/sessionProbabilitesEnsembles.ts` (64gen57 ← 6gen30, « Probabilité », chantier GÉNÉRATEURS A du chapitre 5, 14/12/2026) — copiée pour que les deux années puissent diverger.
import type { ExerciceProbabilitesEnsembles } from "../core/probabilitesEnsembles.types";
import type { ReglagesSession6e } from "../../../../6e-6h/core6e/session6e.types";
import { demarrerEtapeTentatives, soumettreEtapeTentatives } from "../../../../6e-6h/moteur/etapeTentatives";
import type { ReglagesEtape } from "../../../../6e-6h/moteur/etapeTentatives";
import { estPhaseChoix, phaseApres, phaseInitiale } from "./typesProbabilitesEnsembles";
import type { EtatSessionProbabilitesEnsembles, PhaseProbabilitesEnsembles, ResultatExerciceProbabilitesEnsembles } from "./typesProbabilitesEnsembles";
import { verifierEcran } from "./verificationProbabilitesEnsembles";

/**
 * Couche B (6e) — moteur de session pour `6gen30`. N'importe jamais rien de `src/generateurs6e/` —
 * voir `sessionProbabilitesEnsembles.test.ts` (fixtures locales factices) et
 * `generateurs6e/probabilitesEnsembles/session.integration.test.ts` pour la preuve. Même patron
 * qu'`6gen23` (`soumettreReponseEcran(etat, valeurs: string[])` UNIQUE, `etat.phase` porte déjà
 * l'information de "quel écran", `verifierEcran` sait déjà quoi vérifier) — voir en-tête de
 * `sessionCalculPrimitives.ts` pour la justification complète, répliquée ici à l'identique.
 */

const POINTS_DE_BASE = 100;

/** 2 niveaux d'aide sur tous les écrans (spec explicite pour chaque écran documenté). */
export const NIVEAU_AIDE_MAX = 2;

function etatInitial(
  exercice: ExerciceProbabilitesEnsembles,
): Pick<EtatSessionProbabilitesEnsembles, "exerciceCourant" | "phase" | "etapeCourante" | "niveauAide" | "scoresPartiels" | "revelesPartiels" | "derniereTransitionRevelee"> {
  return {
    exerciceCourant: exercice,
    phase: phaseInitiale(exercice),
    etapeCourante: demarrerEtapeTentatives(),
    niveauAide: 0,
    scoresPartiels: {},
    revelesPartiels: {},
    derniereTransitionRevelee: false,
  };
}

export function demarrerSessionProbabilitesEnsembles(reglages: ReglagesSession6e, generateur: () => ExerciceProbabilitesEnsembles): EtatSessionProbabilitesEnsembles {
  return { reglages, generateur, indexExercice: 0, resultats: [], terminee: false, ...etatInitial(generateur()) };
}

/** Une seule tentative sur un écran à choix fermé (sinon l'élimination suffit à « réussir ») ;
 * `reglages.tentativesMax` sur les saisies libres. */
export const TENTATIVES_CHOIX_FERME = 1;

export function tentativesMaxPhase(etat: Pick<EtatSessionProbabilitesEnsembles, "phase" | "reglages">): number {
  return estPhaseChoix(etat.phase) ? TENTATIVES_CHOIX_FERME : etat.reglages.tentativesMax;
}

function reglagesEtape(etat: EtatSessionProbabilitesEnsembles): ReglagesEtape {
  return { pointsDeBase: POINTS_DE_BASE, tentativesMax: tentativesMaxPhase(etat) };
}

export function activerAideSuivante(etat: EtatSessionProbabilitesEnsembles): EtatSessionProbabilitesEnsembles {
  if (etat.terminee) throw new Error("activerAideSuivante : la session est déjà terminée");
  if (etat.niveauAide >= NIVEAU_AIDE_MAX) throw new Error("activerAideSuivante : niveau d'aide maximal déjà atteint pour cet écran");
  return { ...etat, niveauAide: etat.niveauAide + 1 };
}

function cloturerExerciceOuSuivant(etat: EtatSessionProbabilitesEnsembles, resultat: ResultatExerciceProbabilitesEnsembles): EtatSessionProbabilitesEnsembles {
  const resultats = [...etat.resultats, resultat];
  const indexExercice = etat.indexExercice + 1;
  if (indexExercice >= etat.reglages.nombreExercices) {
    return { ...etat, resultats, indexExercice, terminee: true };
  }
  return { ...etat, resultats, indexExercice, ...etatInitial(etat.generateur()) };
}

export function soumettreReponseEcran(etat: EtatSessionProbabilitesEnsembles, valeurs: string[]): EtatSessionProbabilitesEnsembles {
  if (etat.terminee) throw new Error("soumettreReponseEcran : la session est déjà terminée");
  const exercice = etat.exerciceCourant;
  const phaseCourante = etat.phase;

  const etapeCourante = soumettreEtapeTentatives<string[]>(etat.etapeCourante, valeurs, {
    ...reglagesEtape(etat),
    verifier: (r) => verifierEcran(exercice, phaseCourante, r),
    revelerReponse: () => {},
  });
  if (!etapeCourante.terminee) return { ...etat, etapeCourante, derniereTransitionRevelee: false };

  const revele = etapeCourante.revelee;
  const score = etapeCourante.score as number;
  const scoresPartiels: Partial<Record<PhaseProbabilitesEnsembles, number>> = { ...etat.scoresPartiels, [phaseCourante]: score };
  const revelesPartiels: Partial<Record<PhaseProbabilitesEnsembles, boolean>> = { ...etat.revelesPartiels, [phaseCourante]: revele };
  const phaseSuivante = phaseApres(phaseCourante);

  if (phaseSuivante === "termine") {
    const resultat: ResultatExerciceProbabilitesEnsembles = { exercice, scores: scoresPartiels };
    return { ...cloturerExerciceOuSuivant(etat, resultat), derniereTransitionRevelee: revele };
  }

  return { ...etat, scoresPartiels, revelesPartiels, etapeCourante: demarrerEtapeTentatives(), niveauAide: 0, phase: phaseSuivante, derniereTransitionRevelee: revele };
}
