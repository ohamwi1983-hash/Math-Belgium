// Copie 6e (4h) de `6e-6h/ui6e/recapitulatifCalculPrimitives.ts` (64gen16 ← 6gen23, chantier GÉNÉRATEURS A du chapitre 2, 14/12/2026) — copiée pour que les deux années puissent diverger.
import type { EtatSessionCalculPrimitives, PhaseCalculPrimitives } from "../../../../6e-6h/moteur6e/typesCalculPrimitives";
import { phasesPourExercice } from "../../../../6e-6h/moteur6e/typesCalculPrimitives";
import type { EntreeRecapitulatif } from "../../../../6e-6h/ui6e/recapitulatif";
import { LIBELLE_PHASE, formatReponseAttenduePhaseLatex } from "../../../../6e-6h/ui6e/formatCalculPrimitives";

/**
 * Construit le récapitulatif des écrans déjà clos de l'exercice en cours. Réutilise
 * `LIBELLE_PHASE`/`formatReponseAttenduePhaseLatex` de `formatCalculPrimitives.ts` et
 * `phasesPourExercice` de `moteur6e/typesCalculPrimitives.ts` (PAS de table statique
 * `PHASES_PAR_FAMILLE` pour ce générateur — voir l'en-tête de ce fichier) — jamais une logique
 * recalculée séparément (même patron que `recapitulatifEquationsExpLog.ts`, 6gen14).
 */
export function calculerRecapitulatifCalculPrimitives(etat: EtatSessionCalculPrimitives): EntreeRecapitulatif[] {
  const exercice = etat.exerciceCourant;
  const sequence = phasesPourExercice(exercice);
  const precedentes = sequence.slice(0, sequence.indexOf(etat.phase));

  return precedentes.map((phase: PhaseCalculPrimitives) => {
    const valeurs = formatReponseAttenduePhaseLatex(exercice, phase);
    const revele = etat.revelesPartiels[phase] ?? false;
    return { libelle: LIBELLE_PHASE[phase], estLatex: true, valeur: valeurs.join(" \\quad "), valeurs, revele };
  });
}

/** Une puce par écran RÉELLEMENT traversé par CET exercice précis (`phasesPourExercice`). */
export function calculerSegmentsProgressionCalculPrimitives(etat: EtatSessionCalculPrimitives) {
  const sequence = phasesPourExercice(etat.exerciceCourant);
  return sequence.map((phase) => {
    if (phase === etat.phase) return "courante" as const;
    if (etat.scoresPartiels[phase] === undefined) return "a-venir" as const;
    if (etat.revelesPartiels[phase]) return "revele" as const;
    return etat.aidePartiels[phase] ? ("aide" as const) : ("correcte" as const);
  });
}
