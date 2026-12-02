/**
 * Petites écritures de l'habillage de l'espace professeur (02/12/2026, direction A « Même maison » +
 * grands chiffres de la direction B) : heures et dates en toutes lettres, typographie française
 * (espaces insécables). PUR, sans dépendance.
 */

const NBSP = ' '
const JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi']
const JOURS_COURTS = ['dim.', 'lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.']
const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre']
const MOIS_COURTS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.']

function morceaux(iso: string): { a: number; m: number; j: number; js: number } | null {
  const r = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso)
  if (!r) return null
  const a = Number(r[1])
  const m = Number(r[2])
  const j = Number(r[3])
  return { a, m, j, js: new Date(Date.UTC(a, m - 1, j, 12)).getUTCDay() }
}

/** « 8 h 25 », « 10 h 20 », « 14 h » (minutes depuis minuit ; espaces insécables). */
export function heureFr(minutes: number): string {
  const t = ((Math.round(minutes) % 1440) + 1440) % 1440
  const h = Math.floor(t / 60)
  const m = t % 60
  return m === 0 ? `${h}${NBSP}h` : `${h}${NBSP}h${NBSP}${String(m).padStart(2, '0')}`
}

/** « Mardi 1er décembre » (date `AAAA-MM-JJ`). */
export function dateLongue(iso: string): string {
  const d = morceaux(iso)
  if (!d) return iso
  const jour = JOURS[d.js]
  return `${jour.charAt(0).toUpperCase()}${jour.slice(1)} ${d.j === 1 ? '1er' : d.j}${NBSP}${MOIS[d.m - 1]}`
}

/** Tuile de date des listes « À venir » : « mer. » · « 2 » · « déc. ». */
export function tuileDate(iso: string): { jour: string; numero: string; mois: string } {
  const d = morceaux(iso)
  if (!d) return { jour: '', numero: iso, mois: '' }
  return { jour: JOURS_COURTS[d.js], numero: String(d.j), mois: MOIS_COURTS[d.m - 1] }
}

/** « Période 2 · semaine 13 » (`texteReperes`) → « période 2, semaine 13 » (suite d'un surtitre). */
export function reperesEnSuite(reperes: string): string {
  return reperes.replace(/^Période/, 'période').replace(' · ', ', ')
}

/** « aujourd'hui, 10 h 20 » / « jeudi 3/12, 8 h 25 » (prochain cours d'une classe). */
export function quandProchainCours(p: { date: string; debut: number }, aujourdhui: string): string {
  const d = morceaux(p.date)
  if (!d) return heureFr(p.debut)
  const jour = p.date === aujourdhui ? 'aujourd’hui' : `${JOURS[d.js]} ${d.j}/${d.m}`
  return `${jour}, ${heureFr(p.debut)}`
}
