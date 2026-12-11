import { ROUTE_PLAN } from './guideEleve'
import { clesInterro, dateLocale, lienPlanRevision, lireCodeGarde, lirePageGardee, pageAuJour, type InterroPubliee } from './pageClasse'

/**
 * Où mènent la porte « Préparer mon interro » de l'accueil et l'onglet « Mon interro » de la barre du bas (audit du
 * parcours élève, défaut 3, 12/12/2026) : si le professeur a annoncé une interro à venir pour la classe gardée sur
 * l'appareil (même donnée que la carte « Ma classe » : `classe:code` + `classe:derniere`, filtrée à la date du jour),
 * le plan de révision PRÉREMPLI (`pageClasse.ts::lienPlanRevision`, comme « Je prépare mon interro ») ; sinon le plan
 * comme avant (`/suivi/plan`, qui part du chapitre en cours de l'élève). Rien n'est envoyé : lecture du navigateur.
 */

/** Prochaine interro annoncée (date ≥ aujourd'hui) dans la dernière version de la page de classe gardée, sinon `null`. */
export function prochaineInterroGardee(maintenant: Date = new Date()): InterroPubliee | null {
  const code = lireCodeGarde()
  if (!code) return null
  const gardee = lirePageGardee(code)
  if (!gardee) return null
  const aujourdhui = dateLocale(maintenant)
  const interros = (pageAuJour(gardee.page, aujourdhui).interros ?? []).slice().sort((a, b) => a.date.localeCompare(b.date))
  return interros[0] ?? null
}

/** Lien « Préparer mon interro ». `niveau` (porte d'une année de l'accueil) : l'interro n'est prise que si elle porte
 * sur cette année ; absent (barre du bas) : l'interro de la classe, quelle que soit l'année affichée. */
export function lienPreparerInterro(niveau?: string | null, maintenant: Date = new Date()): string {
  const interro = prochaineInterroGardee(maintenant)
  if (interro && (!niveau || clesInterro(interro).niveau === niveau)) return lienPlanRevision(interro) ?? ROUTE_PLAN
  return ROUTE_PLAN
}
