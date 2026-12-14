// Copie 6e (4h) de `6e-6h/moteur6e/typesQuellePrimitive.ts` (64gen17 ← 6gen24, chantier GÉNÉRATEURS A du chapitre 2, 14/12/2026) — copiée pour que les deux années puissent diverger.
import type { ExerciceQuellePrimitive } from "../core/quellePrimitive.types";
import type { ReglagesSession6e } from "../../../../6e-6h/core6e/session6e.types";
import type { EtatEtapeTentatives } from "../../../../6e-6h/moteur/etapeTentatives";
import { phaseApres as phaseApresBase, phaseInitiale as phaseInitialeBase } from "../../../../6e-6h/moteur6e/typesCalculPrimitives";
import type { PhaseCalculPrimitives } from "../../../../6e-6h/moteur6e/typesCalculPrimitives";

/**
 * Couche B (6e) — types de session pour `6gen24`. RÉUTILISE directement `phaseInitiale`/
 * `phaseApres` de `typesCalculPrimitives.ts` (6gen23, moteur↔moteur — réutilisation libre,
 * CLAUDE.md) pour parcourir les écrans EMPRUNTÉS (familles A/B/C/G), puis ajoute UNE SEULE phase
 * terminale nouvelle : `"final"` (condition initiale F(a)=b → C, puis F(x) complet). Mirroir exact
 * du patron `phaseInitiale`/`phaseApres`/`phasesPourExercice` de 6gen23 (pas de table statique,
 * parcourt la chaîne).
 */

export type PhaseQuellePrimitive = PhaseCalculPrimitives | "final";

export function phaseInitiale(exercice: ExerciceQuellePrimitive): PhaseQuellePrimitive {
  return phaseInitialeBase(exercice.exerciceBase);
}

/** Après la DERNIÈRE phase empruntée à 6gen23 ("termine" côté 6gen23), on enchaîne sur notre propre
 * écran final plutôt que de terminer l'exercice — seule différence avec `phaseApres` de 6gen23. */
export function phaseApres(phase: PhaseQuellePrimitive): PhaseQuellePrimitive | "termine" {
  if (phase === "final") return "termine";
  const suivante = phaseApresBase(phase);
  return suivante === "termine" ? "final" : suivante;
}

/** Liste ORDONNÉE des phases réellement traversées par CET exercice précis (écrans empruntés +
 * écran final) — voir `typesCalculPrimitives.ts` pour le même principe côté 6gen23. */
export function phasesPourExercice(exercice: ExerciceQuellePrimitive): PhaseQuellePrimitive[] {
  const phases: PhaseQuellePrimitive[] = [];
  let phase: PhaseQuellePrimitive | "termine" = phaseInitiale(exercice);
  while (phase !== "termine") {
    phases.push(phase);
    phase = phaseApres(phase);
  }
  return phases;
}

export interface ResultatExerciceQuellePrimitive {
  exercice: ExerciceQuellePrimitive;
  scores: Partial<Record<PhaseQuellePrimitive, number>>;
}

export interface EtatSessionQuellePrimitive {
  reglages: ReglagesSession6e;
  generateur: () => ExerciceQuellePrimitive;
  exerciceCourant: ExerciceQuellePrimitive;
  phase: PhaseQuellePrimitive;
  etapeCourante: EtatEtapeTentatives;
  niveauAide: number;
  /** Accumule au fil des écrans de l'exercice COURANT — remis à `{}` à chaque nouvel exercice. */
  scoresPartiels: Partial<Record<PhaseQuellePrimitive, number>>;
  /** Un booléen "révélé" par écran déjà clos, même principe que `scoresPartiels` — jusqu'au 2025-10,
   * déduit de `scoresPartiels[phase] === 0`, heuristique fausse ici : l'ancienne pénalité d'aide (supprimée)
   * (`Math.max(0, score - niveauAide * PENALITE_PAR_NIVEAU_AIDE)`) pouvait faire tomber une RÉUSSITE
   * fortement aidée à exactement 0, affichée alors à tort comme "révélée". Champ explicite ajouté
   * pendant le balayage générique (point A). */
  revelesPartiels: Partial<Record<PhaseQuellePrimitive, boolean>>;
  /** Vrai pour une phase si `niveauAide > 0` AU MOMENT de sa clôture — capturé dans
   * `soumettreReponseEcran`, jamais recalculé depuis le score. Pilote la puce jaune "correcte avec
   * aide" de `ProgressionPuces`. */
  aidePartiels: Partial<Record<PhaseQuellePrimitive, boolean>>;
  indexExercice: number;
  resultats: ResultatExerciceQuellePrimitive[];
  terminee: boolean;
  /** Vrai UNIQUEMENT juste après l'appel qui a clos un écran par épuisement des tentatives — piège
   * "revele stale" documenté CLAUDE.md, patron `6gen23` répliqué à l'identique (voir
   * `sessionQuellePrimitive.ts`, fonction `soumettreReponseEcran`). */
  derniereTransitionRevelee: boolean;
}
