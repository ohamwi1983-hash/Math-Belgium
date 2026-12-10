import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import type { ChapterContent } from '../../content/types'
import { estGenerateurMigre } from '../../lib/generatorLink'
import { bornerTaille, libelleEcran, lireMessageGenerateur, nouvellePageExercice, TAILLE_DEPART, TAILLES_GENERATEUR, urlGenerateurProjete } from '../../lib/projection/exerciceTableau'
import type { EcranGenerateur, MessageGenerateur, PageExercice } from '../../lib/projection/exerciceTableau'
import type { OutilsLocaux } from './BarreOutils'
import { basculerStylo } from './BarreOutils'
import type { InteractionGenerateur } from './instantanesEcrans'
import { DessinInstantane } from './ObjetsPage'
import { Pictogramme } from './Pictogrammes'
import type { Projection } from './useProjection'
import './exercice-tableau.css'

/**
 * « Projeter un exercice » (décision du professeur du 01/12/2026 ; remplace la version papier P1 du 28/11/2026) : sur la
 * diapo « S'entraîner », le VRAI générateur de ce site s'ouvre PAR-DESSUS la diapo, dans la scène (pas de nouvelle diapo
 * dans la liste) — on fait l'exercice comme dans le générateur (saisie, Aide, Je bloque, Valider, écrans, corrigé), avec
 * en plus la couche d'annotations de la projection par-dessus.
 *
 * - Une `iframe` de même origine vers la route réelle (`/entrainement/<niveau>/<id>?projection=1` : sans « ‹ » ni
 *   « Aa », sans lien hors du générateur — `entrainement/components/projectionGenerateur.ts`). Seulement pour un
 *   générateur de CE site (`estGenerateurMigre`), jamais pour un générateur resté chez plateforme-maths.
 * - Écrire / manipuler : un outil de dessin pris (stylo, surligneur, gomme, formes, texte, copier) = la couche capte le
 *   pointeur et l'iframe ne reçoit plus rien ; sinon (« Manipuler », Échap range le stylo) clics et frappe vont au
 *   générateur. État visible dans la petite barre (deux boutons « Manipuler » / « Écrire » pressés l'un ou l'autre).
 * - Pages d'annotation par écran du générateur (`clePageDe` : « Étape k / n » et « Nouvel exercice » signalés par
 *   l'iframe en `postMessage`).
 * - Deux écrans : le générateur tourne seulement dans la fenêtre PROJETÉE (celle que voit la classe) ; la vue du
 *   professeur montre un cadre « Le générateur est ouvert sur l'écran de la classe » (jamais deux saisies différentes
 *   montrées comme identiques), les annotations restent synchronisées.
 */

// ---------- contexte : bouton de la diapo « S'entraîner » ----------

interface ContexteProjeter {
  peut: (gen: string) => boolean
  projeter: (gen: string) => void
}

export const ContexteExerciceTableau = createContext<ContexteProjeter | null>(null)

/** Bouton « Projeter un exercice », à côté de « Ouvrir le générateur ↗ » (diapo « S'entraîner », mode direct). */
export function BoutonProjeterExercice({ generatorId }: { generatorId: string }) {
  const ctx = useContext(ContexteExerciceTableau)
  if (!ctx || !ctx.peut(generatorId)) return null
  return (
    <button
      type="button"
      className="diapo-entrainement-projeter projection-interactif"
      title="Faire un exercice du générateur au tableau, par-dessus la diapo (Échap pour revenir)"
      onClick={(e) => {
        e.stopPropagation()
        ctx.projeter(generatorId)
      }}
    >
      <IconeExercice /> Projeter un exercice
    </button>
  )
}

function IconeExercice() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="4" width="18" height="12" rx="1.5" />
      <path d="M8 20h8M12 16v4" />
    </svg>
  )
}

// ---------- état et actions ----------

/** Exercices du générateur projetés : exercice affiché, actions (fermer, un autre, taille, écran signalé par l'iframe). */
export function useExercicesProjection(chapter: ChapterContent, projection: Projection) {
  const page = projection.pageExercice()
  const ouverte = projection.pageExerciceOuverte()
  const peut = useCallback((gen: string) => estGenerateurMigre(chapter.levelSlug, gen), [chapter.levelSlug])
  const projeter = useCallback(
    (gen: string) => {
      if (!estGenerateurMigre(chapter.levelSlug, gen)) return
      const liste = projection.pagesExercice()
      // Même taille que l'exercice précédent de cette diapo (réglée pour cette salle).
      projection.ouvrirExercice(nouvellePageExercice(gen, liste.length + 1, liste[liste.length - 1]?.taille ?? TAILLE_DEPART))
    },
    [projection, chapter.levelSlug],
  )
  const actions = {
    fermer: () => projection.afficherExercice(null),
    autre: () => ouverte && projeter(ouverte.gen),
    taille: (delta: number) => projection.majExercice((p) => (bornerTaille(p.taille + delta) === p.taille ? p : { ...p, taille: bornerTaille(p.taille + delta) })),
    ecran: (m: MessageGenerateur) => projection.majExercice((p) => (p.essai === m.essai && p.etape === m.etape && p.total === m.total ? p : { ...p, essai: m.essai, etape: m.etape, total: m.total })),
  }
  return { page, ouverte, actions, peut, projeter, contexte: { peut, projeter } }
}

export type ExercicesProjection = ReturnType<typeof useExercicesProjection>

/** Un outil de dessin est pris : la couche d'annotations capte le pointeur, le générateur ne reçoit rien. */
export const enDessin = (o: OutilsLocaux) => o.stylo || !!o.texte || !!o.copier

/** Outils rangés : clics et frappe vont au générateur. */
export const manipuler = (o: OutilsLocaux): OutilsLocaux => (enDessin(o) || o.palette || o.nuancier ? { ...o, stylo: false, palette: false, nuancier: false, texte: false, copier: false } : o)

// ---------- dans la scène ----------

/** Hauteur de la barre d'outils de la projection (px réels, `.projection-barre`). */
const BARRE_PROJECTION = 56

/**
 * Générateur dans la scène (1 280 × 720 logiques) : l'iframe est rendue sur 1 280 / k × 720 / k px puis agrandie ×k
 * (A− / A+). Monté tant que l'exercice est ouvert (l'écran blanc le cache sans le fermer : la saisie reste).
 */
export function SceneGenerateur({ exo, chapter, dessin, fermer, interaction }: { exo: ExercicesProjection; chapter: ChapterContent; dessin: boolean; fermer: () => void; interaction?: (genre: InteractionGenerateur) => void }) {
  const p = exo.ouverte
  // Clic / Entrée / frappe dans le générateur, signalés AVANT qu'il les traite (écran figé sous les traits, `instantanesEcrans.ts`).
  const interactionRef = useRef(interaction)
  interactionRef.current = interaction
  const iframe = useRef<HTMLIFrameElement>(null)
  const boite = useRef<HTMLDivElement>(null)
  const [charge, setCharge] = useState(false)
  // Bas de la scène sous la barre d'outils de la projection (56 px réels) : laissé libre, pour que la barre fixe du
  // générateur ([Aide][Valider]) ne passe jamais dessous. En px logiques.
  const [reserve, setReserve] = useState(0)
  const fermerRef = useRef(fermer)
  fermerRef.current = fermer
  const ecranRef = useRef(exo.actions.ecran)
  ecranRef.current = exo.actions.ecran
  const id = p?.id

  useEffect(() => setCharge(false), [id])

  useEffect(() => {
    const mesurer = () => {
      const r = boite.current?.getBoundingClientRect()
      if (!r || !r.height) return
      const k = r.height / 720
      setReserve(Math.round(Math.max(0, Math.min(120, (r.bottom - (window.innerHeight - BARRE_PROJECTION)) / k))))
    }
    mesurer()
    window.addEventListener('resize', mesurer)
    document.addEventListener('fullscreenchange', mesurer)
    return () => {
      window.removeEventListener('resize', mesurer)
      document.removeEventListener('fullscreenchange', mesurer)
    }
  }, [id])

  // Écran affiché et nouvel exercice, signalés par le générateur (même origine, cette iframe seulement).
  useEffect(() => {
    const surMessage = (e: MessageEvent) => {
      if (e.origin !== location.origin || e.source !== iframe.current?.contentWindow) return
      const m = lireMessageGenerateur(e.data)
      if (m) ecranRef.current(m)
    }
    window.addEventListener('message', surMessage)
    return () => window.removeEventListener('message', surMessage)
  }, [])

  // Un outil de dessin pris pendant que le générateur a le focus : le focus revient à la projection (raccourcis, Ctrl+Z).
  useEffect(() => {
    if (dessin && document.activeElement === iframe.current) iframe.current?.blur()
  }, [dessin])

  /** Iframe chargée : Échap (hors dialogue du générateur) referme ; la souris près du haut ou du bas du générateur fait
   * revenir les barres de la projection (au milieu, elles restent masquées et laissent voir la barre du générateur). */
  const surChargement = () => {
    setCharge(true)
    const w = iframe.current?.contentWindow
    if (!w) return
    try {
      let dernier = 0
      const reveiller = (e: MouseEvent) => {
        const t = performance.now()
        const h = w.innerHeight
        if (t - dernier < 200 || (e.clientY > h * 0.15 && e.clientY < h * 0.85)) return
        dernier = t
        window.dispatchEvent(new MouseEvent('mousemove'))
      }
      w.addEventListener('mousemove', reveiller, { passive: true })
      w.addEventListener('pointerdown', () => interactionRef.current?.('pointeur'), true)
      w.addEventListener('input', () => interactionRef.current?.('saisie'), true)
      w.addEventListener('keydown', (e: KeyboardEvent) => e.key === 'Enter' && interactionRef.current?.('entree'), true)
      w.addEventListener('keydown', (e: KeyboardEvent) => {
        if (e.key !== 'Escape' || e.defaultPrevented) return
        if (w.document.querySelector('dialog[open], [aria-modal="true"]')) return
        fermerRef.current()
      })
    } catch {
      // Autre origine (ne devrait pas arriver) : la petite barre suffit pour fermer.
    }
  }

  if (!p) return null
  const k = TAILLES_GENERATEUR[p.taille] ?? 1
  const cache = !exo.page
  return (
    <div ref={boite} className={`exo-generateur projection-interactif${dessin ? ' en-dessin' : ''}`} data-exercice={p.id} style={cache ? { visibility: 'hidden' } : undefined} aria-hidden={cache || undefined}>
      <iframe
        key={p.id}
        ref={iframe}
        className="exo-generateur-cadre"
        src={urlGenerateurProjete(chapter.levelSlug, p.gen)}
        title={`Générateur ${p.gen} projeté`}
        tabIndex={dessin || cache ? -1 : 0}
        style={{ width: 1280 / k, height: (720 - reserve) / k, transform: `scale(${k})` }}
        onLoad={surChargement}
      />
      {!charge && (
        <p className="exo-generateur-attente" role="status">
          Chargement du générateur {p.gen}…
        </p>
      )}
    </div>
  )
}

/** Vue du professeur (deux écrans) : le générateur tourne sur l'écran de la classe ; ici, un cadre clair (annotable). « Fermer »
 * est dans la petite barre posée dessus et sous la scène (dans la scène réduite, un bouton n'atteindrait pas 44 px). */
export function CadreGenerateurAilleurs({ exo, titre }: { exo: ExercicesProjection; titre: string }) {
  const p = exo.page
  if (!p) return null
  const ecran = libelleEcran(p.essai, p.etape, p.total)
  return (
    <div className="exo-ailleurs" data-exercice={p.id}>
      <p className="exo-ailleurs-surtitre">Exercice au tableau · {p.gen}</p>
      <p className="exo-ailleurs-titre">Le générateur est ouvert sur l’écran de la classe</p>
      <p className="exo-ailleurs-texte">
        {titre} — exercice n° {p.n}
        {ecran ? ` · ${ecran}` : ''}
      </p>
      <p className="exo-ailleurs-aide">On le manipule sur l’écran projeté. Ce que vous écrivez ici apparaît aussi au tableau.</p>
    </div>
  )
}

/**
 * Page d'un écran du générateur annoté, hors de la séance vivante (« Revoir le cours », PDF publié, export PowerPoint / PDF),
 * les traits par-dessus : l'écran FIGÉ quand le professeur écrivait (10/12/2026, `instantanesEcrans.ts`), posé exactement
 * où l'iframe était dans la scène, à la même échelle ; sans écran figé (séance ou publication d'avant, budget dépassé) :
 * fond blanc et titre, comme avant.
 */
export function ScenePageGenerateur({ titre, p, essai, etape, ecran: fige }: { titre: string; p: PageExercice; essai: number; etape: number; ecran?: EcranGenerateur | null }) {
  const ecran = libelleEcran(essai, etape)
  if (fige) {
    const { cadre, inst } = fige
    return (
      <div
        className="exo-export exo-export--ecran"
        data-page-exercice={p.id}
        data-ecran-fige=""
        style={inst.fond ? { background: inst.fond } : undefined}
        role="img"
        aria-label={`Écran du générateur ${p.gen}, exercice n° ${p.n}${ecran ? ` · ${ecran}` : ''} — ${titre}${inst.texte ? ` : ${inst.texte}` : ''}`}
      >
        <div className="exo-export-ecran" style={{ left: cadre.x, top: cadre.y, width: cadre.w, height: cadre.h }}>
          <DessinInstantane inst={inst} w={cadre.w} h={cadre.h} />
        </div>
      </div>
    )
  }
  return (
    <div className="exo-export" data-page-exercice={p.id}>
      <p className="exo-export-surtitre">
        Exercice du générateur · {p.gen} · exercice n° {p.n}
        {ecran ? ` · ${ecran}` : ''}
      </p>
      <p className="exo-export-titre">Exercice du générateur — {titre}</p>
    </div>
  )
}

/** Titre d'un exercice pour les notes et l'export (« Exercice du générateur — Titre (gen14 n° 1) »). */
export function libelleExercice(p: PageExercice, titre: string): string {
  return `Exercice du générateur — ${titre} (${p.gen} n° ${p.n})`
}

// ---------- petite barre (en haut à gauche) ----------

/**
 * Petite barre du générateur projeté (même place et même style que celle de l'écran blanc ; masquée avec la barre du
 * bas) : Fermer (Échap) · Manipuler | Écrire · A− 130 % A+ · Un autre exercice. Entrées nouvelles : à la fin.
 */
export function OutilsExercice({ exo, visible, outils, setOutils, prof = false }: { exo: ExercicesProjection; visible: boolean; outils: OutilsLocaux; setOutils: (f: (o: OutilsLocaux) => OutilsLocaux) => void; prof?: boolean }) {
  const p = exo.page
  if (!p) return null
  const dessin = enDessin(outils)
  const k = TAILLES_GENERATEUR[p.taille] ?? 1
  return (
    <div className={`projection-blanc-outils exo-outils${visible ? '' : ' masquee'}`} onClick={(e) => e.stopPropagation()}>
      <div className="projection-blanc-barre projection-interactif exo-barre" role="toolbar" aria-label="Générateur au tableau">
        <button type="button" className="projection-outil exo-bouton" aria-label="Fermer le générateur" title="Fermer le générateur et revenir à la diapo (Échap)" onClick={exo.actions.fermer}>
          <Pictogramme nom="fermer" /> <span className="exo-libelle">Fermer</span>
        </button>
        <span className="projection-separateur" aria-hidden="true" />
        <span className="exo-mode" role="group" aria-label="Manipuler le générateur ou écrire dessus">
          <button
            type="button"
            className={`projection-outil exo-bouton${dessin ? '' : ' actif'}`}
            aria-pressed={!dessin}
            title={prof ? 'Ranger le stylo (le générateur se manipule sur l’écran de la classe)' : 'Manipuler le générateur : taper, Aide, Valider… (Échap range le stylo)'}
            onClick={() => setOutils(manipuler)}
          >
            <Pictogramme nom="main" /> <span className="exo-libelle-mode">Manipuler</span>
          </button>
          <button
            type="button"
            className={`projection-outil exo-bouton${dessin ? ' actif' : ''}`}
            aria-pressed={dessin}
            title="Écrire par-dessus le générateur (S) : il ne reçoit plus les clics"
            onClick={() => setOutils((o) => (enDessin(o) ? o : basculerStylo(o)))}
          >
            <Pictogramme nom="crayon" /> <span className="exo-libelle-mode">Écrire</span>
          </button>
        </span>
        <span className="projection-separateur" aria-hidden="true" />
        <button type="button" className="projection-outil exo-bouton" aria-label="Plus petit" title="Générateur plus petit" disabled={p.taille <= 0} onClick={() => exo.actions.taille(-1)}>
          <span className="exo-a" aria-hidden="true">
            A−
          </span>
        </button>
        <span className="exo-taille" aria-live="polite">
          <span className="sr-only">Taille du générateur : </span>
          {Math.round(k * 100)} %
        </span>
        <button type="button" className="projection-outil exo-bouton" aria-label="Plus grand" title="Générateur plus grand (lisible du fond de la classe)" disabled={p.taille >= TAILLES_GENERATEUR.length - 1} onClick={() => exo.actions.taille(1)}>
          <span className="exo-a exo-a--grand" aria-hidden="true">
            A+
          </span>
        </button>
        <span className="projection-separateur" aria-hidden="true" />
        <button type="button" className="projection-outil exo-bouton" aria-label="Un autre exercice" title="Un autre exercice du générateur, sur une page vierge (les traits de celui-ci sont gardés)" onClick={exo.actions.autre}>
          <Pictogramme nom="annuler" /> <span className="exo-libelle">Un autre exercice</span>
        </button>
      </div>
    </div>
  )
}

/** Vue du professeur (deux écrans) : à la place de « Suivante », ce qui se passe au tableau et les deux actions. */
export function PanneauExerciceProf({ exo, titre }: { exo: ExercicesProjection; titre: string }) {
  const p = exo.page
  if (!p) return null
  const ecran = libelleEcran(p.essai, p.etape, p.total)
  return (
    <section className="prof-exo-seul" aria-label="Générateur au tableau">
      <p className="prof-exo-tete">
        <span>Au tableau</span> <span className="prof-exo-badge">générateur {p.gen}</span>
      </p>
      <p className="prof-exo-titre">{titre}</p>
      <p className="prof-exo-ligne">
        Exercice n° {p.n}
        {ecran ? ` · ${ecran}` : ''}
      </p>
      <p className="prof-exo-aide">Le générateur tourne sur l’écran de la classe : on y tape, on y touche Aide et Valider. Vos traits s’y affichent aussi, une page par écran du générateur.</p>
    </section>
  )
}
