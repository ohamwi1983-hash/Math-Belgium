// Copie 6e (4h) de `6e-6h/moteur6e/sessionIntegralesDefinies.ts` (64gen19 ← 6gen25, chantier GÉNÉRATEURS A du chapitre 2, 14/12/2026) — copiée pour que les deux années puissent diverger.
import type { ExerciceIntegralesDefinies } from "../../../../6e-6h/core6e/integralesDefinies.types";
import type { ReglagesSession6e } from "../../../../6e-6h/core6e/session6e.types";
import { demarrerEtapeTentatives, soumettreEtapeTentatives } from "../../../../6e-6h/moteur/etapeTentatives";
import type { ReglagesEtape } from "../../../../6e-6h/moteur/etapeTentatives";
import { phaseApres, phaseInitiale } from "../../../../6e-6h/moteur6e/typesIntegralesDefinies";
import type { EtatSessionIntegralesDefinies, PhaseIntegralesDefinies, ResultatExerciceIntegralesDefinies } from "../../../../6e-6h/moteur6e/typesIntegralesDefinies";
import { verifierEcran } from "../../../../6e-6h/moteur6e/verificationIntegralesDefinies";

/**
 * Couche B (6e) — moteur de session pour `6gen25`. N'importe jamais rien de `src/generateurs6e/` —
 * voir `sessionIntegralesDefinies.test.ts` (fixtures locales factices) et
 * `generateurs6e/integralesDefinies/session.integration.test.ts` pour la preuve. Mirroir EXACT de
 * `sessionCalculPrimitives.ts` (6gen23) — UNE SEULE fonction de soumission
 * (`soumettreReponseEcran`), `derniereTransitionRevelee` calculée AVANT le reset de
 * `etapeCourante`/`niveauAide` dans le même appel (piège "revele stale", CLAUDE.md point 4).
 */

const POINTS_DE_BASE = 100;

/** 2 niveaux d'aide sur tous les écrans (spec explicite pour chaque écran documenté). */
export const NIVEAU_AIDE_MAX = 2;

function etatInitial(
  exercice: ExerciceIntegralesDefinies,
): Pick<
  EtatSessionIntegralesDefinies,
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

export function demarrerSessionIntegralesDefinies(reglages: ReglagesSession6e, generateur: () => ExerciceIntegralesDefinies): EtatSessionIntegralesDefinies {
  return { reglages, generateur, indexExercice: 0, resultats: [], terminee: false, ...etatInitial(generateur()) };
}

function reglagesEtape(etat: EtatSessionIntegralesDefinies): ReglagesEtape {
  return { pointsDeBase: POINTS_DE_BASE, tentativesMax: etat.reglages.tentativesMax };
}

export function activerAideSuivante(etat: EtatSessionIntegralesDefinies): EtatSessionIntegralesDefinies {
  if (etat.terminee) throw new Error("activerAideSuivante : la session est déjà terminée");
  if (etat.niveauAide >= NIVEAU_AIDE_MAX) throw new Error("activerAideSuivante : niveau d'aide maximal déjà atteint pour cet écran");
  return { ...etat, niveauAide: etat.niveauAide + 1 };
}

function cloturerExerciceOuSuivant(etat: EtatSessionIntegralesDefinies, resultat: ResultatExerciceIntegralesDefinies): EtatSessionIntegralesDefinies {
  const resultats = [...etat.resultats, resultat];
  const indexExercice = etat.indexExercice + 1;
  if (indexExercice >= etat.reglages.nombreExercices) {
    return { ...etat, resultats, indexExercice, terminee: true };
  }
  return { ...etat, resultats, indexExercice, ...etatInitial(etat.generateur()) };
}

export function soumettreReponseEcran(etat: EtatSessionIntegralesDefinies, valeurs: string[]): EtatSessionIntegralesDefinies {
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
  const scoresPartiels: Partial<Record<PhaseIntegralesDefinies, number>> = { ...etat.scoresPartiels, [phaseCourante]: score };
  const revelesPartiels: Partial<Record<PhaseIntegralesDefinies, boolean>> = { ...etat.revelesPartiels, [phaseCourante]: revele };
  const aidePartiels: Partial<Record<PhaseIntegralesDefinies, boolean>> = { ...etat.aidePartiels, [phaseCourante]: etat.niveauAide > 0 };
  const phaseSuivante = phaseApres(exercice, phaseCourante);

  if (phaseSuivante === "termine") {
    const resultat: ResultatExerciceIntegralesDefinies = { exercice, scores: scoresPartiels };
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
