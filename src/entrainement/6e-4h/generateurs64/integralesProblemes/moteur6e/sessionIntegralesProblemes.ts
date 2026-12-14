// Copie 6e (4h) de `src/entrainement/6e-6h/moteur6e/sessionIntegralesProblemes.ts` (64gen26, « Intégrales et primitives »).
import type { ExerciceIntegralesProblemes } from "../core6e/integralesProblemes.types";
import type { ReglagesSession6e } from "../../../../6e-6h/core6e/session6e.types";
import { demarrerEtapeTentatives, soumettreEtapeTentatives } from "../../../../6e-6h/moteur/etapeTentatives";
import type { ReglagesEtape } from "../../../../6e-6h/moteur/etapeTentatives";
import { phaseApres, phaseInitiale } from "./typesIntegralesProblemes";
import type { EtatSessionIntegralesProblemes, PhaseIntegralesProblemes, ResultatExerciceIntegralesProblemes } from "./typesIntegralesProblemes";
import { verifierEcran } from "./verificationIntegralesProblemes";

/**
 * Couche B (6e) — moteur de session pour `6gen29`. N'importe jamais rien de `src/generateurs6e/` —
 * voir `sessionIntegralesProblemes.test.ts` (fixtures locales factices) et
 * `generateurs6e/integralesProblemes/session.integration.test.ts`. Mirroir structurel de
 * `sessionVolumesRevolution.ts` (6gen27), jamais importé (chaque générateur garde son propre moteur
 * de session — CLAUDE.md).
 */

const POINTS_DE_BASE = 100;

export const NIVEAU_AIDE_MAX = 2;

function etatInitial(
  exercice: ExerciceIntegralesProblemes,
): Pick<
  EtatSessionIntegralesProblemes,
  "exerciceCourant" | "phase" | "etapeCourante" | "niveauAide" | "scoresPartiels" | "revelesPartiels" | "aidePartiels" | "derniereTransitionRevelee"
> {
  return {
    exerciceCourant: exercice,
    phase: phaseInitiale(exercice),
    etapeCourante: demarrerEtapeTentatives(),
    niveauAide: 0,
    scoresPartiels: {},
    revelesPartiels: {},
    aidePartiels: {},
    derniereTransitionRevelee: false,
  };
}

export function demarrerSessionIntegralesProblemes(reglages: ReglagesSession6e, generateur: () => ExerciceIntegralesProblemes): EtatSessionIntegralesProblemes {
  return { reglages, generateur, indexExercice: 0, resultats: [], terminee: false, ...etatInitial(generateur()) };
}

/** Écrans de CHOIX FERMÉ (comparaison des travaux, interprétation de la valeur moyenne) : une seule
 * tentative — sinon gagnables par élimination (audit 6e ch.4, point 5). Les autres écrans gardent le
 * réglage de session. */
const PHASES_CHOIX: PhaseIntegralesProblemes[] = ["cEcran4", "eEcran3"];

export function tentativesMaxEcran(etat: EtatSessionIntegralesProblemes): number {
  return PHASES_CHOIX.includes(etat.phase) ? 1 : etat.reglages.tentativesMax;
}

function reglagesEtape(etat: EtatSessionIntegralesProblemes): ReglagesEtape {
  return { pointsDeBase: POINTS_DE_BASE, tentativesMax: tentativesMaxEcran(etat) };
}

export function activerAideSuivante(etat: EtatSessionIntegralesProblemes): EtatSessionIntegralesProblemes {
  if (etat.terminee) throw new Error("activerAideSuivante : la session est déjà terminée");
  if (etat.niveauAide >= NIVEAU_AIDE_MAX) throw new Error("activerAideSuivante : niveau d'aide maximal déjà atteint pour cet écran");
  return { ...etat, niveauAide: etat.niveauAide + 1 };
}

function cloturerExerciceOuSuivant(etat: EtatSessionIntegralesProblemes, resultat: ResultatExerciceIntegralesProblemes): EtatSessionIntegralesProblemes {
  const resultats = [...etat.resultats, resultat];
  const indexExercice = etat.indexExercice + 1;
  if (indexExercice >= etat.reglages.nombreExercices) {
    return { ...etat, resultats, indexExercice, terminee: true };
  }
  return { ...etat, resultats, indexExercice, ...etatInitial(etat.generateur()) };
}

export function soumettreReponseEcran(etat: EtatSessionIntegralesProblemes, valeurs: string[]): EtatSessionIntegralesProblemes {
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
  const scoresPartiels: Partial<Record<PhaseIntegralesProblemes, number>> = { ...etat.scoresPartiels, [phaseCourante]: score };
  const revelesPartiels: Partial<Record<PhaseIntegralesProblemes, boolean>> = { ...etat.revelesPartiels, [phaseCourante]: revele };
  const aidePartiels: Partial<Record<PhaseIntegralesProblemes, boolean>> = { ...etat.aidePartiels, [phaseCourante]: etat.niveauAide > 0 };
  const phaseSuivante = phaseApres(exercice, phaseCourante);

  if (phaseSuivante === "termine") {
    const resultat: ResultatExerciceIntegralesProblemes = { exercice, scores: scoresPartiels };
    return { ...cloturerExerciceOuSuivant({ ...etat, aidePartiels, revelesPartiels }, resultat), derniereTransitionRevelee: revele };
  }

  return {
    ...etat,
    scoresPartiels,
    revelesPartiels,
    aidePartiels,
    etapeCourante: demarrerEtapeTentatives(),
    niveauAide: 0,
    phase: phaseSuivante,
    derniereTransitionRevelee: revele,
  };
}
