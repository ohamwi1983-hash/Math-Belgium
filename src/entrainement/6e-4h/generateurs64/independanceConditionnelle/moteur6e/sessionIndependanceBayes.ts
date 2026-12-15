// Copie 6e (4h) de `src/entrainement/6e-6h/moteur6e/sessionIndependanceBayes.ts` (64gen63, « Probabilité », chantier GÉNÉRATEURS B du 14/12/2026).
import type { ExerciceIndependanceBayes } from "../../../../6e-6h/core6e/independanceBayes.types";
import type { ReglagesSession6e } from "../../../../6e-6h/core6e/session6e.types";
import { demarrerEtapeTentatives, soumettreEtapeTentatives } from "../../../../6e-6h/moteur/etapeTentatives";
import type { ReglagesEtape } from "../../../../6e-6h/moteur/etapeTentatives";
import { phaseApres, phaseInitiale } from "../../../../6e-6h/moteur6e/typesIndependanceBayes";
import type { EtatSessionIndependanceBayes, PhaseIndependanceBayes, ResultatExerciceIndependanceBayes } from "../../../../6e-6h/moteur6e/typesIndependanceBayes";
import { verifierEcran } from "../../../../6e-6h/moteur6e/verificationIndependanceBayes";

/**
 * Couche B (6e) — moteur de session pour `6gen32`. N'importe jamais rien de `src/generateurs6e/` —
 * voir `sessionIndependanceBayes.test.ts` (fixtures locales factices) et
 * `generateurs6e/independanceBayes/session.integration.test.ts` pour la preuve. Même patron que
 * `sessionProbabilitesEnsembles.ts` (6gen30) : `soumettreReponseEcran(etat, valeurs: string[])`
 * UNIQUE, `etat.phase` porte déjà l'information de "quel écran", `verifierEcran` sait déjà quoi
 * vérifier.
 */

const POINTS_DE_BASE = 100;

/** 2 niveaux d'aide sur tous les écrans (spec explicite pour chaque écran documenté). */
export const NIVEAU_AIDE_MAX = 2;

function etatInitial(
  exercice: ExerciceIndependanceBayes,
): Pick<EtatSessionIndependanceBayes, "exerciceCourant" | "phase" | "etapeCourante" | "niveauAide" | "scoresPartiels" | "revelesPartiels" | "derniereTransitionRevelee"> {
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

export function demarrerSessionIndependanceBayes(reglages: ReglagesSession6e, generateur: () => ExerciceIndependanceBayes): EtatSessionIndependanceBayes {
  return { reglages, generateur, indexExercice: 0, resultats: [], terminee: false, ...etatInitial(generateur()) };
}

/** Écrans à choix fermé (incompatibles / indépendants / ni l'un ni l'autre) : UN SEUL essai
 * (convention du site) — sinon l'élimination donne la réponse au 2e ou 3e essai. */
const PHASES_CHOIX_FERME: PhaseIndependanceBayes[] = ["bIndepEcran2"];

export function estPhaseChoix(phase: PhaseIndependanceBayes): boolean {
  return PHASES_CHOIX_FERME.includes(phase);
}

export function tentativesMaxCourant(etat: EtatSessionIndependanceBayes): number {
  return estPhaseChoix(etat.phase) ? 1 : etat.reglages.tentativesMax;
}

function reglagesEtape(etat: EtatSessionIndependanceBayes): ReglagesEtape {
  return { pointsDeBase: POINTS_DE_BASE, tentativesMax: tentativesMaxCourant(etat) };
}

export function activerAideSuivante(etat: EtatSessionIndependanceBayes): EtatSessionIndependanceBayes {
  if (etat.terminee) throw new Error("activerAideSuivante : la session est déjà terminée");
  if (etat.niveauAide >= NIVEAU_AIDE_MAX) throw new Error("activerAideSuivante : niveau d'aide maximal déjà atteint pour cet écran");
  return { ...etat, niveauAide: etat.niveauAide + 1 };
}

function cloturerExerciceOuSuivant(etat: EtatSessionIndependanceBayes, resultat: ResultatExerciceIndependanceBayes): EtatSessionIndependanceBayes {
  const resultats = [...etat.resultats, resultat];
  const indexExercice = etat.indexExercice + 1;
  if (indexExercice >= etat.reglages.nombreExercices) {
    return { ...etat, resultats, indexExercice, terminee: true };
  }
  return { ...etat, resultats, indexExercice, ...etatInitial(etat.generateur()) };
}

export function soumettreReponseEcran(etat: EtatSessionIndependanceBayes, valeurs: string[]): EtatSessionIndependanceBayes {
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
  const phaseSuivante = phaseApres(phaseCourante);
  const scoresPartiels: Partial<Record<PhaseIndependanceBayes, number>> = { ...etat.scoresPartiels, [phaseCourante]: score };
  const revelesPartiels: Partial<Record<PhaseIndependanceBayes, boolean>> = { ...etat.revelesPartiels, [phaseCourante]: revele };

  if (phaseSuivante === "termine") {
    const resultat: ResultatExerciceIndependanceBayes = { exercice, scores: scoresPartiels };
    return { ...cloturerExerciceOuSuivant({ ...etat, revelesPartiels }, resultat), derniereTransitionRevelee: revele };
  }

  return {
    ...etat,
    scoresPartiels,
    revelesPartiels,
    etapeCourante: demarrerEtapeTentatives(),
    niveauAide: 0,
    phase: phaseSuivante,
    derniereTransitionRevelee: revele,
  };
}
