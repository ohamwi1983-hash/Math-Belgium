import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import './retourExercice.css'

/**
 * Retour depuis la page d'un générateur (demande du professeur du 01/12/2026) : d'où vient l'élève ?
 *
 * - `exercices` : onglet « Exercices · corrigés » d'un chapitre (`#entrainer`) ;
 * - `entrainer` : page « M'entraîner » (`/entrainer`) ;
 * - `point` : un point du cours (carte « À toi » de l'étape, fin du point `FinEtape`).
 *
 * L'origine voyage dans l'adresse du générateur (`?depuis=…`, discret, survit à un rechargement). Le « ‹ » de
 * `BarreGenerateur` propose alors deux choix (liste des exercices / point du cours) ; sans origine (lien direct,
 * QR code, plan de révision…), il reste le lien d'avant vers le point du cours.
 *
 * Au retour, l'état de navigation porte `{ exercice: generatorId }` : la page d'arrivée (`ChapterPage`,
 * `EntrainerPage`) ramène à l'écran la carte de ce générateur (`data-exercice="<id>"`, la première VISIBLE : une
 * même carte peut exister deux fois dans le DOM, colonne de droite et corps de l'étape) et l'entoure brièvement.
 */
export type Depuis = 'exercices' | 'entrainer' | 'point'

const ORIGINES: readonly Depuis[] = ['exercices', 'entrainer', 'point']

/** Ajoute `?depuis=` à un lien INTERNE vers un générateur (un lien externe vers plateforme-maths est rendu tel quel). */
export function avecDepuis(href: string, depuis?: Depuis): string {
  if (!depuis || !href.startsWith('/')) return href
  return `${href}${href.includes('?') ? '&' : '?'}depuis=${depuis}`
}

export function lireDepuis(search: string): Depuis | null {
  const v = new URLSearchParams(search).get('depuis')
  return ORIGINES.includes(v as Depuis) ? (v as Depuis) : null
}

/** État de navigation posé par les choix du « ‹ » d'un générateur. */
export interface EtatRetourExercice {
  exercice: string
}

export function exerciceDeLEtat(state: unknown): string | null {
  const v = state && typeof state === 'object' ? (state as Partial<EtatRetourExercice>).exercice : undefined
  return typeof v === 'string' && v ? v : null
}

/** Identifiant stable de la carte d'un générateur dans une liste (première occurrence). */
export const idExercice = (generatorId: string) => `exercice-${generatorId}`

const DUREE_REPERE = 2400

function carteVisible(generatorId: string): HTMLElement | null {
  const cartes = document.querySelectorAll<HTMLElement>(`[data-exercice="${CSS.escape(generatorId)}"]`)
  for (const c of cartes) if (c.getClientRects().length > 0) return c
  return null
}

/** Ramène la carte à l'écran (milieu de l'écran, sans animation), l'entoure brièvement et donne le focus à son lien. */
function ramener(carte: HTMLElement) {
  carte.scrollIntoView({ block: 'center', behavior: 'auto' })
  carte.setAttribute('data-exercice-repere', '')
  window.setTimeout(() => carte.removeAttribute('data-exercice-repere'), DUREE_REPERE)
  const lien = carte.matches('a[href]') ? carte : carte.querySelector<HTMLElement>('a[href]')
  lien?.focus({ preventScroll: true })
}

/**
 * À l'arrivée par un choix du « ‹ » d'un générateur (état `{ exercice }`), ramène la carte de ce générateur à
 * l'écran. `pret` : la liste est rendue (ex. « Voir les n autres » déplié). Une seule fois par entrée d'historique ;
 * une seconde correction 400 ms après si la mise en page a bougé (figures, polices).
 */
export function useRamenerExercice(pret = true) {
  const location = useLocation()
  const id = exerciceDeLEtat(location.state)
  useEffect(() => {
    if (!id || !pret || (typeof window !== 'undefined' && (window as { __prerendu?: boolean }).__prerendu)) return
    let essais = 0
    let minuterie = 0
    let correction = 0
    const essayer = () => {
      const carte = carteVisible(id)
      if (!carte) {
        if (++essais < 20) minuterie = window.setTimeout(essayer, 100)
        return
      }
      ramener(carte)
      correction = window.setTimeout(() => {
        const r = carte.getBoundingClientRect()
        if (r.bottom < 0 || r.top > window.innerHeight) carte.scrollIntoView({ block: 'center', behavior: 'auto' })
      }, 400)
    }
    const image = requestAnimationFrame(essayer)
    return () => {
      cancelAnimationFrame(image)
      window.clearTimeout(minuterie)
      window.clearTimeout(correction)
    }
    // Une fois par entrée d'historique (clé), pas à chaque rendu.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.key, id, pret])
}
