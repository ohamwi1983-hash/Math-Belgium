import { useEffect, useLayoutEffect, useRef } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'
import { exerciceDeLEtat } from '../lib/retourGenerateur'

/** Position de défilement de chaque entrée d'historique (`location.key`), le temps de la visite. */
const positions = new Map<string, number>()
const POSITIONS_MAX = 200

/** Durée pendant laquelle on réessaie de rendre la position (page chargée à la demande, figures, polices). */
const DUREE_RESTAURATION = 1500

/**
 * Défilement au changement d'adresse (audit du parcours élève, défaut 2, 12/12/2026) :
 * - nouvelle page (lien, bouton, barre du bas : changement de `pathname`) → haut de la page ;
 * - retour arrière / avant du navigateur → la position où l'élève avait laissé cette page ;
 * - adresse avec un fragment `#…` → rien ici : la page de chapitre garde sa logique par point (`ChapterPage`), et
 *   `/#chapitres` fait défiler l'accueil jusqu'à la liste (`HomePage`) ;
 * - arrivée par un choix du « ‹ » d'un générateur (état `{ exercice }`) → rien ici : `useRamenerExercice` ramène la
 *   carte de l'exercice.
 * Un changement de la seule recherche (`?chapitre=` d'un onglet, d'une liste) ne fait pas défiler.
 */
export function RetourEnHaut() {
  const location = useLocation()
  const type = useNavigationType()
  const cle = useRef(location.key)
  const chemin = useRef(location.pathname)

  // La position courante est gardée pour l'entrée affichée (lue au retour arrière).
  useEffect(() => {
    const noter = () => {
      positions.set(cle.current, window.scrollY)
      if (positions.size > POSITIONS_MAX) positions.delete(positions.keys().next().value as string)
    }
    window.addEventListener('scroll', noter, { passive: true })
    return () => window.removeEventListener('scroll', noter)
  }, [])

  useLayoutEffect(() => {
    const avant = chemin.current
    cle.current = location.key
    chemin.current = location.pathname
    if (typeof window === 'undefined' || (window as { __prerendu?: boolean }).__prerendu) return
    if (type === 'POP') {
      const y = positions.get(location.key)
      if (location.hash || y === undefined || exerciceDeLEtat(location.state)) return
      // La page peut ne pas être encore assez haute (page chargée à la demande) : on réessaie jusqu'à y arriver, sans
      // jamais lutter contre l'élève qui défile lui-même.
      let image = 0
      let fini = false
      const debut = performance.now()
      const arreter = () => {
        fini = true
        cancelAnimationFrame(image)
      }
      const essayer = () => {
        if (fini) return
        window.scrollTo(0, y)
        if (Math.abs(window.scrollY - y) <= 1 && performance.now() - debut > 250) return arreter()
        if (performance.now() - debut > DUREE_RESTAURATION) return arreter()
        image = requestAnimationFrame(essayer)
      }
      essayer()
      const options = { passive: true, once: true } as const
      window.addEventListener('wheel', arreter, options)
      window.addEventListener('touchstart', arreter, options)
      window.addEventListener('keydown', arreter, options)
      return () => {
        arreter()
        window.removeEventListener('wheel', arreter)
        window.removeEventListener('touchstart', arreter)
        window.removeEventListener('keydown', arreter)
      }
    }
    if (location.pathname === avant || location.hash || exerciceDeLEtat(location.state)) return
    window.scrollTo(0, 0)
  }, [location.key]) // eslint-disable-line react-hooks/exhaustive-deps
  return null
}
