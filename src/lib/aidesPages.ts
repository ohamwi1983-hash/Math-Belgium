import { aideDePage, type AidePage } from './guideEleve'
import { aideProfesseur } from './aidesProfesseur'

export type { AidePage }

/**
 * Aide « ? » de la page affichée (12/12/2026) : celle du professeur (`aidesProfesseur.ts`, vouvoiement) si la page
 * est une page du professeur — ou une page commune et qu'un professeur est connecté —, sinon celle de l'élève
 * (`guideEleve.ts`, tutoiement). `null` : administration, projection (planche « ? » propre). PURE.
 */
export function aideDeLaPage(chemin: string, fragment: string, options: { professeur?: boolean; jeBloque?: boolean } = {}): AidePage | null {
  return aideProfesseur(chemin, fragment, options.professeur === true) ?? aideDePage(chemin, fragment, { jeBloque: options.jeBloque })
}
