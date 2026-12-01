import type { RefObject } from 'react'
import { estClos, type StoreCadre } from './cadreGenerateur'
import { NOUVEL_EXERCICE } from './FinExercice'
import { appliquerReglages, DEFAUT, reglagesCourants } from '../../lib/reglagesLecture'
import { SOURCE_MESSAGE_GENERATEUR, type MessageGenerateur } from '../../lib/projection/exerciceTableau'

/**
 * Générateur projeté en classe (`/entrainement/<niveau>/<id>?projection=1`, ouvert par « Projeter un exercice » dans
 * une `iframe` de même origine de la projection — voir `.claude/rules/chapter-components.md`, « Projeter un exercice »).
 * Chargé à la demande par `EntrainementPage` (rien de plus dans le paquet principal pour un élève). Aucun `App*.tsx`
 * touché, `SelecteurVarianteDev` intact.
 *
 * - `<html data-projection-generateur>` (repère pour les aides de lecture, qui se taisent) ; barre du haut sans « ‹ » ni « Aa »
 *   (retirés par `BarreGenerateur`) ; « Revoir le cours » / « Voir ma progression » sont retirés par `FinExercice`.
 * - Couleurs : thème CLAIR imposé et réglages de lecture du site, comme les diapos (fond clair dans les deux thèmes) —
 *   seulement les attributs de cette page, jamais les réglages gardés du professeur ; remis en partant.
 * - Écran affiché (« Étape k / n », même calcul que `BarreGenerateur`) et exercice en cours (« Nouvel exercice » touché,
 *   puces remises à zéro, appli remontée) envoyés à la projection par `postMessage` (même origine seulement) : une page
 *   d'annotation par écran.
 */
export function brancherProjection(store: StoreCadre, racineRef: RefObject<HTMLDivElement | null>, tour: () => number): () => void {
  const html = document.documentElement
  html.setAttribute('data-projection-generateur', '')
  appliquerReglages({ ...DEFAUT, theme: 'clair' })

  let essai = 0
  let dernierNouveau = 0
  let tourVu = tour()
  let avant = store.lire().segments
  let envoye = ''
  const nouveau = () => {
    const t = Date.now()
    // Un même geste se voit souvent deux fois (clic sur « Nouvel exercice » puis puces remises à zéro) : compté une fois.
    if (t - dernierNouveau > 1500) essai++
    dernierNouveau = t
  }
  const envoyer = () => {
    if (window.parent === window) return
    const segments = store.lire().segments
    const total = segments?.length ?? 0
    const i = segments ? segments.findIndex((s) => s === 'courante') : -1
    const etape = total === 0 ? 0 : i >= 0 ? i + 1 : Math.min(total, segments!.filter(estClos).length + 1)
    const cle = `${essai}|${etape}|${total}`
    if (cle === envoye) return
    envoye = cle
    const m: MessageGenerateur = { source: SOURCE_MESSAGE_GENERATEUR, type: 'ecran', essai, etape, total }
    try {
      window.parent.postMessage(m, location.origin)
    } catch {
      // Projection fermée ou d'une autre origine : rien à faire.
    }
  }
  const desabonner = store.abonner(() => {
    const s = store.lire().segments
    if (s && s !== avant && s.length > 0 && !s.some(estClos) && avant?.some(estClos)) nouveau()
    avant = s
    envoyer()
  })
  const surClic = (e: MouseEvent) => {
    const b = e.target instanceof Element ? e.target.closest('button') : null
    if (b && !b.closest('.ge-fin-ex') && NOUVEL_EXERCICE.test(b.textContent ?? '')) {
      nouveau()
      window.setTimeout(envoyer, 0)
    }
  }
  const racine = racineRef.current
  racine?.addEventListener('click', surClic, true)
  // Appli remontée (« Un autre exercice » de la fin d'exercice, sans bouton du générateur) : vue au passage suivant.
  const minuterie = window.setInterval(() => {
    const t = tour()
    if (t !== tourVu) {
      tourVu = t
      nouveau()
    }
    envoyer()
  }, 600)
  envoyer()
  return () => {
    desabonner()
    racine?.removeEventListener('click', surClic, true)
    window.clearInterval(minuterie)
    html.removeAttribute('data-projection-generateur')
    appliquerReglages(reglagesCourants())
  }
}
