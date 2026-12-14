// Copie 6e (4h) de `src/entrainement/6e-6h/moteur6e/sessionProbabilitesProblemes.ts` (64gen64, « Probabilité », chantier GÉNÉRATEURS B du 14/12/2026).
import type { ExerciceProbabilitesProblemes } from "../core6e/probabilitesProblemes.types";
import type { ReglagesSession6e } from "../../../../6e-6h/core6e/session6e.types";
import { demarrerEtapeTentatives, soumettreEtapeTentatives } from "../../../../6e-6h/moteur/etapeTentatives";
import type { ReglagesEtape } from "../../../../6e-6h/moteur/etapeTentatives";
import { phaseApres, phaseInitiale } from "./typesProbabilitesProblemes";
import type { EtatSessionProbabilitesProblemes, PhaseProbabilitesProblemes, ResultatExerciceProbabilitesProblemes } from "./typesProbabilitesProblemes";
import { typeEcran, verifierEcran } from "./verificationProbabilitesProblemes";

/**
 * Couche B (6e) — moteur de session pour `6gen33`. N'importe jamais rien de `src/generateurs6e/` —
 * voir `sessionProbabilitesProblemes.test.ts` (fixtures locales factices) et
 * `generateurs6e/probabilitesProblemes/session.integration.test.ts` pour la preuve. Même patron que
 * `sessionIndependanceBayes.ts`/`sessionTiragesArbres.ts` : `soumettreReponseEcran(etat, valeurs:
 * string[])` UNIQUE, `etat.phase` porte déjà l'information de "quel écran", `verifierEcran` sait déjà
 * quoi vérifier (y compris pour les écrans "liste"/"choix", tous sérialisés en
 * `string[]` — voir `verificationProbabilitesProblemes.ts`, en-tête).
 */

const POINTS_DE_BASE = 100;

/** 2 niveaux d'aide sur tous les écrans (même convention que `6gen30`/`6gen31`/`6gen32`). */
export const NIVEAU_AIDE_MAX = 2;

function etatInitial(
  exercice: ExerciceProbabilitesProblemes,
): Pick<EtatSessionProbabilitesProblemes, "exerciceCourant" | "phase" | "etapeCourante" | "niveauAide" | "scoresPartiels" | "revelesPartiels" | "derniereTransitionRevelee"> {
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

export function demarrerSessionProbabilitesProblemes(reglages: ReglagesSession6e, generateur: () => ExerciceProbabilitesProblemes): EtatSessionProbabilitesProblemes {
  return { reglages, generateur, indexExercice: 0, resultats: [], terminee: false, ...etatInitial(generateur()) };
}

/** Écran à choix fermé (vrai/faux de la famille F) : UN SEUL essai (convention du site, même motif
 * que `sessionCalculAires.ts`) — sinon le 2e essai donne la réponse à coup sûr. */
export function tentativesMaxCourant(etat: EtatSessionProbabilitesProblemes): number {
  return typeEcran(etat.exerciceCourant, etat.phase) === "choix" ? 1 : etat.reglages.tentativesMax;
}

function reglagesEtape(etat: EtatSessionProbabilitesProblemes): ReglagesEtape {
  return { pointsDeBase: POINTS_DE_BASE, tentativesMax: tentativesMaxCourant(etat) };
}

export function activerAideSuivante(etat: EtatSessionProbabilitesProblemes): EtatSessionProbabilitesProblemes {
  if (etat.terminee) throw new Error("activerAideSuivante : la session est déjà terminée");
  if (etat.niveauAide >= NIVEAU_AIDE_MAX) throw new Error("activerAideSuivante : niveau d'aide maximal déjà atteint pour cet écran");
  return { ...etat, niveauAide: etat.niveauAide + 1 };
}

function cloturerExerciceOuSuivant(etat: EtatSessionProbabilitesProblemes, resultat: ResultatExerciceProbabilitesProblemes): EtatSessionProbabilitesProblemes {
  const resultats = [...etat.resultats, resultat];
  const indexExercice = etat.indexExercice + 1;
  if (indexExercice >= etat.reglages.nombreExercices) {
    return { ...etat, resultats, indexExercice, terminee: true };
  }
  return { ...etat, resultats, indexExercice, ...etatInitial(etat.generateur()) };
}

export function soumettreReponseEcran(etat: EtatSessionProbabilitesProblemes, valeurs: string[]): EtatSessionProbabilitesProblemes {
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
  const scoresPartiels: Partial<Record<PhaseProbabilitesProblemes, number>> = { ...etat.scoresPartiels, [phaseCourante]: score };
  const revelesPartiels: Partial<Record<PhaseProbabilitesProblemes, boolean>> = { ...etat.revelesPartiels, [phaseCourante]: revele };

  if (phaseSuivante === "termine") {
    const resultat: ResultatExerciceProbabilitesProblemes = { exercice, scores: scoresPartiels };
    return { ...cloturerExerciceOuSuivant(etat, resultat), derniereTransitionRevelee: revele };
  }

  return { ...etat, scoresPartiels, revelesPartiels, etapeCourante: demarrerEtapeTentatives(), niveauAide: 0, phase: phaseSuivante, derniereTransitionRevelee: revele };
}
