/**
 * Nom affiché d'une évaluation de l'agenda — sorti d'`evaluationAnnoncee.ts` (qui le réexporte) le 02/12/2026 pour
 * que la logique LÉGÈRE (compteur d'évaluations, `compteurEvaluations.ts`) ne tire pas la table des générateurs.
 * PUR, sans dépendance.
 */

/** Intitulé des anciens bilans (séance `bilan` à intitulé vide, format d'avant 0013). */
export const ANCIEN_BILAN = 'Contrôle-bilan'

/** Nom affiché d'une évaluation d'après l'intitulé de l'événement (vide = « Interro », format d'avant compris). */
export function nomEvaluation(intitule: string | null | undefined, typeSeance?: string | null): string {
  const t = (intitule ?? '').replace(/\s+/g, ' ').trim()
  if (t) return t
  return typeSeance === 'bilan' ? ANCIEN_BILAN : 'Interro'
}
