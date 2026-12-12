import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import './guideEleve.css'

export interface EtapeVisite {
  /** Valeur de `data-visite="…"` de l'élément montré (le premier VISIBLE ; absent : l'étape est sautée). */
  cible: string
  titre: string
  texte: string
}

/** La visite a été faite ou passée sur cet appareil (sans stockage : comme faite, on ne la remontre pas d'office). */
export function visiteFaite(cle: string): boolean {
  try {
    return window.localStorage.getItem(cle) === '1'
  } catch {
    return true
  }
}

function noterFaite(cle: string): void {
  try {
    window.localStorage.setItem(cle, '1')
  } catch {
    /* rien à faire */
  }
}

/** Élément visible portant `data-visite="…"` (l'accueil garde les quatre années dans le DOM ; le menu du professeur
 * existe en colonne ET en barre du bas). */
function cibleVisible(nom: string): HTMLElement | null {
  for (const el of document.querySelectorAll<HTMLElement>(`[data-visite="${nom}"]`)) if (el.getClientRects().length > 0) return el
  return null
}

/** Barres fixes du bas (élève, professeur) : la bulle reste au-dessus. */
const BARRES_BAS = '.ge-barre, .ep-barre'

interface Place {
  top: number
  left: number
  largeur: number
  fleche: number
  dessous: boolean
  /** Bulle à droite d'une cible haute (menu du professeur sur ordinateur, maquette 06) : flèche à gauche. */
  aDroite: boolean
  cadre: { top: number; left: number; width: number; height: number }
}

/**
 * Visite guidée FACULTATIVE en quelques bulles (accueil de l'élève, 27/11/2026 ; tableau de bord du professeur,
 * 12/12/2026, maquette 06) : bulle fixe sombre SANS voile (la page reste utilisable), cible entourée, placée sous ou
 * au-dessus de la cible et tenue dans l'écran au-dessus des barres du bas. « Passer » à tout moment (Échap aussi),
 * « Suivant », puis `fin` à la dernière bulle ; faite ou passée, elle est mémorisée sur l'appareil (`cle`). Focus sur
 * la bulle à chaque étape, rendu à l'élément qui l'avait avant à la fin. Relancée par l'événement local `evenement`
 * (« Revoir la visite guidée » de la bulle « ? ») ou par `relancer`. Jamais au pré-rendu.
 *
 * `pret` : démarrage d'office (première venue) quand la page est prête ; `delai` avant la première bulle.
 */
export function Visite({
  etapes,
  cle,
  evenement,
  pret,
  relancer = false,
  delai = 700,
  fin = 'C’est parti',
  onFin,
}: {
  etapes: EtapeVisite[]
  cle: string
  evenement: string
  pret: boolean
  relancer?: boolean
  delai?: number
  fin?: string
  onFin?: () => void
}) {
  const [etape, setEtape] = useState<number | null>(null)
  const [place, setPlace] = useState<Place | null>(null)
  const bulle = useRef<HTMLDivElement>(null)
  const avant = useRef<HTMLElement | null>(null)

  const demarrer = useCallback(() => {
    if (!avant.current) avant.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    setEtape(0)
  }, [])

  // `onFin` lu par référence : `finir` reste stable (sinon le placement se recalculerait à chaque rendu du parent).
  const surFin = useRef(onFin)
  surFin.current = onFin
  const finir = useCallback(() => {
    noterFaite(cle)
    setEtape(null)
    const retour = avant.current
    avant.current = null
    // Focus rendu à l'élément d'avant ; s'il a disparu (bouton de la bulle « ? ») ou s'il n'y en avait pas
    // (démarrage d'office), au bouton « ? » visible — la dernière bulle en parle.
    const aide = [...document.querySelectorAll<HTMLElement>('[data-visite="aide"]')].find((el) => el.getClientRects().length > 0)
    const cible = retour && retour.isConnected && retour !== document.body && retour.getClientRects().length > 0 ? retour : aide
    cible?.focus({ preventScroll: true })
    surFin.current?.()
  }, [cle])

  // Relance par l'événement local (bulle « ? »).
  useEffect(() => {
    if ((window as Window & { __prerendu?: boolean }).__prerendu) return
    window.addEventListener(evenement, demarrer)
    return () => window.removeEventListener(evenement, demarrer)
  }, [evenement, demarrer])

  // Démarrage d'office : première venue (ou relance demandée par l'adresse), page prête.
  useEffect(() => {
    if ((window as Window & { __prerendu?: boolean }).__prerendu) return
    if (!pret || (!relancer && visiteFaite(cle))) return
    const minuteur = window.setTimeout(() => {
      if (!avant.current) avant.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
      setEtape((e) => e ?? 0)
    }, delai)
    return () => clearTimeout(minuteur)
  }, [pret, relancer, cle, delai])

  // Placement sous (ou au-dessus de) la cible, recalculé au défilement et au redimensionnement.
  useLayoutEffect(() => {
    if (etape === null) {
      setPlace(null)
      return
    }
    const cible = cibleVisible(etapes[etape].cible)
    if (!cible) {
      // Cible absente (carte masquée, bouton caché) : on passe à la suivante, ou on s'arrête.
      if (etape < etapes.length - 1) setEtape(etape + 1)
      else finir()
      return
    }
    const r0 = cible.getBoundingClientRect()
    const fixe = getComputedStyle(cible).position === 'fixed' || cible.closest(BARRES_BAS) !== null
    // Cible amenée vers le haut de l'écran (sous l'en-tête) pour laisser la place à la bulle dessous.
    if (!fixe && (r0.top < 70 || r0.bottom > window.innerHeight - 200)) window.scrollBy({ top: r0.top - 80, behavior: 'auto' })
    const placer = () => {
      const r = cible.getBoundingClientRect()
      const largeur = Math.min(340, window.innerWidth - 24)
      const hauteur = bulle.current?.offsetHeight ?? 200
      // Bas libre : au-dessus de la barre du bas (téléphone) s'il y en a une — sauf si c'est elle qu'on montre.
      let bas = window.innerHeight - 8
      for (const barre of document.querySelectorAll<HTMLElement>(BARRES_BAS)) {
        if (barre.getClientRects().length && !barre.contains(cible)) bas = Math.min(bas, barre.getBoundingClientRect().top - 8)
      }
      const placeDessous = bas - (r.bottom + 12)
      const placeDessus = r.top - 12 - 8
      const cadre = { top: r.top - 6, left: r.left - 6, width: r.width + 12, height: r.height + 12 }
      // Cible haute (colonne de menu) avec de la place à sa droite : bulle à côté, flèche à gauche.
      if (r.height > 240 && r.right + 14 + largeur <= window.innerWidth - 12) {
        const top = Math.max(8, Math.min(bas - hauteur, r.top))
        const fleche = Math.max(18, Math.min(hauteur - 18, Math.min(r.top + r.height / 2, r.top + 70) - top))
        setPlace({ top, left: r.right + 14, largeur, fleche, dessous: true, aDroite: true, cadre })
        return
      }
      const dessous = placeDessous >= hauteur || placeDessous >= placeDessus
      const left = Math.max(12, Math.min(window.innerWidth - largeur - 12, r.left + r.width / 2 - largeur / 2))
      const voulu = dessous ? r.bottom + 12 : r.top - 12 - hauteur
      // Cible très haute : la bulle chevauche son bas plutôt que de sortir de l'écran.
      const top = Math.max(8, Math.min(bas - hauteur, voulu))
      const fleche = top === voulu ? Math.max(18, Math.min(largeur - 18, r.left + r.width / 2 - left)) : -100
      setPlace({ top, left, largeur, fleche, dessous, aDroite: false, cadre })
    }
    placer()
    const raf = requestAnimationFrame(placer)
    window.addEventListener('resize', placer)
    window.addEventListener('scroll', placer, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', placer)
      window.removeEventListener('scroll', placer)
    }
  }, [etape, etapes, finir])

  // Focus sur la bulle une fois placée (cachée tant qu'elle n'a pas de place : un élément caché ne prend pas le focus).
  const placee = place !== null
  useEffect(() => {
    if (etape !== null && placee) bulle.current?.focus({ preventScroll: true })
  }, [etape, placee])

  useEffect(() => {
    if (etape === null) return
    const touche = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        finir()
      }
    }
    document.addEventListener('keydown', touche)
    return () => document.removeEventListener('keydown', touche)
  }, [etape, finir])

  if (etape === null) return null
  const e = etapes[etape]
  const derniere = etape === etapes.length - 1
  return (
    <>
      {place && <div className="ge-visite-cadre" aria-hidden="true" style={place.cadre} />}
      <div
        ref={bulle}
        className={`ge-visite${place?.aDroite ? ' a-droite' : place?.dessous === false ? ' au-dessus' : ''}${place && place.fleche < 0 ? ' sans-fleche' : ''}`}
        role="dialog"
        aria-modal="false"
        aria-labelledby="ge-visite-titre"
        aria-describedby="ge-visite-texte"
        tabIndex={-1}
        style={place ? { top: place.top, left: place.left, width: place.largeur, ['--fleche' as string]: `${place.fleche}px` } : { visibility: 'hidden' }}
      >
        <p className="ge-visite-compte">
          {etape + 1} / {etapes.length}
        </p>
        <p id="ge-visite-titre" className="ge-visite-titre">
          {e.titre}
        </p>
        <p id="ge-visite-texte" className="ge-visite-texte">
          {e.texte}
        </p>
        <div className="ge-visite-actions">
          <button type="button" className="ge-bouton-discret" onClick={finir}>
            Passer
          </button>
          <button type="button" className="ge-bouton-plein" onClick={() => (derniere ? finir() : setEtape(etape + 1))}>
            {derniere ? fin : 'Suivant'}
          </button>
        </div>
      </div>
    </>
  )
}
