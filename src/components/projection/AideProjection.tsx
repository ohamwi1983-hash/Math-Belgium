import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { Pictogramme } from './Pictogrammes'
import type { NomPictogramme } from './Pictogrammes'
import { PictoBlanc } from './PictosEcranBlanc'
import { IconeCoupe } from './Participation'
import './aide-projection.css'

/**
 * Aide de la projection (12/12/2026, maquette 05 du chantier « Guide et aides ») : planche « Raccourcis et outils » (touche
 * « ? », bouton « ? ») et visite guidée de la première projection. Rien de cela n'est diffusé à l'autre fenêtre : l'état vit
 * dans la vue qui l'ouvre (un écran, ou vue du professeur), jamais dans `EtatProjection` ni sur le canal des deux écrans ;
 * l'écran de la classe (`role=diapos`) ne les monte jamais.
 */

/** Clé `localStorage` : la visite de la projection a été faite ou passée (rien d'autre, rien d'envoyé). */
export const CLE_VISITE_PROJECTION = 'projection:visite'

/** Fiches du guide citées par la planche (adresses du contrat des chantiers « Guide et aides »). */
export const FICHE_INSTRUMENTS = '/guide/professeur/instruments'
export const FICHE_PREPARER_PROJETER = '/guide/professeur/preparer-projeter'

export type ModeAide = 'un' | 'prof'

function visiteDejaFaite(): boolean {
  try {
    return window.localStorage.getItem(CLE_VISITE_PROJECTION) === '1'
  } catch {
    return true // sans stockage, elle reviendrait à chaque projection : on ne la propose pas d'office
  }
}

function noterVisiteFaite(): void {
  try {
    window.localStorage.setItem(CLE_VISITE_PROJECTION, '1')
  } catch {
    /* rien à faire */
  }
}

/**
 * État de l'aide d'une vue : planche ouverte / fermée, visite (étape en cours ou rien). Visite lancée d'office à la première
 * projection sur cet appareil (1 s après l'arrivée des diapos), ou par `?visite=projection` ; relançable depuis la planche.
 * `actif` faux (écran de la classe) : rien ne démarre.
 */
export function useAideProjection(actif = true) {
  const [planche, setPlanche] = useState(false)
  const [visite, setVisite] = useState(false)
  const ouvreur = useRef<Element | null>(null)
  useEffect(() => {
    if (!actif) return
    const demandee = new URLSearchParams(window.location.search).get('visite') === 'projection'
    if (!demandee && visiteDejaFaite()) return
    const t = window.setTimeout(() => setVisite(true), 1000)
    return () => window.clearTimeout(t)
  }, [actif])
  const ouvrirPlanche = useCallback(() => {
    ouvreur.current = document.activeElement
    setVisite(false)
    setPlanche(true)
  }, [])
  const fermerPlanche = useCallback(() => {
    setPlanche(false)
    // Focus rendu à ce qui l'avait (bouton « ? »), s'il est encore là.
    const el = ouvreur.current
    ouvreur.current = null
    if (el instanceof HTMLElement && el.isConnected && el !== document.body) el.focus({ preventScroll: true })
  }, [])
  const basculerPlanche = useCallback(() => (planche ? fermerPlanche() : ouvrirPlanche()), [planche, fermerPlanche, ouvrirPlanche])
  const finirVisite = useCallback(() => {
    noterVisiteFaite()
    setVisite(false)
  }, [])
  const revoirVisite = useCallback(() => {
    setPlanche(false)
    setVisite(true)
  }, [])
  /** Échap : referme d'abord la planche, puis la visite ; vrai si elle a servi. */
  const echap = useCallback(() => {
    if (planche) {
      fermerPlanche()
      return true
    }
    if (visite) {
      finirVisite()
      return true
    }
    return false
  }, [planche, visite, fermerPlanche, finirVisite])
  return { planche, visite, basculerPlanche, fermerPlanche, finirVisite, revoirVisite, echap }
}
export type AideProjection = ReturnType<typeof useAideProjection>

// ---------- planche « Raccourcis et outils » ----------

const estMac = () => typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)

function Touches({ t }: { t: string[] }) {
  return (
    <span className="pl-touches">
      {t.map((x) => (
        <kbd key={x} className="pl-k">
          {x}
        </kbd>
      ))}
    </span>
  )
}

function Ligne({ t, children }: { t: string[]; children: ReactNode }) {
  return (
    <li className="pl-ligne">
      <Touches t={t} />
      <span>{children}</span>
    </li>
  )
}

function Groupe({ titre, children }: { titre: string; children: ReactNode }) {
  return (
    <section className="pl-groupe" aria-label={titre}>
      <h3>{titre}</h3>
      <ul>{children}</ul>
    </section>
  )
}

interface Outil {
  nom: string
  touche?: string
  picto: ReactNode
}
const p = (nom: NomPictogramme) => <Pictogramme nom={nom} taille={17} />
const ROND_ROUGE = (
  <svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="12" r="6.5" fill="#d22f2f" />
  </svg>
)
const COPIER: Outil = { nom: 'Copier un morceau', touche: 'X', picto: <PictoBlanc nom="copier" taille={17} /> }
const STYLO: Outil = { nom: 'Stylo', touche: 'S · H', picto: p('crayon') }
const TEXTE: Outil = { nom: 'Texte ou formule', touche: 'T', picto: <PictoBlanc nom="texte" taille={17} /> }
const EQUERRE: Outil = { nom: 'Équerre', touche: 'Q', picto: p('equerre') }
const COMPAS: Outil = { nom: 'Compas', touche: 'C', picto: p('compas') }
const CALC: Outil = { nom: 'Calculatrice', touche: 'K', picto: p('calculatrice') }
const MINUTEUR: Outil = { nom: 'Minuteur', picto: p('minuteur') }
const BLANC: Outil = { nom: 'Écran blanc', touche: 'B', picto: p('ecran-blanc') }
const ENSEMBLE: Outil = { nom: 'Vue d’ensemble', touche: 'G', picto: p('grille') }
const TELECHARGER: Outil = { nom: 'Télécharger', picto: p('telecharger') }
const PLEIN: Outil = { nom: 'Plein écran', touche: 'F', picto: p('plein-ecran') }
const VIDEO: Outil = { nom: 'Enregistrer en vidéo', picto: ROND_ROUGE }
const POINTS: Outil = { nom: 'Points de participation', picto: <IconeCoupe taille={17} /> }
const AIDE: Outil = { nom: 'Cette planche', touche: '?', picto: p('aide') }
const NAVIGUER: Outil = { nom: 'Précédent, suivant', picto: p('suivant') }
const QUITTER: Outil = { nom: 'Quitter', picto: p('fermer') }

/** Outils dans l'ordre RÉEL des boutons (`BarreOutils` pour un écran ; vue du professeur : diapo projetée puis en-tête). */
const OUTILS_UN: Outil[] = [COPIER, STYLO, TEXTE, EQUERRE, COMPAS, CALC, MINUTEUR, BLANC, ENSEMBLE, TELECHARGER, PLEIN, VIDEO, POINTS, AIDE, NAVIGUER, QUITTER]
const OUTILS_PROF_DIAPO: Outil[] = [STYLO, TEXTE, EQUERRE, COMPAS, CALC, COPIER]
const OUTILS_PROF_HAUT: Outil[] = [AIDE, VIDEO, POINTS, BLANC, ENSEMBLE, TELECHARGER, PLEIN, QUITTER]

function ListeOutils({ outils }: { outils: Outil[] }) {
  return (
    <ul className="pl-outils">
      {outils.map((o) => (
        <li key={o.nom} className="pl-outil">
          <span className="pl-pic" aria-hidden="true">
            {o.picto}
          </span>
          <span>
            {o.nom}
            {o.touche && <small> {o.touche}</small>}
          </span>
        </li>
      ))}
    </ul>
  )
}

/**
 * Planche « Raccourcis et outils » (maquette 05) : raccourcis RELEVÉS dans le code (`useClavier` de `ProjectionPage.tsx`,
 * Ctrl+Z / Ctrl+Y de `Tableau.tsx`, flèches et Origine de `CadresDeplacables.tsx`, Suppr et Maj de `Posees.tsx`), outils
 * dans l'ordre des boutons. Non modale (on peut écrire à côté) : elle ne capte que ses propres gestes (jamais un trait, une
 * diapo suivante ou un glisser de la page). Fermée : rien n'est monté.
 */
export function PlancheRaccourcis({ aide, mode }: { aide: AideProjection; mode: ModeAide }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    ref.current?.focus({ preventScroll: true })
  }, [])
  const ctrl = estMac() ? '⌘' : 'Ctrl'
  const arreter = (e: { stopPropagation: () => void }) => e.stopPropagation()
  return (
    <div
      ref={ref}
      className={`pl projection-interactif${mode === 'prof' ? ' pl--prof' : ''}`}
      role="dialog"
      aria-modal="false"
      aria-labelledby="pl-titre"
      tabIndex={-1}
      onClick={arreter}
      onPointerDown={arreter}
      onPointerUp={arreter}
    >
      <div className="pl-tete">
        <h2 id="pl-titre">Raccourcis et outils</h2>
        <span className="pl-fermer">
          <span className="pl-discret">
            <Touches t={['?']} /> ou <Touches t={['Échap']} /> : fermer
          </span>
          <button type="button" className="pl-x" aria-label="Fermer les raccourcis" onClick={aide.fermerPlanche}>
            <Pictogramme nom="fermer" taille={20} />
          </button>
        </span>
      </div>
      <div className="pl-corps">
        <div className="pl-col">
          <Groupe titre="Avancer">
            <Ligne t={['→', 'Espace']}>Suivant</Ligne>
            <Ligne t={['←']}>Précédent</Ligne>
            <Ligne t={['Début', 'Fin']}>Première, dernière diapo</Ligne>
            <Ligne t={['Pg suiv.']}>Page blanche suivante</Ligne>
            <Ligne t={['Pg préc.']}>Page blanche précédente</Ligne>
          </Groupe>
          <Groupe titre="Partout">
            <Ligne t={['Échap']}>Refermer ce qui est ouvert</Ligne>
            <Ligne t={['?']}>
              Cette planche <span className="pl-nouveau">nouveau</span>
            </Ligne>
          </Groupe>
        </div>
        <div className="pl-col">
          <Groupe titre="Écrire">
            <Ligne t={['S']}>Stylo</Ligne>
            <Ligne t={['H']}>Surligneur</Ligne>
            <Ligne t={['T']}>Texte ou formule</Ligne>
            <Ligne t={[ctrl, 'Z']}>Annuler</Ligne>
            <Ligne t={[ctrl, 'Y']}>
              Rétablir <span className="pl-nouveau">nouveau</span>
            </Ligne>
            <Ligne t={['Maj']}>En traçant : carré, cercle, 45°</Ligne>
            <Ligne t={['Suppr']}>Retirer le texte ou la forme choisis</Ligne>
          </Groupe>
          <Groupe titre="Cadres du traceur">
            <Ligne t={['Flèches']}>Déplacer (Maj : 1 px)</Ligne>
            <Ligne t={['Origine']}>Remettre à sa place</Ligne>
          </Groupe>
        </div>
        <div className="pl-col pl-col-court">
          <Groupe titre="Outils">
            <Ligne t={['Q']}>Équerre</Ligne>
            <Ligne t={['C']}>Compas</Ligne>
            <Ligne t={['K']}>Calculatrice</Ligne>
            <Ligne t={['X']}>Copier un morceau</Ligne>
            <Ligne t={['B', '.']}>Écran blanc</Ligne>
            <Ligne t={['G']}>Vue d’ensemble</Ligne>
            <Ligne t={['F', 'F5']}>Plein écran</Ligne>
          </Groupe>
        </div>
        <div className="pl-col pl-col-outils">
          {mode === 'un' ? (
            <>
              <h3>La barre du bas, de gauche à droite</h3>
              <ListeOutils outils={OUTILS_UN} />
            </>
          ) : (
            <>
              <h3>Sur la diapo projetée</h3>
              <ListeOutils outils={OUTILS_PROF_DIAPO} />
              <h3 className="pl-h3-suite">En haut, de gauche à droite</h3>
              <ListeOutils outils={OUTILS_PROF_HAUT} />
            </>
          )}
        </div>
      </div>
      <div className="pl-pied">
        <span className="pl-oeil">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="3" y="4" width="18" height="12" rx="1.5" />
            <path d="M12 16v4M8 20h8" />
          </svg>
          {mode === 'prof' ? 'Deux écrans : seul votre écran montre cette planche, la classe ne la voit pas.' : 'Un seul écran : la classe voit aussi cette planche. En deux écrans, seul votre écran la montre.'}
        </span>
        <span className="pl-liens">
          <button type="button" className="pl-lien" onClick={aide.revoirVisite}>
            Revoir la visite
          </button>
          <a className="pl-lien" href={FICHE_INSTRUMENTS} target="_blank" rel="noopener">
            Fiche « Instruments » ›
          </a>
          <a className="pl-lien" href={FICHE_PREPARER_PROJETER} target="_blank" rel="noopener">
            Fiche « Préparer et projeter » ›
          </a>
        </span>
      </div>
    </div>
  )
}

/** Bouton « ? » de la barre du bas (un écran) : ouvre / referme la planche. */
export function BoutonAideProjection({ aide, compacte = false }: { aide: AideProjection; compacte?: boolean }) {
  return (
    <button
      type="button"
      className={`${compacte ? 'projection-bouton' : 'projection-outil'} pl-bouton${aide.planche ? ' actif' : ''}`}
      aria-label="Raccourcis et outils"
      aria-expanded={aide.planche}
      title="Raccourcis et outils (?)"
      data-aide-projection=""
      onClick={(e) => {
        e.stopPropagation()
        aide.basculerPlanche()
      }}
    >
      <Pictogramme nom="aide" />
    </button>
  )
}

// ---------- visite guidée ----------

interface EtapeVisite {
  /** Sélecteurs essayés dans l'ordre : le premier élément visible sert de cible. */
  cibles: string[]
  titre: string
  texte: string
}

const VISITE_UN: EtapeVisite[] = [
  {
    cibles: ['.projection-barre-defile'],
    titre: 'La barre du bas',
    texte: 'Tous vos outils sont ici. Elle se cache après 3 secondes sans bouger la souris et revient au moindre mouvement. Les flèches → ← du clavier ou de la télécommande avancent.',
  },
  {
    cibles: ['.projection-barre [aria-label^="Écran blanc"]'],
    titre: 'Écran blanc et traceur',
    texte: 'B éteint la diapo : une page blanche pour écrire. En haut à gauche, le menu « fond » propose un quadrillage ou un repère, où s’ouvre le traceur de courbes.',
  },
  {
    cibles: ['.projection-barre [aria-label="Stylo d\'annotation"]'],
    titre: 'Stylo et instruments',
    texte: 'S prend le stylo, H le surligneur. L’équerre, le compas et la calculatrice se posent sur la diapo. Ctrl+Z annule, Ctrl+Y rétablit.',
  },
  {
    cibles: ['.projection-barre [aria-label="Quitter la projection"]'],
    titre: 'Deux écrans',
    texte: 'Avant de lancer, choisissez « Deux écrans » : la classe voit les diapos, vous gardez vos notes, la diapo suivante et le minuteur. Ce que vous écrivez apparaît au tableau.',
  },
  {
    cibles: ['.projection-barre [data-aide-projection]'],
    titre: 'La touche « ? »',
    texte: 'Elle ouvre (et referme) la liste des raccourcis et des outils. Vous pouvez y revoir cette visite.',
  },
]

const VISITE_PROF: EtapeVisite[] = [
  {
    cibles: ['.prof-actions'],
    titre: 'Vos boutons',
    texte: 'Écran blanc, vue d’ensemble, télécharger, plein écran, quitter : tout est en haut. Les flèches → ← ou « Suivant » sous la diapo avancent.',
  },
  {
    cibles: ['.prof-actions [title="Écran blanc (B)"]'],
    titre: 'Écran blanc et traceur',
    texte: 'B éteint la diapo au tableau : une page blanche pour écrire. Le menu « fond » propose un quadrillage ou un repère, où s’ouvre le traceur de courbes.',
  },
  {
    cibles: ['.prof-stylo'],
    titre: 'Stylo et instruments',
    texte: 'Le stylo, l’équerre, le compas et la calculatrice écrivent sur la diapo projetée : la classe le voit au tableau. Ctrl+Z annule, Ctrl+Y rétablit.',
  },
  {
    cibles: ['.prof-surtitre'],
    titre: 'Deux écrans',
    texte: 'Vous êtes sur votre écran : notes, diapo suivante, minuteur. La classe ne voit que les diapos ; cette visite et la planche « ? » restent chez vous.',
  },
  {
    cibles: ['.prof-tete [data-aide-projection]'],
    titre: 'La touche « ? »',
    texte: 'Elle ouvre (et referme) la liste des raccourcis et des outils. Vous pouvez y revoir cette visite.',
  },
]

function cibleVisible(cibles: string[]): HTMLElement | null {
  for (const s of cibles) for (const el of document.querySelectorAll<HTMLElement>(s)) if (el.getClientRects().length > 0) return el
  return null
}

interface Place {
  top: number
  left: number
  largeur: number
  fleche: number
  dessous: boolean
  cadre: { top: number; left: number; width: number; height: number }
}

/**
 * Visite de la projection (5 bulles : barre, écran blanc et traceur, stylo et instruments, deux écrans, touche « ? »). Bulles
 * non modales, sans voile (la diapo reste utilisable), cible entourée ; « Passer » ou Échap à tout moment, mémorisée sur
 * l'appareil. Jamais à l'écran de la classe (la vue qui la monte n'est jamais `role=diapos`).
 */
export function VisiteProjection({ aide, mode }: { aide: AideProjection; mode: ModeAide }) {
  const etapes = mode === 'prof' ? VISITE_PROF : VISITE_UN
  const [etape, setEtape] = useState(0)
  const [place, setPlace] = useState<Place | null>(null)
  const bulle = useRef<HTMLDivElement>(null)
  const { finirVisite } = aide

  useLayoutEffect(() => {
    const cible = cibleVisible(etapes[etape].cibles)
    if (!cible) {
      // Cible absente (bouton masqué par la largeur, vue réduite) : la suivante, ou fin.
      if (etape < etapes.length - 1) setEtape(etape + 1)
      else finirVisite()
      return
    }
    cible.scrollIntoView?.({ block: 'nearest', inline: 'nearest' })
    const placer = () => {
      const r = cible.getBoundingClientRect()
      const largeur = Math.min(340, window.innerWidth - 24)
      const hauteur = bulle.current?.offsetHeight ?? 180
      const placeDessous = window.innerHeight - 8 - (r.bottom + 12)
      const placeDessus = r.top - 12 - 8
      const dessous = placeDessous >= hauteur || placeDessous > placeDessus
      const left = Math.max(12, Math.min(window.innerWidth - largeur - 12, r.left + r.width / 2 - largeur / 2))
      const voulu = dessous ? r.bottom + 12 : r.top - 12 - hauteur
      const top = Math.max(8, Math.min(window.innerHeight - 8 - hauteur, voulu))
      const fleche = top === voulu ? Math.max(18, Math.min(largeur - 18, r.left + r.width / 2 - left)) : -100
      setPlace({ top, left, largeur, fleche, dessous, cadre: { top: r.top - 5, left: r.left - 5, width: r.width + 10, height: r.height + 10 } })
    }
    placer()
    const raf = requestAnimationFrame(placer)
    window.addEventListener('resize', placer)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', placer)
    }
  }, [etape, etapes, finirVisite])

  useEffect(() => {
    bulle.current?.focus({ preventScroll: true })
  }, [etape])

  const e = etapes[etape]
  const derniere = etape === etapes.length - 1
  const arreter = (ev: { stopPropagation: () => void }) => ev.stopPropagation()
  return (
    <>
      {place && <div className="pv-cadre" aria-hidden="true" style={place.cadre} />}
      <div
        ref={bulle}
        className={`pv-bulle projection-interactif${place?.dessous === false ? ' au-dessus' : ''}${place && place.fleche < 0 ? ' sans-fleche' : ''}`}
        role="dialog"
        aria-modal="false"
        aria-labelledby="pv-titre"
        aria-describedby="pv-texte"
        tabIndex={-1}
        onClick={arreter}
        onPointerDown={arreter}
        onPointerUp={arreter}
        style={place ? { top: place.top, left: place.left, width: place.largeur, ['--fleche' as string]: `${place.fleche}px` } : { visibility: 'hidden' }}
      >
        <p className="pv-compte">
          {etape + 1} / {etapes.length}
        </p>
        <p id="pv-titre" className="pv-titre">
          {e.titre}
        </p>
        <p id="pv-texte" className="pv-texte">
          {e.texte}
        </p>
        <div className="pv-actions">
          <button type="button" className="pv-passer" onClick={aide.finirVisite}>
            Passer
          </button>
          <button type="button" className="pv-suivant" onClick={() => (derniere ? aide.finirVisite() : setEtape(etape + 1))}>
            {derniere ? 'C’est parti' : 'Suivant'}
          </button>
        </div>
      </div>
    </>
  )
}
