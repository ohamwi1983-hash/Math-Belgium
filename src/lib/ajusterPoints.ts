/**
 * « Ajuster au total » du panneau de conception — total GÉNÉRAL et total PAR COMPÉTENCE (décision du professeur,
 * 09/12/2026 : « ajuster le total par compétence sur 20 ou tout autre chiffre qu'on introduit, comme on peut le faire
 * avec le total »). Module PUR (aucun React), testé seul (`scripts/verif-panneau-eval/purs.test.ts`).
 *
 * Une UNITÉ de points = une variante d'exercice (n exercices au même nombre de points), une ligne de questions
 * (formule, vrai/faux…) ou une question choisie ; le panneau les fournit (série A seulement quand « Différent pour
 * chaque série » est coché : les autres séries reprennent ses points). Règles (celles de `mettreAEchelle` /
 * `mettreAEchelleParGroupes`, `examen.ts`) : unités VERROUILLÉES comptées telles quelles, unités libres mises à
 * l'échelle proportionnellement, demi-points, jamais moins de 0,5 pt par question, somme EXACTE.
 *
 * - Total général : toutes les unités ; il met à l'échelle toutes les compétences du même facteur, donc il GARDE les
 *   proportions entre compétences (à l'arrondi au demi-point près) — un total par compétence réglé avant n'est plus
 *   garanti : le dernier réglage l'emporte.
 * - Total d'une compétence : seules les unités de ce processus ; les autres compétences ne bougent pas, le total
 *   général suit (= ancien total − ancien total de la compétence + nouveau).
 */
import { mettreAEchelleParGroupes } from '../entrainement/export/examen'

export type ProcessusPoints = 1 | 2 | 3

export interface UnitePoints {
  processus: ProcessusPoints
  /** Points par question de l'unité. */
  points: number
  /** Nombre de questions de l'unité (≥ 1). */
  nombre: number
  verrouille: boolean
}

export type ResultatAjustement =
  | {
      ok: true
      /** Nouveaux points par question, une entrée par unité (`null` : unité non touchée — autre compétence ou verrouillée). */
      points: (number | null)[]
      /** Points verrouillés de la portée (comptés tels quels). */
      fixe: number
      /** Total général après l'ajustement. */
      totalGeneral: number
    }
  | { ok: false; raison: 'aucune-question' }
  | { ok: false; raison: 'toutes-verrouillees' }
  | { ok: false; raison: 'trop-petit'; minimum: number; questionsLibres: number; fixe: number }
  | { ok: false; raison: 'inexacte'; cible: number }

const somme = (unites: UnitePoints[]) => unites.reduce((t, u) => t + u.points * u.nombre, 0)

/** Total des points d'une compétence (unités de ce processus). */
export function totalCompetence(unites: UnitePoints[], processus: ProcessusPoints): number {
  return somme(unites.filter((u) => u.processus === processus))
}

/** Ajuste les unités de la portée (toutes, ou celles d'une compétence) pour que leur total vaille `cible`. */
export function ajusterUnites(unites: UnitePoints[], cible: number, processus?: ProcessusPoints): ResultatAjustement {
  const dansPortee = (u: UnitePoints) => processus === undefined || u.processus === processus
  const portee = unites.filter(dansPortee)
  if (portee.length === 0) return { ok: false, raison: 'aucune-question' }
  const libres = portee.filter((u) => !u.verrouille)
  const fixe = somme(portee.filter((u) => u.verrouille))
  if (libres.length === 0) return { ok: false, raison: 'toutes-verrouillees' }
  const questionsLibres = libres.reduce((t, u) => t + u.nombre, 0)
  const reste = cible - fixe
  if (reste < questionsLibres * 0.5 - 1e-9) return { ok: false, raison: 'trop-petit', minimum: fixe + questionsLibres * 0.5, questionsLibres, fixe }
  const res = mettreAEchelleParGroupes(
    libres.map((u) => u.points),
    libres.map((u) => u.nombre),
    reste,
  )
  if (!res) return { ok: false, raison: 'inexacte', cible }
  let k = 0
  const points = unites.map((u) => (dansPortee(u) && !u.verrouille ? res[k++] : null))
  const totalGeneral = unites.reduce((t, u, i) => t + (points[i] ?? u.points) * u.nombre, 0)
  return { ok: true, points, fixe, totalGeneral }
}

const NOMS: Record<ProcessusPoints, string> = { 1: 'Connaître', 2: 'Appliquer', 3: 'Transférer' }

function fr(x: number): string {
  return String(Math.round(x * 100) / 100).replace('.', ',')
}

/** Message (vouvoiement) d'un ajustement, réussi ou non. */
export function messageAjustement(r: ResultatAjustement, cible: number, processus?: ProcessusPoints): string {
  const qui = processus ? `${NOMS[processus]}` : ''
  if (r.ok) {
    if (processus) return `${qui} : ${fr(cible)} pts${r.fixe > 0 ? ` (dont ${fr(r.fixe)} pts verrouillés)` : ''}. Total général : ${fr(r.totalGeneral)} pts ; les autres compétences n’ont pas bougé.`
    return `Points ajustés : total ${fr(cible)} pts${r.fixe > 0 ? ` (dont ${fr(r.fixe)} pts verrouillés, inchangés)` : ''}. Les proportions entre compétences sont gardées.`
  }
  switch (r.raison) {
    case 'aucune-question':
      return processus ? `Aucune question ${qui} dans la sélection : ajoutez-en avant d’ajuster son total.` : 'Choisissez d’abord des questions.'
    case 'toutes-verrouillees':
      return processus
        ? `Toutes les questions ${qui} sont verrouillées : déverrouillez-en (cadenas) pour ajuster son total.`
        : 'Toutes les questions sont verrouillées : déverrouillez-en (cadenas) pour les ajuster.'
    case 'trop-petit':
      return `Total trop petit${processus ? ` pour ${qui}` : ''} : ${fr(r.minimum)} pts au moins (${r.questionsLibres} question${r.questionsLibres > 1 ? 's' : ''} non verrouillée${r.questionsLibres > 1 ? 's' : ''} à 0,5 pt${r.fixe > 0 ? `, plus ${fr(r.fixe)} pts verrouillés` : ''}).`
    case 'inexacte':
      return `Somme exacte impossible avec ces nombres de questions${processus ? ` (${qui})` : ''} — une même variante ou un même vrai/faux vaut le même nombre de points pour chacune de ses questions : essayez ${fr(cible + 0.5)} ou ${fr(cible - 0.5)}.`
  }
}
