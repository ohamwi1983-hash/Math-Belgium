// Copie 6e (4h) de `6e-6h/moteur6e/typesProbabilitesEnsembles.ts` (64gen57 ← 6gen30, « Probabilité », chantier GÉNÉRATEURS A du chapitre 5, 14/12/2026) — copiée pour que les deux années puissent diverger.
import type { ExerciceProbabilitesEnsembles } from "../core/probabilitesEnsembles.types";
import type { ReglagesSession6e } from "../../../../6e-6h/core6e/session6e.types";
import type { EtatEtapeTentatives } from "../../../../6e-6h/moteur/etapeTentatives";

/**
 * Couche B (6e) — types de session pour `6gen30`. 2 familles, chacune une longueur FIXE de chaîne
 * d'écrans (A : 3, B : 4 — jamais de variation par sous-type/contexte à l'intérieur d'une famille,
 * contrairement à `typesCalculPrimitives.ts`/6gen23) — `phaseInitiale`/`phaseApres` dispatchent
 * seulement sur `exercice.famille`. Même patron générique `phasesPourExercice`
 * (parcourt la chaîne plutôt qu'une table statique) que `typesCalculPrimitives.ts`, gardé pour la
 * cohérence transversale du chantier même si la structure ici est plus simple.
 */

export type PhaseProbabilitesEnsembles = "aEcran1" | "aEcran2" | "aEcran3" | "bEcran1" | "bEcran2" | "bEcran3" | "bEcran4" | "cEcran1" | "cEcran2" | "cEcran3" | "cEcran4";

/** Écrans à CHOIX FERMÉ (boutons) : `aEcran3`, `bEcran4`. */
export function estPhaseChoix(phase: PhaseProbabilitesEnsembles): boolean {
  return phase === "aEcran3" || phase === "bEcran4";
}

export function phaseInitiale(exercice: ExerciceProbabilitesEnsembles): PhaseProbabilitesEnsembles {
  return exercice.famille === "A" ? "aEcran1" : exercice.famille === "C" ? "cEcran1" : "bEcran1";
}

export function phaseApres(phase: PhaseProbabilitesEnsembles): PhaseProbabilitesEnsembles | "termine" {
  switch (phase) {
    case "aEcran1":
      return "aEcran2";
    case "aEcran2":
      return "aEcran3";
    case "aEcran3":
      return "termine";
    case "bEcran1":
      return "bEcran2";
    case "bEcran2":
      return "bEcran3";
    case "bEcran3":
      return "bEcran4";
    case "bEcran4":
      return "termine";
    case "cEcran1":
      return "cEcran2";
    case "cEcran2":
      return "cEcran3";
    case "cEcran3":
      return "cEcran4";
    case "cEcran4":
      return "termine";
  }
}

/** Liste ORDONNÉE des phases réellement traversées par CET exercice — parcourt la chaîne
 * `phaseInitiale → phaseApres`, jamais une table statique (voir en-tête de fichier). Réutilisée par
 * `ui6e/formatProbabilitesEnsembles.ts` (récapitulatif) et `sessionProbabilitesEnsembles.ts`. */
export function phasesPourExercice(exercice: ExerciceProbabilitesEnsembles): PhaseProbabilitesEnsembles[] {
  const phases: PhaseProbabilitesEnsembles[] = [];
  let phase: PhaseProbabilitesEnsembles | "termine" = phaseInitiale(exercice);
  while (phase !== "termine") {
    phases.push(phase);
    phase = phaseApres(phase);
  }
  return phases;
}

export interface ResultatExerciceProbabilitesEnsembles {
  exercice: ExerciceProbabilitesEnsembles;
  scores: Partial<Record<PhaseProbabilitesEnsembles, number>>;
}

export interface EtatSessionProbabilitesEnsembles {
  reglages: ReglagesSession6e;
  generateur: () => ExerciceProbabilitesEnsembles;
  exerciceCourant: ExerciceProbabilitesEnsembles;
  phase: PhaseProbabilitesEnsembles;
  etapeCourante: EtatEtapeTentatives;
  niveauAide: number;
  /** Accumule au fil des écrans de l'exercice COURANT — remis à `{}` à chaque nouvel exercice. */
  scoresPartiels: Partial<Record<PhaseProbabilitesEnsembles, number>>;
  /** Un booléen "révélé" par écran déjà clos, même principe que `scoresPartiels` — jusqu'au 2025-10,
   * déduit de `scoresPartiels[phase] === 0`, heuristique fausse ici : l'ancienne pénalité d'aide (supprimée)
   * (`Math.max(0, score - niveauAide * PENALITE_PAR_NIVEAU_AIDE)`) pouvait faire tomber une RÉUSSITE
   * fortement aidée à exactement 0, affichée alors à tort comme "révélée". Champ explicite ajouté
   * pendant le balayage générique (point A). */
  revelesPartiels: Partial<Record<PhaseProbabilitesEnsembles, boolean>>;
  indexExercice: number;
  resultats: ResultatExerciceProbabilitesEnsembles[];
  terminee: boolean;
  /** Vrai UNIQUEMENT juste après l'appel qui a clos un écran par épuisement des tentatives — piège
   * "revele stale" documenté CLAUDE.md, patron `6gen18`/`6gen21`/`6gen23` répliqué à l'identique
   * (voir `sessionProbabilitesEnsembles.ts`, fonction `soumettreReponseEcran`). */
  derniereTransitionRevelee: boolean;
}
