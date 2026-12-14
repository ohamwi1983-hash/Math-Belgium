// Copie 6e (4h) de `6e-6h/moteur6e/sessionTiragesArbres.ts` (64gen61 ← 6gen31, « Probabilité », chantier GÉNÉRATEURS A du chapitre 5, 14/12/2026) — copiée pour que les deux années puissent diverger.
import type { ExerciceTiragesArbres } from "../../../../6e-6h/core6e/tiragesArbres.types";
import type { ReglagesSession6e } from "../../../../6e-6h/core6e/session6e.types";
import { demarrerEtapeTentatives, soumettreEtapeTentatives } from "../../../../6e-6h/moteur/etapeTentatives";
import type { ReglagesEtape } from "../../../../6e-6h/moteur/etapeTentatives";
import { phaseApres, phaseInitiale } from "../../../../6e-6h/moteur6e/typesTiragesArbres";
import type { EtatSessionTiragesArbres, PhaseTiragesArbres, ResultatExerciceTiragesArbres } from "../../../../6e-6h/moteur6e/typesTiragesArbres";
import { verifierEcran } from "../../../../6e-6h/moteur6e/verificationTiragesArbres";

/**
 * Couche B (6e) — moteur de session pour `6gen31`. N'importe jamais rien de `src/generateurs6e/` —
 * voir `sessionTiragesArbres.test.ts` (fixtures locales factices) et
 * `generateurs6e/tiragesArbres/session.integration.test.ts` pour la preuve. Même patron que
 * `sessionProbabilitesEnsembles.ts` (6gen30) : `soumettreReponseEcran(etat, valeurs: string[])`
 * UNIQUE, `etat.phase` porte déjà l'information de "quel écran", `verifierEcran` sait déjà quoi
 * vérifier — réutilise directement `moteur/etapeTentatives.ts` (brique VRAIMENT partagée entre
 * générateurs de ce chantier, CLAUDE.md).
 */

const POINTS_DE_BASE = 100;

/** 2 niveaux d'aide sur tous les écrans (spec explicite pour chaque écran documenté). */
export const NIVEAU_AIDE_MAX = 2;

function etatInitial(
  exercice: ExerciceTiragesArbres,
): Pick<EtatSessionTiragesArbres, "exerciceCourant" | "phase" | "etapeCourante" | "niveauAide" | "scoresPartiels" | "revelesPartiels" | "derniereTransitionRevelee"> {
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

export function demarrerSessionTiragesArbres(reglages: ReglagesSession6e, generateur: () => ExerciceTiragesArbres): EtatSessionTiragesArbres {
  return { reglages, generateur, indexExercice: 0, resultats: [], terminee: false, ...etatInitial(generateur()) };
}

function reglagesEtape(etat: EtatSessionTiragesArbres): ReglagesEtape {
  return { pointsDeBase: POINTS_DE_BASE, tentativesMax: etat.reglages.tentativesMax };
}

export function activerAideSuivante(etat: EtatSessionTiragesArbres): EtatSessionTiragesArbres {
  if (etat.terminee) throw new Error("activerAideSuivante : la session est déjà terminée");
  if (etat.niveauAide >= NIVEAU_AIDE_MAX) throw new Error("activerAideSuivante : niveau d'aide maximal déjà atteint pour cet écran");
  return { ...etat, niveauAide: etat.niveauAide + 1 };
}

function cloturerExerciceOuSuivant(etat: EtatSessionTiragesArbres, resultat: ResultatExerciceTiragesArbres): EtatSessionTiragesArbres {
  const resultats = [...etat.resultats, resultat];
  const indexExercice = etat.indexExercice + 1;
  if (indexExercice >= etat.reglages.nombreExercices) {
    return { ...etat, resultats, indexExercice, terminee: true };
  }
  return { ...etat, resultats, indexExercice, ...etatInitial(etat.generateur()) };
}

export function soumettreReponseEcran(etat: EtatSessionTiragesArbres, valeurs: string[]): EtatSessionTiragesArbres {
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
  const scoresPartiels: Partial<Record<PhaseTiragesArbres, number>> = { ...etat.scoresPartiels, [phaseCourante]: score };
  const revelesPartiels: Partial<Record<PhaseTiragesArbres, boolean>> = { ...etat.revelesPartiels, [phaseCourante]: revele };
  const phaseSuivante = phaseApres(phaseCourante);

  if (phaseSuivante === "termine") {
    const resultat: ResultatExerciceTiragesArbres = { exercice, scores: scoresPartiels };
    return { ...cloturerExerciceOuSuivant(etat, resultat), derniereTransitionRevelee: revele };
  }

  return { ...etat, scoresPartiels, revelesPartiels, etapeCourante: demarrerEtapeTentatives(), niveauAide: 0, phase: phaseSuivante, derniereTransitionRevelee: revele };
}
