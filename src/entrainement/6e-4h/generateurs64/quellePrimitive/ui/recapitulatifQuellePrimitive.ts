// Copie 6e (4h) de `6e-6h/ui6e/recapitulatifQuellePrimitive.ts` (64gen17 ← 6gen24, chantier GÉNÉRATEURS A du chapitre 2, 14/12/2026) — copiée pour que les deux années puissent diverger.
import type { EtatSessionQuellePrimitive, PhaseQuellePrimitive } from "../moteur/typesQuellePrimitive";
import { phasesPourExercice } from "../moteur/typesQuellePrimitive";
import type { EntreeRecapitulatif } from "../../../../6e-6h/ui6e/recapitulatif";
import { LIBELLE_PHASE, formatReponseAttenduePhaseLatexQuellePrimitive } from "./formatQuellePrimitive";

/**
 * Construit le récapitulatif des écrans déjà clos de l'exercice en cours. Réutilise
 * `LIBELLE_PHASE`/`formatReponseAttenduePhaseLatexQuellePrimitive` de `formatQuellePrimitive.ts` et
 * `phasesPourExercice` de `moteur6e/typesQuellePrimitive.ts` — jamais une logique recalculée
 * séparément (même patron que `recapitulatifEquationsExpLog.ts`, 6gen14).
 */
export function calculerRecapitulatifQuellePrimitive(etat: EtatSessionQuellePrimitive): EntreeRecapitulatif[] {
  const exercice = etat.exerciceCourant;
  const sequence = phasesPourExercice(exercice);
  const precedentes = sequence.slice(0, sequence.indexOf(etat.phase));

  return precedentes.map((phase: PhaseQuellePrimitive) => {
    const valeurs = formatReponseAttenduePhaseLatexQuellePrimitive(exercice, phase);
    const revele = etat.revelesPartiels[phase] ?? false;
    return { libelle: LIBELLE_PHASE[phase], estLatex: true, valeur: valeurs.join(" \\quad "), valeurs, revele };
  });
}

/** Une puce par écran RÉELLEMENT traversé par CET exercice précis (`phasesPourExercice`). */
export function calculerSegmentsProgressionQuellePrimitive(etat: EtatSessionQuellePrimitive) {
  const sequence = phasesPourExercice(etat.exerciceCourant);
  return sequence.map((phase) => {
    if (phase === etat.phase) return "courante" as const;
    if (etat.scoresPartiels[phase] === undefined) return "a-venir" as const;
    if (etat.revelesPartiels[phase]) return "revele" as const;
    return etat.aidePartiels[phase] ? ("aide" as const) : ("correcte" as const);
  });
}
