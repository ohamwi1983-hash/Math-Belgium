// Copie 6e (4h) de `6e-6h/moteur6e/sessionQuellePrimitive.ts` (64gen17 ← 6gen24, chantier GÉNÉRATEURS A du chapitre 2, 14/12/2026) — copiée pour que les deux années puissent diverger.
import type { ExerciceQuellePrimitive } from "../core/quellePrimitive.types";
import type { ReglagesSession6e } from "../../../../6e-6h/core6e/session6e.types";
import { demarrerEtapeTentatives, soumettreEtapeTentatives } from "../../../../6e-6h/moteur/etapeTentatives";
import type { ReglagesEtape } from "../../../../6e-6h/moteur/etapeTentatives";
import { phaseApres, phaseInitiale } from "./typesQuellePrimitive";
import type { EtatSessionQuellePrimitive, PhaseQuellePrimitive, ResultatExerciceQuellePrimitive } from "./typesQuellePrimitive";
import { verifierEcranQuellePrimitive } from "./verificationQuellePrimitive";

/**
 * Couche B (6e) — moteur de session pour `6gen24`. N'importe JAMAIS rien de `src/generateurs6e/`
 * (voir `sessionQuellePrimitive.test.ts`, fixtures locales factices, et
 * `generateurs6e/quellePrimitive/session.integration.test.ts` pour le seul fichier autorisé Couche
 * A + Couche B ensemble). Mirroir QUASI EXACT de `sessionCalculPrimitives.ts` (6gen23) — même
 * patron "une seule fonction de soumission" (`soumettreReponseEcran`), même piège "revele stale"
 * corrigé via `derniereTransitionRevelee` calculé AVANT le reset de `etapeCourante` (voir CLAUDE.md
 * point 3 des clarifications) — seule différence : les types/fonctions importés viennent de
 * `typesQuellePrimitive.ts`/`verificationQuellePrimitive.ts` plutôt que leurs équivalents 6gen23.
 */

const POINTS_DE_BASE = 100;

/** 2 niveaux d'aide sur tous les écrans, y compris l'écran final (spec explicite). */
export const NIVEAU_AIDE_MAX = 2;

function etatInitial(
  exercice: ExerciceQuellePrimitive,
): Pick<EtatSessionQuellePrimitive, "exerciceCourant" | "phase" | "etapeCourante" | "niveauAide" | "scoresPartiels" | "revelesPartiels" | "aidePartiels" | "derniereTransitionRevelee"> {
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

export function demarrerSessionQuellePrimitive(reglages: ReglagesSession6e, generateur: () => ExerciceQuellePrimitive): EtatSessionQuellePrimitive {
  return { reglages, generateur, indexExercice: 0, resultats: [], terminee: false, ...etatInitial(generateur()) };
}

function reglagesEtape(etat: EtatSessionQuellePrimitive): ReglagesEtape {
  return { pointsDeBase: POINTS_DE_BASE, tentativesMax: etat.reglages.tentativesMax };
}

export function activerAideSuivante(etat: EtatSessionQuellePrimitive): EtatSessionQuellePrimitive {
  if (etat.terminee) throw new Error("activerAideSuivante : la session est déjà terminée");
  if (etat.niveauAide >= NIVEAU_AIDE_MAX) throw new Error("activerAideSuivante : niveau d'aide maximal déjà atteint pour cet écran");
  return { ...etat, niveauAide: etat.niveauAide + 1 };
}

function cloturerExerciceOuSuivant(etat: EtatSessionQuellePrimitive, resultat: ResultatExerciceQuellePrimitive): EtatSessionQuellePrimitive {
  const resultats = [...etat.resultats, resultat];
  const indexExercice = etat.indexExercice + 1;
  if (indexExercice >= etat.reglages.nombreExercices) {
    return { ...etat, resultats, indexExercice, terminee: true };
  }
  return { ...etat, resultats, indexExercice, ...etatInitial(etat.generateur()) };
}

export function soumettreReponseEcran(etat: EtatSessionQuellePrimitive, valeurs: string[]): EtatSessionQuellePrimitive {
  if (etat.terminee) throw new Error("soumettreReponseEcran : la session est déjà terminée");
  const exercice = etat.exerciceCourant;
  const phaseCourante = etat.phase;

  const etapeCourante = soumettreEtapeTentatives<string[]>(etat.etapeCourante, valeurs, {
    ...reglagesEtape(etat),
    verifier: (r) => verifierEcranQuellePrimitive(exercice, phaseCourante, r),
    revelerReponse: () => {},
  });
  if (!etapeCourante.terminee) return { ...etat, etapeCourante, derniereTransitionRevelee: false };

  const revele = etapeCourante.revelee;
  const score = etapeCourante.score as number;
  const scoresPartiels: Partial<Record<PhaseQuellePrimitive, number>> = { ...etat.scoresPartiels, [phaseCourante]: score };
  const revelesPartiels: Partial<Record<PhaseQuellePrimitive, boolean>> = { ...etat.revelesPartiels, [phaseCourante]: revele };
  const aidePartiels: Partial<Record<PhaseQuellePrimitive, boolean>> = { ...etat.aidePartiels, [phaseCourante]: etat.niveauAide > 0 };
  const phaseSuivante = phaseApres(phaseCourante);

  if (phaseSuivante === "termine") {
    const resultat: ResultatExerciceQuellePrimitive = { exercice, scores: scoresPartiels };
    return { ...cloturerExerciceOuSuivant({ ...etat, revelesPartiels, aidePartiels }, resultat), derniereTransitionRevelee: revele };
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
