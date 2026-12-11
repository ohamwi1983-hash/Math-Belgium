import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { ReactNode, RefObject } from 'react'
import { MathInline } from '../Math'
import type { OutilsLocaux } from './BarreOutils'
import { useBoutsCaches } from './BarreOutils'
import { Pictogramme } from './Pictogrammes'
import type { Projection } from './useProjection'

/**
 * Traceur « comme une application Windows » (maquette B retenue le 11/12/2026, retours du professeur : le panneau réduit
 * flottait dans un coin du graphique et semblait en faire partie).
 * - `FenetreTraceur` : le panneau du traceur (2D et 3D) dans une FENÊTRE — barre de titre foncée, pastille, titre, « — »
 *   (réduire) et « × » (fermer). Réduit, il reste monté mais caché (`inert`) : même onglet, même saisie, même défilement à la
 *   réouverture. Il rétrécit et glisse vers son bouton de la barre du bas (≈ 200 ms ; rien si `prefers-reduced-motion`).
 * - `BoutonTacheTraceur` : le bouton « f(x) » / « 3D » posé DANS la barre d'outils du bas (vue du professeur en deux écrans :
 *   dans sa barre d'outils « Au tableau »), trait orange dessous = « ouvert mais réduit ». Un clic rouvre la fenêtre.
 * - `BandeTraceur` : la bande des curseurs, collée au-dessus de la barre du bas, sur toute la largeur (descend avec elle quand
 *   elle se masque). Sa hauteur est publiée sur le conteneur (`--bande-traceur`) : pastille du dessin, vues 3D, barre du solide
 *   de révolution passent au-dessus. Son « × » la masque seulement (`OutilsLocaux.bandeMasquee`) : le bouton de la barre du bas
 *   reste et rouvre la fenêtre ; la bande revient à la réduction suivante.
 * Tout reste LOCAL à la fenêtre du navigateur (`OutilsLocaux`), comme avant : l'écran de la classe ne montre jamais les
 * commandes du professeur.
 */

type SetOutils = (f: (o: OutilsLocaux) => OutilsLocaux) => void

// Focus au clavier (comme « Réduire » / « Agrandir » avant) : « — » → bouton de la barre du bas → « — ».
let focusTache = false
let focusReduire = false
/** Rectangle du bouton de la barre du bas au moment du clic (point de départ de l'animation de réouverture). */
let origineTache: DOMRect | null = null

const sansAnimation = () => typeof window === 'undefined' || !window.matchMedia || window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Le traceur est-il réduit dans la barre du bas ? 2D (`repere`), 3D (`espace`), ou non. */
export function traceurReduitDe(projection: Projection, outils: OutilsLocaux): 'repere' | 'espace' | null {
  if (!projection.etat.blanc || !outils.traceur || !outils.traceurReduit) return null
  const fond = projection.pageBlanche()?.fond
  return fond === 'repere' || fond === 'espace' ? fond : null
}

/** Ouvrir (ou rouvrir) la fenêtre du traceur : jamais deux traceurs, les menus de la petite barre se ferment. */
export const ouvrirTraceur = (o: OutilsLocaux): OutilsLocaux => ({ ...o, traceur: true, traceurReduit: false, bandeMasquee: false, menuFond: false, menuGabarit: false, palette: false, nuancier: false })

/** Conteneur positionné de la scène (celui de la petite barre de l'écran blanc), depuis un élément du panneau. */
export function conteneurScene(el: Element | null | undefined): HTMLElement | null {
  const boite = el?.closest<HTMLElement>('.projection-blanc-outils')
  return (boite?.offsetParent as HTMLElement | null) ?? null
}

export function FenetreTraceur({
  id,
  espace = false,
  reduit,
  setOutils,
  children,
}: {
  id?: string
  /** Traceur 3D (pastille « 3D », titre « Traceur 3D »). */
  espace?: boolean
  reduit: boolean
  setOutils: SetOutils
  children: ReactNode
}) {
  const ref = useRef<HTMLDivElement>(null)
  const reduire = useRef<HTMLButtonElement>(null)
  const avant = useRef(reduit)
  // Réduire / rouvrir : la fenêtre glisse vers son bouton de la barre du bas (ou en revient). Web Animations : l'état final
  // (caché ou non) reste celui du CSS, l'animation ne fait que le précéder.
  useLayoutEffect(() => {
    const el = ref.current
    const etait = avant.current
    avant.current = reduit
    if (!el || etait === reduit) return
    if (!reduit && focusReduire) {
      focusReduire = false
      reduire.current?.focus()
    }
    const tache = document.querySelector('.tache-traceur')?.getBoundingClientRect() ?? origineTache
    origineTache = null
    if (sansAnimation() || !tache || typeof el.animate !== 'function') return
    const r = el.getBoundingClientRect()
    if (r.width === 0) return
    const dx = tache.left + tache.width / 2 - (r.left + r.width / 2)
    const dy = tache.top + tache.height / 2 - (r.top + r.height / 2)
    const loin = { transform: `translate(${Math.round(dx)}px, ${Math.round(dy)}px) scale(0.12)`, opacity: 0, visibility: 'visible' }
    const ici = { transform: 'none', opacity: 1, visibility: 'visible' }
    el.animate(reduit ? [ici, loin] : [loin, ici], { duration: 200, easing: reduit ? 'ease-in' : 'ease-out' })
  }, [reduit])
  const nom = espace ? 'Traceur 3D' : 'Traceur de fonctions'
  return (
    <div ref={ref} id={id} className={`fenetre-traceur projection-interactif${reduit ? ' reduite' : ''}${espace ? ' fenetre-traceur--espace' : ''}`} inert={reduit} aria-hidden={reduit || undefined}>
      <div className="fenetre-titre">
        <span className={`fenetre-pastille${espace ? ' fenetre-pastille--3d' : ''}`} aria-hidden="true">
          {espace ? '3D' : <MathInline tex="f(x)" />}
        </span>
        <span className="fenetre-nom">{nom}</span>
        <button
          ref={reduire}
          type="button"
          className="fenetre-bouton fenetre-reduire"
          aria-label={`Réduire le ${espace ? 'traceur 3D' : 'traceur'} dans la barre du bas`}
          title="Réduire : le panneau passe dans la barre du bas, les curseurs restent sous la main"
          onClick={() => {
            // Réduite, la fenêtre sort du flux à sa taille d'avant (`.reduite`) : rien ne bouge dedans (disposition, défilement)
            // et les menus de la petite barre ne la poussent pas.
            const el = ref.current
            if (el) {
              el.style.setProperty('--fenetre-l', `${el.offsetWidth}px`)
              el.style.setProperty('--fenetre-h', `${el.offsetHeight}px`)
              el.style.setProperty('--fenetre-y', `${el.offsetTop}px`)
            }
            focusTache = true
            setOutils((o) => ({ ...o, traceurReduit: true, bandeMasquee: false }))
          }}
        >
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24">
            <path d="M5 17h14" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
          </svg>
        </button>
        <button
          type="button"
          className="fenetre-bouton fenetre-fermer"
          aria-label={`Fermer le ${espace ? 'traceur 3D' : 'traceur'}`}
          title={`Fermer (le bouton ${espace ? '3D' : 'f(x)'} de la petite barre le rouvre)`}
          onClick={() => setOutils((o) => ({ ...o, traceur: false, traceurReduit: false, bandeMasquee: false }))}
        >
          <Pictogramme nom="fermer" taille={20} />
        </button>
      </div>
      {children}
    </div>
  )
}

/** Bouton du traceur réduit dans la barre d'outils du bas (trait orange : ouvert mais réduit). Un clic rouvre la fenêtre. */
export function BoutonTacheTraceur({ espace, setOutils }: { espace: boolean; setOutils: SetOutils }) {
  const ref = useRef<HTMLButtonElement>(null)
  useLayoutEffect(() => {
    const b = ref.current
    if (!b) return
    // Barre qui défile (téléphone) : le bouton est amené dans la partie visible.
    const defile = b.closest<HTMLElement>('.projection-barre-defile')
    if (defile) {
      const [bd, d] = [b.getBoundingClientRect(), defile.getBoundingClientRect()]
      if (bd.right > d.right) defile.scrollLeft += bd.right - d.right + 12
      else if (bd.left < d.left) defile.scrollLeft -= d.left - bd.left + 12
    }
    if (focusTache) {
      focusTache = false
      b.focus({ preventScroll: true })
    }
  }, [])
  const nom = espace ? 'Traceur 3D réduit' : 'Traceur réduit'
  return (
    <button
      ref={ref}
      type="button"
      className={`projection-outil tache-traceur${espace ? ' tache-traceur--3d' : ''}`}
      aria-label={`${nom} : rouvrir`}
      aria-expanded={false}
      title={`${nom} — toucher pour le rouvrir (même onglet, même saisie)`}
      onClick={() => {
        origineTache = ref.current?.getBoundingClientRect() ?? null
        focusReduire = true
        setOutils(ouvrirTraceur)
      }}
    >
      {espace ? '3D' : <MathInline tex="f(x)" />}
    </button>
  )
}

/**
 * Bande des curseurs du traceur réduit : étiquette à gauche, contenu (groupé par courbe), « × » au bout. Rien à montrer : pas de
 * bande (le bouton de la barre du bas suffit).
 */
export function BandeTraceur({ etiquette, label, setOutils, children }: { etiquette: string; label: string; setOutils: SetOutils; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  // Une rangée qui défile à l'horizontale quand les curseurs ne tiennent pas : fondu sur le bord qui cache une suite.
  const contenu = useRef<HTMLDivElement>(null)
  const bouts = useBoutsCaches(contenu)
  // Hauteur publiée sur le conteneur : ce qui est posé en bas à gauche (pastille du dessin…) passe au-dessus de la bande.
  useLayoutEffect(() => {
    const el = ref.current
    const parent = el?.parentElement
    if (!el || !parent) return
    const maj = () => parent.style.setProperty('--bande-traceur', `${Math.ceil(el.offsetHeight)}px`)
    maj()
    const ro = new ResizeObserver(maj)
    ro.observe(el)
    return () => {
      ro.disconnect()
      parent.style.removeProperty('--bande-traceur')
    }
  }, [])
  return (
    <div ref={ref} className="traceur-bande projection-interactif" role="group" aria-label={label} onClick={(e) => e.stopPropagation()}>
      <span className="bande-etiquette">{etiquette}</span>
      <div ref={contenu} className={`bande-contenu${bouts.gauche ? ' cache-gauche' : ''}${bouts.droite ? ' cache-droite' : ''}`}>
        {children}
      </div>
      <button
        type="button"
        className="bande-fermer"
        aria-label="Masquer la bande des curseurs"
        title="Masquer la bande (le bouton de la barre du bas rouvre le traceur)"
        onClick={() => {
          // Le focus ne se perd pas : il passe au bouton du traceur réduit (qui rouvre la fenêtre).
          const tache = ref.current?.ownerDocument.querySelector<HTMLElement>('.tache-traceur')
          setOutils((o) => ({ ...o, bandeMasquee: true }))
          window.requestAnimationFrame(() => tache?.focus({ preventScroll: true }))
        }}
      >
        <Pictogramme nom="fermer" taille={16} />
      </button>
    </div>
  )
}

/**
 * Haut de la bande des curseurs, en px de la diapo (1 280 × 720), barre du bas affichée (la bande garde cette place pour la
 * mise en page même quand elle descend avec la barre) ; `undefined` sans bande. Mesuré toutes les 400 ms (comme la zone du solide
 * de révolution) : les étiquettes du repère passent au-dessus.
 */
export function useHautBande(racine: RefObject<HTMLElement | null>, versDiapo: (x: number, y: number) => [number, number], actif: boolean): number | undefined {
  const [haut, setHaut] = useState<number | undefined>(undefined)
  const vers = useRef(versDiapo)
  vers.current = versDiapo
  useEffect(() => {
    if (!actif) {
      setHaut(undefined)
      return
    }
    const mesurer = () => {
      const zone: ParentNode = racine.current?.closest('.prof-scene-zone') ?? document
      const b = zone.querySelector<HTMLElement>('.traceur-bande')
      const parent = b?.offsetParent as HTMLElement | null | undefined
      const y = b && parent ? vers.current(0, parent.getBoundingClientRect().top + parent.clientTop + b.offsetTop)[1] : undefined
      const v = y !== undefined && y < 720 ? Math.round(y) : undefined
      setHaut((h) => (h === v || (h !== undefined && v !== undefined && Math.abs(h - v) < 3) ? h : v))
    }
    mesurer()
    const t = window.setInterval(mesurer, 400)
    return () => window.clearInterval(t)
  }, [actif, racine])
  return haut
}
