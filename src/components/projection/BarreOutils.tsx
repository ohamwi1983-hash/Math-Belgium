import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { Pictogramme } from './Pictogrammes'
import type { NomPictogramme } from './Pictogrammes'
import { useInstrument } from './instruments'
import type { MagasinInstruments } from './instruments'
import type { FondBlanc, Projection } from './useProjection'
import { PictoBlanc } from './PictosEcranBlanc'
import type { SorteForme } from '../../lib/projection/posees'
import type { StyleTrait } from '../../lib/projection/stylesTrait'

export const COULEURS_STYLO = [
  { valeur: '#b23a3a', nom: 'Rouge' },
  { valeur: '#1d52a8', nom: 'Bleu' },
  { valeur: '#2f7a4f', nom: 'Vert' },
  { valeur: '#182430', nom: 'Noir' },
  // Jaune des formes (maquette de la planche 5, correctif du 30/11/2026) : jaune foncé / ambre LISIBLE — contraste 3,73
  // sur la diapo (#fbfaf7), 3,89 sur la page blanche (#fff) ; un jaune vif (#e0b000) n'y arrivait pas (< 2).
  { valeur: '#a87900', nom: 'Jaune' },
]

/** Surligneur : couleurs pastel posées en `multiply` (le texte noir reste noir dessous). */
export const COULEURS_FLUO = [
  { valeur: '#ffe14d', nom: 'Jaune' },
  { valeur: '#86e8a0', nom: 'Vert' },
  { valeur: '#ff9ccf', nom: 'Rose' },
  { valeur: '#86ccff', nom: 'Bleu' },
]

/** Épaisseurs du stylo (et des arcs du compas), en px logiques de la diapo. */
export const EPAISSEURS = { fin: 3, moyen: 5, epais: 9 } as const
export type Epaisseur = keyof typeof EPAISSEURS

export const FONDS: { valeur: FondBlanc; nom: string }[] = [
  { valeur: 'uni', nom: 'Uni' },
  { valeur: 'quadrille', nom: 'Quadrillé' },
  { valeur: 'repere', nom: 'Repère (traceur)' },
  // Planche « Nouveaux gabarits » (29/11/2026) : à la fin du menu.
  { valeur: 'pointe', nom: 'Papier pointé' },
  { valeur: 'repereVierge', nom: 'Repère vierge' },
  // Planche 4 de « projection 2 » (30/11/2026) : traceur 3D, à la fin du menu.
  { valeur: 'espace', nom: 'Espace (3D)' },
]


/** `stylo` : outil de dessin actif (palette ouverte) ; `outil` : lequel (le compas dessine aussi). */
export type OutilDessin = 'stylo' | 'fluo' | 'gomme' | 'compas' | SorteForme
/** Formes de la palette du stylo (planche 5 de « projection 2 ») : on les pose au glisser. */
export const estOutilForme = (o: OutilDessin): o is SorteForme => o === 'ligne' || o === 'fleche' || o === 'rectangle' || o === 'ellipse'

export const DUREES_MINUTEUR = [1, 2, 3, 5, 10]

export interface OutilsLocaux {
  stylo: boolean
  outil: OutilDessin
  couleur: string
  fluo: string
  epaisseur: Epaisseur
  ensemble: boolean
  menuMinuteur: boolean
  /** Palette « Télécharger » (PowerPoint / PDF annotés, nouvelle séance). */
  menuExport: boolean
  /** Traceur (page « repère ») déplié sous la barre de l'écran blanc ; replié dès qu'une courbe est tracée ou qu'on écrit. */
  traceur: boolean
  pleinEcran: boolean
  /** Colonne du dessin ouverte (pastille touchée) ; repliée dès qu'on écrit, à Échap ou en re-touchant la pastille. LOCAL. */
  palette: boolean
  /** Nuancier ouvert à côté de la colonne. */
  nuancier: boolean
  /** Menu « fond ▾ » de l'écran blanc ouvert. */
  menuFond: boolean
  /** Menu « Gabarit ▾ » de l'écran blanc ouvert (P2). LOCAL. */
  menuGabarit?: boolean
  /** Traceur RÉDUIT dans la barre du bas (maquette B du 11/12/2026, `FenetreTraceur.tsx`) : la fenêtre du traceur est cachée
   * (gardée telle quelle), un bouton f(x) / 3D à trait orange dans la barre du bas la rouvre, les curseurs restent dans une
   * bande collée au-dessus de la barre. Avec `traceur` : réduit seulement si les deux sont vrais. LOCAL. */
  traceurReduit?: boolean
  /** Bande des curseurs du traceur réduit masquée par son « × » (le bouton de la barre du bas reste). LOCAL. */
  bandeMasquee?: boolean
  /** Onglet du traceur : Courbes, Points, Tangente, Aire (P3). LOCAL. */
  ongletTraceur?: 'courbes' | 'points' | 'tangente' | 'aire' | 'lieu' | 'suite' | 'valeurs' | 'resoudre' | 'stat'
  /** Onglet Courbes (lot 3 du 11/12/2026) : tracer (absent, l'écran d'avant), transformer, réciproque, par morceaux, cercle et
   * sinusoïde. LOCAL. */
  modeCourbes?: 'courbes' | 'transformer' | 'reciproque' | 'morceaux' | 'cercle'
  /** Fonction par morceaux choisie dans son panneau (id ; absente = la dernière). LOCAL. */
  morceauxChoisi?: string
  /** Onglet Stat (lot 2 du 11/12/2026) : nuage de points (absent), loi normale, loi binomiale. LOCAL. */
  modeStat?: 'nuage' | 'normale' | 'binomiale'
  /** Onglet Tangente (lot 1 du 11/12/2026) : tangente (absent), sécante → tangente, courbe de la dérivée. LOCAL. */
  modeTangente?: 'tangente' | 'secante' | 'derivee'
  /** Onglet Aire (03/12/2026) : sous une courbe (absent), entre deux courbes, toucher une zone (le repère pose une zone). LOCAL. */
  modeAire?: 'sous' | 'entre' | 'zone'
  /** « L'axe des x compte comme un bord » pour la prochaine zone touchée (absent = oui). LOCAL. */
  aireAxe?: boolean
  /** Outil « Copier » pris (P4, X) : entourer un morceau de la diapo. LOCAL. */
  copier?: boolean
  /** Éditeur du texte tapé ouvert (planche 5, bouton « Texte » ou T) : nouveau texte, ou texte posé touché deux fois. LOCAL. */
  texte?: boolean
  /** Formes « régulières » (bouton de la palette, comme Maj au clavier) : carré, cercle, trait à 45°. LOCAL. */
  reguliere?: boolean
  /** Style du trait des formes à poser (15/12/2026, `stylesTrait.ts`) : absent = continu. LOCAL. */
  traitForme?: StyleTrait
}

export function formatDuree(s: number): string {
  const t = Math.max(0, Math.ceil(s))
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`
}

/** Secondes restantes du minuteur de la barre (null = arrêté), mises à jour 4 fois par seconde. */
export function useResteMinuteur(fin: number | null): number | null {
  const [maintenant, setMaintenant] = useState(() => Date.now())
  useEffect(() => {
    if (fin === null) return
    const t = window.setInterval(() => setMaintenant(Date.now()), 250)
    return () => window.clearInterval(t)
  }, [fin])
  return fin === null ? null : Math.max(0, (fin - maintenant) / 1000)
}

export function Bouton({ label, picto, actif, onClick, raccourci, pastille }: { label: string; picto: NomPictogramme; actif?: boolean; onClick: () => void; raccourci?: string; pastille?: number }) {
  return (
    <button
      type="button"
      className={`projection-outil${actif ? ' actif' : ''}`}
      aria-label={label}
      title={raccourci ? `${label} (${raccourci})` : label}
      aria-pressed={actif === undefined ? undefined : actif}
      onClick={onClick}
    >
      <Pictogramme nom={picto} />
      {!!pastille && (
        <span className="projection-outil-pastille" aria-hidden="true">
          {pastille}
        </span>
      )}
    </button>
  )
}

/** Outil de dessin rangé : pastille, colonne et nuancier disparaissent. */
const range = (o: OutilsLocaux): OutilsLocaux => ({ ...o, stylo: false, palette: false, nuancier: false })
/** Outil de dessin pris : seule la pastille apparaît (maquette 1 : « toute la diapo est libre ») ; la toucher ouvre la colonne. */
// Le traceur RÉDUIT (bouton de la barre du bas, bande des curseurs) reste : on écrit au-dessus.
const pris = (o: OutilsLocaux, outil: OutilDessin): OutilsLocaux => ({ ...o, stylo: true, outil, menuMinuteur: false, traceur: !!o.traceurReduit && o.traceur, menuFond: false, menuGabarit: false, copier: false, texte: false })
/** Stylo (S) : prend / range le stylo ; depuis le compas, revient au stylo. */
export const basculerStylo = (o: OutilsLocaux): OutilsLocaux =>
  o.stylo && o.outil !== 'compas' ? { ...range(o), menuMinuteur: false } : pris(o, o.outil === 'compas' ? 'stylo' : o.outil)
/** Compas (C). */
export const basculerCompas = (o: OutilsLocaux): OutilsLocaux => (o.stylo && o.outil === 'compas' ? { ...range(o), outil: 'stylo' } : pris(o, 'compas'))
/** Surligneur (H). */
export const basculerFluo = (o: OutilsLocaux): OutilsLocaux => (o.stylo && o.outil === 'fluo' ? { ...o, outil: 'stylo' } : pris(o, 'fluo'))

/** Texte tapé (T, planche 5) : ouvre / ferme l'éditeur ; le stylo est rangé le temps de taper. */
export const basculerTexte = (o: OutilsLocaux): OutilsLocaux =>
  o.texte ? { ...o, texte: false } : { ...range(o), texte: true, menuMinuteur: false, menuExport: false, traceur: !!o.traceurReduit && o.traceur, menuFond: false, menuGabarit: false, copier: false }

/** Bouton « Texte » (planche 5) : juste après le stylo, dans la barre du bas et dans la petite barre du professeur. */
export function BoutonTexte({ outils, setOutils }: { outils: OutilsLocaux; setOutils: (f: (o: OutilsLocaux) => OutilsLocaux) => void }) {
  return (
    <button
      type="button"
      className={`projection-outil${outils.texte ? ' actif' : ''}`}
      aria-pressed={!!outils.texte}
      aria-label="Texte ou formule"
      title="Texte ou formule à poser sur la diapo (T)"
      onClick={() => setOutils(basculerTexte)}
    >
      <PictoBlanc nom="texte" />
    </button>
  )
}

/** Équerre (Q), compas (C), calculatrice (K) : équerre et calculatrice sont partagées avec l'autre écran. */
export function BoutonsInstruments({ outils, setOutils, magasin }: { outils: OutilsLocaux; setOutils: (f: (o: OutilsLocaux) => OutilsLocaux) => void; magasin: MagasinInstruments }) {
  const equerre = useInstrument(magasin, (e) => e.equerre.visible)
  const calc = useInstrument(magasin, (e) => e.calc.visible)
  return (
    <>
      <Bouton label="Équerre" picto="equerre" actif={equerre} onClick={() => magasin.equerre({ visible: !equerre })} raccourci="Q" />
      <Bouton label="Compas" picto="compas" actif={outils.stylo && outils.outil === 'compas'} onClick={() => setOutils(basculerCompas)} raccourci="C" />
      <Bouton label="Calculatrice" picto="calculatrice" actif={calc} onClick={() => magasin.calc({ visible: !calc })} raccourci="K" />
    </>
  )
}

/** Des boutons sont-ils cachés à gauche / à droite du cadre qui défile ? (fondu sur le bord : on devine qu'il y a une suite). */
export function useBoutsCaches(ref: { current: HTMLDivElement | null }) {
  const [bouts, setBouts] = useState({ gauche: false, droite: false })
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const mesurer = () => {
      const gauche = el.scrollLeft > 2
      const droite = el.scrollLeft + el.clientWidth < el.scrollWidth - 2
      setBouts((b) => (b.gauche === gauche && b.droite === droite ? b : { gauche, droite }))
    }
    mesurer()
    el.addEventListener('scroll', mesurer, { passive: true })
    const ro = new ResizeObserver(mesurer)
    ro.observe(el)
    return () => {
      el.removeEventListener('scroll', mesurer)
      ro.disconnect()
    }
  }, [ref])
  return bouts
}

/**
 * Barre d'outils du bas (maquettes Titre / Essentiel / Exemple / Teste, outils D1–D3) : fil « chapitre · point n ·
 * titre », stylo / surligneur (palette), équerre, compas, calculatrice, minuteur, écran blanc (fond
 * uni / quadrillé / repère), vue d'ensemble, plein écran, ‹ n / N ›, quitter. Masquée après 3 s
 * sans mouvement (`visible`), revient au moindre mouvement de la souris ou toucher.
 */
export function BarreOutils({
  projection,
  total,
  fil,
  outils,
  setOutils,
  visible,
  basculerPleinEcran,
  quitter,
  magasin,
  paletteExport,
  outilsO,
  boutonCopier,
  pagesEcrites,
  tache,
  boutonAide,
}: {
  /** Bouton « ? » (planche « Raccourcis et outils », 12/12/2026) : absent sur l'écran de la classe en deux écrans. */
  boutonAide?: ReactNode
  /** Traceur réduit (maquette B du 11/12/2026) : son bouton, comme une application réduite dans la barre des tâches. */
  tache?: ReactNode
  /** Outil « Copier » (P4), à gauche du stylo. */
  boutonCopier?: ReactNode
  /** Pages blanches écrites de la diapo affichée : pastille « n » sur le bouton Écran blanc (P4). */
  pagesEcrites?: number
  magasin: MagasinInstruments
  /** Outils du chantier O (enregistrer en vidéo, points de participation), juste après « Plein écran ». */
  outilsO?: ReactNode
  /** Palette « Télécharger » (absente sur l'écran de la classe en deux écrans). */
  paletteExport?: ReactNode
  projection: Projection
  total: number
  fil: string
  outils: OutilsLocaux
  setOutils: (f: (o: OutilsLocaux) => OutilsLocaux) => void
  visible: boolean
  basculerPleinEcran: () => void
  quitter: () => void
}) {
  const { etat, suivant, precedent, basculerBlanc, lancerMinuteur, arreterMinuteur } = projection
  const reste = useResteMinuteur(etat.minuteur.fin)
  const defile = useRef<HTMLDivElement>(null)
  const bouts = useBoutsCaches(defile)
  return (
    <div className={`projection-barre${visible ? '' : ' masquee'}`} role="toolbar" aria-label="Outils de projection" onClick={(e) => e.stopPropagation()}>
      <span className="projection-fil">{fil}</span>
      <div className="projection-palettes">
      {outils.menuExport && paletteExport}
      {outils.menuMinuteur && (
        <div className="projection-palette" role="group" aria-label="Minuteur">
          {DUREES_MINUTEUR.map((m) => (
            <button
              key={m}
              type="button"
              className="projection-duree"
              onClick={() => {
                lancerMinuteur(m * 60)
                setOutils((o) => ({ ...o, menuMinuteur: false }))
              }}
            >
              {m} min
            </button>
          ))}
          {etat.minuteur.fin !== null && (
            <button
              type="button"
              className="projection-duree projection-duree--stop"
              onClick={() => {
                arreterMinuteur()
                setOutils((o) => ({ ...o, menuMinuteur: false }))
              }}
            >
              Arrêter
            </button>
          )}
        </div>
      )}
      </div>
      {/* Boutons dans un cadre qui défile à l'horizontale : sur un téléphone, la barre dépassait l'écran et la fin (points,
          ‹ n / N ›, quitter) était inaccessible (signalé par le professeur le 07/12/2026). Les palettes restent dehors. */}
      <div ref={defile} className={`projection-barre-defile${bouts.gauche ? ' cache-gauche' : ''}${bouts.droite ? ' cache-droite' : ''}`}>
      {boutonCopier}
      <Bouton label="Stylo d'annotation" picto="crayon" actif={outils.stylo && outils.outil !== 'compas'} onClick={() => setOutils(basculerStylo)} raccourci="S ; surligneur : H" />
      <BoutonTexte outils={outils} setOutils={setOutils} />
      <BoutonsInstruments outils={outils} setOutils={setOutils} magasin={magasin} />
      <span className="projection-separateur" aria-hidden="true" />
      <button
        type="button"
        className={`projection-outil${outils.menuMinuteur ? ' actif' : ''}${reste !== null ? ' avec-temps' : ''}`}
        aria-label={reste !== null ? `Minuteur : ${formatDuree(reste)} restantes` : 'Minuteur'}
        title="Minuteur"
        aria-expanded={outils.menuMinuteur}
        onClick={() => setOutils((o) => ({ ...o, menuMinuteur: !o.menuMinuteur, menuExport: false, palette: false, nuancier: false }))}
      >
        <Pictogramme nom="minuteur" />
        {reste !== null && <span className="projection-temps">{formatDuree(reste)}</span>}
      </button>
      <Bouton label={pagesEcrites ? `Écran blanc (${pagesEcrites} page${pagesEcrites > 1 ? 's' : ''} blanche${pagesEcrites > 1 ? 's' : ''} pour cette diapo)` : 'Écran blanc'} picto="ecran-blanc" actif={etat.blanc} onClick={basculerBlanc} raccourci="B" pastille={pagesEcrites} />
      <Bouton label="Vue d'ensemble" picto="grille" actif={outils.ensemble} onClick={() => setOutils((o) => ({ ...o, ensemble: !o.ensemble }))} raccourci="G" />
      {paletteExport && (
        <button
          type="button"
          className={`projection-outil${outils.menuExport ? ' actif' : ''}`}
          aria-label="Télécharger le PowerPoint ou le PDF annoté"
          title="Télécharger le PowerPoint ou le PDF annoté · Nouvelle séance"
          aria-expanded={outils.menuExport}
          onClick={() => setOutils((o) => ({ ...o, menuExport: !o.menuExport, menuMinuteur: false, palette: false, nuancier: false }))}
        >
          <Pictogramme nom="telecharger" />
        </button>
      )}
      <Bouton label={outils.pleinEcran ? 'Quitter le plein écran' : 'Plein écran'} picto={outils.pleinEcran ? 'quitter-plein-ecran' : 'plein-ecran'} onClick={basculerPleinEcran} raccourci="F" />
      {outilsO}
      {tache}
      {boutonAide}
      <span className="projection-separateur" aria-hidden="true" />
      <Bouton label="Précédent" picto="precedent" onClick={precedent} raccourci="←" />
      <span className="projection-compteur" aria-live="polite">
        {etat.index + 1} / {total}
      </span>
      <Bouton label="Suivant" picto="suivant" onClick={suivant} raccourci="→" />
      <span className="projection-separateur" aria-hidden="true" />
      <Bouton label="Quitter la projection" picto="fermer" onClick={quitter} />
      </div>
    </div>
  )
}
