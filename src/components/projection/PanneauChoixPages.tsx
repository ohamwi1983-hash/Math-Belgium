import { useEffect, useId, useMemo, useRef, useState, type RefObject } from 'react'
import { createPortal } from 'react-dom'
import type { ChapterContent } from '../../content/types'
import { texteBrut, type Diapo as DonneesDiapo } from '../../lib/projection/diapos'
import { basculerPages, compterPages, elementsAnnotes, groupesParPoint, retireesSaufAnnotees, textePages, type Element, type GroupePoint } from '../../lib/projection/choixPages'
import type { ElementAnnotation } from '../../lib/projection/annotations'
import { PageLecture } from '../../lib/projection/exportPptx'
import { noterPanneau, type PagesPartagees } from './ChoixPages'

/**
 * Panneau « Choisir les pages à partager » (13/12/2026), chargé à la demande : une VIGNETTE par page (chaque diapo, chaque
 * feuille ajoutée écrite, chaque écran de générateur annoté — même liste et même ordre que l'export), rangées par point du
 * cours, chacune avec sa case ; « Tout le point » ; raccourcis « Tout cocher » / « Seulement ce que j'ai annoté ».
 * Brouillon : « Valider » garde le choix pour la séance, « Annuler » ou Échap le laisse comme il était.
 * Vignettes : `PageLecture` (la lecture seule des élèves, toiles réduites), rendues seulement quand elles approchent de la
 * zone visible. Boîte claire (comme les autres boîtes de la projection), dans `document.body` (au-dessus de tout).
 */
export default function PanneauChoixPages({ partage, chapter, nomClasse }: { partage: PagesPartagees; chapter: ChapterContent; nomClasse: string | null }) {
  const id = useId()
  const [snap] = useState(() => {
    const d = partage.donnees()
    const elements = elementsAnnotes(partage.diapos, d)
    return { elements, pages: new Map(d.pages) }
  })
  const groupes = useMemo(() => groupesParPoint(snap.elements, snap.pages, titrePoint), [snap])
  const [brouillon, setBrouillon] = useState<Set<string>>(() => new Set(partage.retirees))
  const compte = compterPages(snap.elements, brouillon)
  const racine = useRef<HTMLDivElement>(null)
  const liste = useRef<HTMLDivElement>(null)
  const { fermer, changer } = partage
  const valider = () => {
    if (compte.gardees === 0) return
    changer(brouillon)
    fermer()
  }

  // Panneau ouvert : les boîtes de fin et les outils de la projection laissent passer Échap.
  useEffect(() => {
    noterPanneau(true)
    return () => noterPanneau(false)
  }, [])

  // Focus piégé, Échap = Annuler ; aucune touche ne part aux raccourcis de la projection (→, G, B…).
  useEffect(() => {
    const el = racine.current
    if (!el) return
    el.querySelector<HTMLElement>('[data-autofocus]')?.focus({ preventScroll: true })
    const surTouche = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        fermer()
      } else if (e.key === 'Tab') {
        const f = Array.from(el.querySelectorAll<HTMLElement>('button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])')).filter((x) => x.offsetParent !== null)
        if (f.length === 0) return
        const premier = f[0]
        const dernier = f[f.length - 1]
        if (e.shiftKey && document.activeElement === premier) {
          e.preventDefault()
          dernier.focus()
        } else if (!e.shiftKey && document.activeElement === dernier) {
          e.preventDefault()
          premier.focus()
        }
      }
      e.stopPropagation()
    }
    // Focus sorti du panneau (clic sur le voile…) : ramené dedans.
    const surFocus = (e: FocusEvent) => {
      if (!el.contains(e.target as Node)) el.querySelector<HTMLElement>('[data-autofocus]')?.focus({ preventScroll: true })
    }
    el.addEventListener('keydown', surTouche)
    document.addEventListener('focusin', surFocus)
    return () => {
      el.removeEventListener('keydown', surTouche)
      document.removeEventListener('focusin', surFocus)
    }
  }, [fermer])

  // Projection « Sans classe » (`nomClasse` null) : pas de publication possible, le choix ne vaut que pour les téléchargements.
  const pourQui = nomClasse === null ? 'le PowerPoint et le PDF annotés' : `le PowerPoint, le PDF et la publication sur la page de ${nomClasse ? `la ${nomClasse}` : 'la classe'}`
  return createPortal(
    <div className="cp-voile" onClick={(e) => e.stopPropagation()} onPointerDown={(e) => e.stopPropagation()} onPointerUp={(e) => e.stopPropagation()}>
      <div ref={racine} className="cp-panneau theme-clair" role="dialog" aria-modal="true" aria-labelledby={`${id}-t`} aria-describedby={`${id}-d`} data-panneau-choix-pages="">
        <div className="cp-tete">
          <h2 id={`${id}-t`} className="cp-titre">
            Choisir les pages à partager
          </h2>
          <p id={`${id}-d`} className="cp-texte">
            Ce choix vaut pour {pourQui}. Vos annotations ne changent pas : une page décochée reste gardée, elle n’est seulement pas partagée.
          </p>
          <div className="cp-raccourcis">
            <button type="button" className="cp-bouton" data-autofocus onClick={() => setBrouillon(new Set())}>
              Tout cocher
            </button>
            <button type="button" className="cp-bouton" onClick={() => setBrouillon(retireesSaufAnnotees(snap.elements, snap.pages))}>
              Seulement ce que j’ai annoté
            </button>
            <span className="cp-compte" role="status" aria-live="polite">
              {textePages(compte)}
            </span>
          </div>
        </div>
        <div className="cp-liste" ref={liste}>
          {groupes.map((g) => (
            <Point key={g.sectionId} g={g} brouillon={brouillon} setBrouillon={setBrouillon} snap={snap} chapter={chapter} diapos={partage.diapos} racine={liste} />
          ))}
        </div>
        <div className="cp-pied">
          <p className={`cp-message${compte.gardees === 0 ? ' erreur' : ''}`} role={compte.gardees === 0 ? 'alert' : undefined}>
            {compte.gardees === 0 ? 'Choisissez au moins une page.' : compte.gardees < compte.total ? 'Les pages décochées ne seront ni téléchargées ni publiées.' : 'Toutes les pages seront partagées.'}
          </p>
          <button type="button" className="cp-bouton" onClick={fermer}>
            Annuler
          </button>
          <button type="button" className="cp-bouton cp-bouton-plein" disabled={compte.gardees === 0} onClick={valider}>
            Valider · {textePages(compte)}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  )
}

/** « Point 3 · Titre » (numéro du professeur : le chapitre de la projection est déjà dans son ordre). */
function titrePoint(d: DonneesDiapo): string {
  const t = texteBrut(d.section.title)
  return d.section.number > 0 ? `Point ${d.section.number} · ${t}` : t
}

function Point({
  g,
  brouillon,
  setBrouillon,
  snap,
  chapter,
  diapos,
  racine,
}: {
  g: GroupePoint
  brouillon: Set<string>
  setBrouillon: (s: Set<string>) => void
  snap: { elements: Element[]; pages: Map<string, ElementAnnotation[]> }
  chapter: ChapterContent
  diapos: DonneesDiapo[]
  racine: RefObject<HTMLDivElement | null>
}) {
  const id = useId()
  const cles = g.pages.map((p) => p.cle)
  const gardees = cles.filter((c) => !brouillon.has(c)).length
  const tout = useRef<HTMLInputElement>(null)
  useEffect(() => {
    if (tout.current) tout.current.indeterminate = gardees > 0 && gardees < cles.length
  }, [gardees, cles.length])
  return (
    <section className="cp-point" aria-labelledby={`${id}-t`}>
      <div className="cp-point-tete">
        <h3 id={`${id}-t`} className="cp-point-titre">
          {g.titre}
        </h3>
        <label className="cp-tout-point">
          <input ref={tout} type="checkbox" checked={gardees === cles.length} onChange={(e) => setBrouillon(basculerPages(brouillon, cles, e.target.checked))} aria-describedby={`${id}-t`} />
          <span>Tout le point</span>
          <span className="cp-point-compte">
            {gardees} / {cles.length}
          </span>
        </label>
      </div>
      <ul className="cp-grille">
        {g.pages.map((p) => {
          const coche = !brouillon.has(p.cle)
          return (
            <li key={p.cle}>
              <label className={`cp-page${coche ? '' : ' retiree'}`} data-cle={p.cle} data-genre={p.genre}>
                <span className="cp-page-case">
                  <input type="checkbox" checked={coche} onChange={(e) => setBrouillon(basculerPages(brouillon, [p.cle], e.target.checked))} />
                  <span className="cp-page-nom">{p.libelle}</span>
                </span>
                <Vignette e={snap.elements[p.i]} pages={snap.pages} chapter={chapter} diapos={diapos} racine={racine} />
                <span className="cp-page-etat" aria-hidden="true">
                  {!coche ? 'Pas partagée' : p.genre !== 'diapo' ? (p.genre === 'blanche' ? 'Feuille ajoutée' : 'Écran du générateur') : p.annotee ? 'Annotée' : ''}
                </span>
              </label>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

/** Vignette d'une page (annotations comprises), rendue quand elle approche de la zone visible. */
function Vignette({ e, pages, chapter, diapos, racine }: { e: Element; pages: Map<string, ElementAnnotation[]>; chapter: ChapterContent; diapos: DonneesDiapo[]; racine: RefObject<HTMLDivElement | null> }) {
  const ref = useRef<HTMLSpanElement>(null)
  const [vue, setVue] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || vue) return
    if (typeof IntersectionObserver === 'undefined') {
      setVue(true)
      return
    }
    const o = new IntersectionObserver(
      (entrees) => {
        if (entrees.some((x) => x.isIntersecting)) {
          setVue(true)
          o.disconnect()
        }
      },
      { root: racine.current, rootMargin: '300px 0px' },
    )
    o.observe(el)
    return () => o.disconnect()
  }, [vue, racine])
  return (
    <span className="cp-vignette" ref={ref} aria-hidden="true" inert>
      {vue && (
        <span className="cp-vignette-page">
          <PageLecture e={e} pages={pages} chapter={chapter} diapos={diapos} vignette />
        </span>
      )}
    </span>
  )
}
