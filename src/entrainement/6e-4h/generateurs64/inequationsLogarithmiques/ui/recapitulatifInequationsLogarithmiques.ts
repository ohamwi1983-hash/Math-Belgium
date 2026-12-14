// Copie 6e (4h) de `6e-6h/ui6e/recapitulatifInequationsLogarithmiques.ts` (64gen6Log ← 6gen15, chantier GÉNÉRATEURS A du 14/12/2026) — copiée pour que les deux années puissent diverger.
import type { ExerciceInequationLogarithmique } from "../../../../6e-6h/core6e/inequationsLogarithmiques.types";
import type { EtatSessionInequationLogarithmique, PhaseInequationLogarithmique } from "../moteur/typesInequationsLogarithmiques";
import { phaseApres, phaseInitiale } from "../moteur/typesInequationsLogarithmiques";
import { LIBELLE_PHASE_LOG, contenuRecapPhase } from "./formatInequationsLogarithmiques";
import type { EntreeRecapitulatif } from "../../../../6e-6h/ui6e/recapitulatif";

/**
 * `formatInequationsLogarithmiques.ts` n'exporte PAS `formatReponseAttenduePhaseLatex` : la
 * fonction "réponse attendue" déjà utilisée par `App6gen15.tsx` pour `validation.reponseAttendue`
 * est `contenuRecapPhase(exercice, phase)` (`{texte, latex}`), jamais `etatActuel` (signature
 * `(phase, exercice)`, ordre INVERSÉ par rapport à `contenuRecapPhase` — vérifié par lecture
 * directe). Libellé via `LIBELLE_PHASE_LOG` (nom différent de `LIBELLE_PHASE`, déjà exporté sous ce
 * nom exact).
 */
function sequencePourExercice(exercice: ExerciceInequationLogarithmique): PhaseInequationLogarithmique[] {
  const phases: PhaseInequationLogarithmique[] = [];
  let phase: PhaseInequationLogarithmique | "termine" = phaseInitiale(exercice);
  while (phase !== "termine") {
    phases.push(phase);
    phase = phaseApres(phase, exercice);
  }
  return phases;
}

export function calculerRecapitulatifInequationsLogarithmiques(etat: EtatSessionInequationLogarithmique): EntreeRecapitulatif[] {
  const exercice = etat.exerciceCourant;
  const sequence = sequencePourExercice(exercice);
  const precedentes = sequence.slice(0, sequence.indexOf(etat.phase));

  return precedentes.map((phase) => {
    const contenu = contenuRecapPhase(exercice, phase);
    const estLatex = contenu.latex !== null;
    const valeur = estLatex ? (contenu.latex as string) : contenu.texte ?? "";
    const revele = etat.revelesPartiels[phase] ?? false;
    return { libelle: LIBELLE_PHASE_LOG[phase], estLatex, valeur, revele };
  });
}

export function calculerSegmentsProgressionInequationsLogarithmiques(etat: EtatSessionInequationLogarithmique) {
  const sequence = sequencePourExercice(etat.exerciceCourant);
  return sequence.map((phase) => {
    if (phase === etat.phase) return "courante" as const;
    if (etat.scoresPartiels[phase] === undefined) return "a-venir" as const;
    return etat.revelesPartiels[phase] ? ("revele" as const) : ("correcte" as const);
  });
}
