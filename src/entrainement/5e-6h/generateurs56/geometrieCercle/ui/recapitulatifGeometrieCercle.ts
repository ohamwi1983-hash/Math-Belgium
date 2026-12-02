// Copie 5e (6h) de `5e-4h/ui5e/recapitulatifGeometrieCercle.ts` (56gen32 ← 5gen12, chantier D1 du 02/12/2026) — copiée pour que les deux années puissent diverger.
import type { EtatSessionGeometrieCercle } from "../../../../5e-4h/moteur5e/typesGeometrieCercle";
import type { EntreeRecapitulatif } from "../../../../5e-4h/ui5e/recapitulatif";
import { formatValeurPhaseLatex, labelRecapPhase, phasesDuScenario } from "./formatGeometrieCercle";

/**
 * Construit le récapitulatif des écrans déjà confirmés de l'exercice en cours (5gen12). Icône
 * (✓/✗) pilotée par `etat.revelesPartiels[phase]`, peuplé depuis `etapeCourante.revelee` à la
 * clôture de chaque écran (`sessionGeometrieCercle.ts::soumettreReponse`). La séquence de phases
 * dépend du SCÉNARIO de l'exercice courant
 * (`phasesDuScenario`, 3 séquences structurellement disjointes — jamais un seul ordre générique,
 * voir `moteur5e/typesGeometrieCercle.ts`) ; `formatValeurPhaseLatex`/`labelRecapPhase` sont les
 * primitives déjà prévues côté présentation pour ce récapitulatif (voir le commentaire
 * `ui5e/formatGeometrieCercle.ts`, "Bloc 'état actuel' (écran...) + récapitulatif final").
 *
 * NOTE D'ARCHITECTURE : l'ancien bloc "état actuel" maison (`EtatActuelGeometrieCercle`, local à
 * `components5e/EtapeChampGeometrieCercle.tsx`, affiché SANS CONDITION) a depuis été retiré
 * (fonction + site d'appel) une fois devenu un doublon visuel avec `RecapitulatifPanel`, ajouté
 * juste avant l'écran en cours.
 */
export function calculerRecapitulatifGeometrieCercle(etat: EtatSessionGeometrieCercle): EntreeRecapitulatif[] {
  const exercice = etat.exerciceCourant;
  const phases = phasesDuScenario(exercice.scenario);

  const entrees: EntreeRecapitulatif[] = [];
  for (const phase of phases) {
    const score = etat.scoresPartiels[phase];
    if (score === undefined) continue;
    entrees.push({
      libelle: labelRecapPhase(phase),
      estLatex: true,
      valeur: formatValeurPhaseLatex(exercice, phase),
      revele: etat.revelesPartiels[phase] ?? false,
    });
  }
  return entrees;
}
