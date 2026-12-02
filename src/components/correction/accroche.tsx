/**
 * Points d'accroche du mode correction dans le gabarit du chapitre (administrateur seul, 0018).
 *
 * SEUL fichier du dossier `components/correction/` importé d'office : il ne contient que des contextes, un petit
 * magasin et des références `lazy()` — l'éditeur, le bandeau, les boîtes et leur CSS sont dans des morceaux
 * chargés À LA DEMANDE, seulement quand le mode correction est ouvert (`useModeCorrection()`). Un visiteur, un
 * élève ou un professeur non administrateur ne télécharge rien de plus.
 *
 * Hors mode correction, `TexteCorrigeable` rend exactement `<RichText text={…} />` : même DOM qu'avant.
 */
import { createContext, lazy, Suspense, useContext, useEffect, useId, useSyncExternalStore } from 'react'
import type { KeyboardEvent, MouseEvent, ReactNode } from 'react'
import { RichText } from '../Math'
import { cibleDuChamp, metaBloc } from '../../lib/correctionsCours'
import type { NatureCorrection } from '../../lib/correctionsCours'
import { definirModeCorrection } from '../../lib/modeCorrection'

/** Chapitre en cours de correction (`null` : mode correction fermé, ou hors page de chapitre). */
export interface ContexteCorrection {
  niveau: string
  slug: string
}

export const CorrectionActive = createContext<ContexteCorrection | null>(null)

export function useCorrectionActive(): ContexteCorrection | null {
  return useContext(CorrectionActive)
}

// ---------------------------------------------------------------------------------------------------------------
// Magasin : texte en cours d'édition, textes déjà corrigés (pastilles)
// ---------------------------------------------------------------------------------------------------------------

export interface EtatEdition {
  /** Cible du texte ouvert dans l'éditeur (un seul à la fois). */
  ouverte: string | null
  /** Exemplaire affiché qui s'ouvre : un même texte peut être rendu deux fois (« L'essentiel » du point ET la fiche
   * du chapitre, dans le DOM même cachée) — seul celui qu'on a touché devient l'éditeur. */
  instance: string | null
  /** Cible → date de la version en vigueur (pastille « corrigé le … »), posé par l'hôte du mode correction. */
  corrigees: ReadonlyMap<string, string>
  /** Texte dont le panneau « Historique » est ouvert. */
  historique: { cible: string; nature: NatureCorrection } | null
}

let etat: EtatEdition = { ouverte: null, instance: null, corrigees: new Map(), historique: null }

/** L'exemplaire VISIBLE d'un texte entouré (celui de `instance` d'abord), pour l'ouvrir ou lui rendre le focus. */
export function elementCible(cible: string, instance?: string | null, dans: ParentNode = document): HTMLElement | null {
  const tous = Array.from(dans.querySelectorAll<HTMLElement>(`[data-mc-cible="${CSS.escape(cible)}"]`))
  return (instance ? tous.find((e) => e.dataset.mcInstance === instance) : undefined) ?? tous.find((e) => e.getClientRects().length > 0) ?? tous[0] ?? null
}

/** Ouvre l'éditeur d'un texte (exemplaire visible, ou le premier trouvé dans `dans`). */
export function ouvrirTexte(cible: string, dans?: ParentNode): void {
  const el = elementCible(cible, null, dans)
  changerEdition({ ouverte: cible, instance: el?.dataset.mcInstance ?? null, historique: null })
}
const abonnes = new Set<() => void>()

export function etatEdition(): EtatEdition {
  return etat
}

export function changerEdition(p: Partial<EtatEdition>): void {
  etat = { ...etat, ...p }
  for (const f of abonnes) f()
}

export function abonnerEdition(f: () => void): () => void {
  abonnes.add(f)
  return () => abonnes.delete(f)
}

export function useEtatEdition(): EtatEdition {
  return useSyncExternalStore(abonnerEdition, etatEdition, etatEdition)
}

// ---------------------------------------------------------------------------------------------------------------
// Morceaux chargés à la demande
// ---------------------------------------------------------------------------------------------------------------

const EditeurEnPlace = lazy(() => import('./EditeurEnPlace'))
export const HoteCorrection = lazy(() => import('./HoteCorrection'))
export const CadreBloc = lazy(() => import('./Blocs').then((m) => ({ default: m.CadreBloc })))
export const AjoutIci = lazy(() => import('./Blocs').then((m) => ({ default: m.AjoutIci })))
export const TroisPhrasesCorrection = lazy(() => import('./Blocs').then((m) => ({ default: m.TroisPhrasesCorrection })))
export const CartesCorrection = lazy(() => import('./Blocs').then((m) => ({ default: m.CartesCorrection })))

/** Cible et nature d'un champ d'un objet affiché (bloc, section du chapitre corrigé en mode correction). */
export function cibleEdition(objet: object, champ: string): { cible: string; nature: NatureCorrection } | null {
  const meta = metaBloc(objet)
  if (meta?.ajout) return champ === 'text' ? { cible: meta.chemin, nature: 'ajout' } : null
  const c = cibleDuChamp(objet, champ)
  return c ? { cible: c, nature: 'texte' } : null
}

function extrait(t: string): string {
  const s = t
    .replace(/\[\[[^\]|]+\|([^\]]+)\]\]/g, '$1')
    .replace(/\[\[[^\]]+\]\]/g, 'lien')
    .replace(/\$[^$]+\$/g, 'formule')
    .replace(/\*\*/g, '')
    .replace(/\s+/g, ' ')
    .trim()
  return s.length > 70 ? `${s.slice(0, 68)}…` : s
}

/**
 * Texte du chapitre, rendu par `RichText` ; en mode correction, entouré et cliquable (crayon), puis remplacé par
 * l'éditeur sur place quand on le corrige. `objet` + `champ` : un champ d'un bloc ou d'une section
 * (`cibleDuChamp`) ; `cible` : une cible écrite en toutes lettres (`lede`, `lexique:<mot>/definition`, `recap/…`).
 */
export function TexteCorrigeable({ text, objet, champ, cible }: { text: string; objet?: object; champ?: string; cible?: string }) {
  const ctx = useContext(CorrectionActive)
  if (!ctx) return <RichText text={text} />
  const c = cible ? { cible, nature: 'texte' as const } : objet && champ ? cibleEdition(objet, champ) : null
  if (!c) return <RichText text={text} />
  return <TexteActif text={text} cible={c.cible} nature={c.nature} ctx={ctx} />
}

function TexteActif({ text, cible, nature, ctx }: { text: string; cible: string; nature: NatureCorrection; ctx: ContexteCorrection }) {
  const { ouverte, instance, corrigees } = useEtatEdition()
  const id = useId()
  if (ouverte === cible && (instance === id || instance === null)) {
    return (
      <Suspense fallback={<RichText text={text} />}>
        <EditeurEnPlace cible={cible} nature={nature} texte={text} niveau={ctx.niveau} slug={ctx.slug} instance={id} />
      </Suspense>
    )
  }
  const ouvrir = (e: MouseEvent | KeyboardEvent) => {
    e.preventDefault()
    e.stopPropagation()
    changerEdition({ ouverte: cible, instance: id })
  }
  const date = corrigees.get(cible)
  return (
    <span
      className="mc-cible"
      data-mc-cible={cible}
      data-mc-instance={id}
      role="button"
      tabIndex={0}
      aria-label={`Corriger ce texte : ${extrait(text)}`}
      // Capture : un lien nommé ou un mot du cours dans le texte n'agit pas, le clic ouvre l'éditeur.
      onClickCapture={ouvrir}
      onKeyDown={(e) => {
        if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) ouvrir(e)
      }}
    >
      {date && <span className="mc-pastille-corrige">corrigé le {date}</span>}
      <RichText text={text} />
      <span className="mc-crayon" aria-hidden="true" />
    </span>
  )
}

// ---------------------------------------------------------------------------------------------------------------
// Entrée : bouton « Corriger ce texte » (tête du point) et raccourci Alt + C
// ---------------------------------------------------------------------------------------------------------------

/** « Corriger ce texte » (administrateur seul) — « Correction en cours » quand le mode est ouvert. */
export function BoutonCorriger() {
  const mc = useContext(CorrectionActive)
  return (
    <button
      type="button"
      className={`btn-parcours mc-entree${mc ? ' est-actif' : ''}`}
      aria-pressed={!!mc}
      aria-keyshortcuts="Alt+C"
      title="Corriger le texte de ce chapitre (Alt + C)"
      // En ligne : la feuille du mode correction n'est chargée qu'une fois le mode ouvert.
      style={mc ? { background: 'var(--sky)', borderColor: 'var(--sky)', color: 'var(--on-sky)', fontWeight: 600 } : { color: 'var(--sky-ink)', borderColor: 'var(--sky)', fontWeight: 600 }}
      onClick={() => definirModeCorrection(true)}
    >
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 20h9" />
        <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
      </svg>
      {mc ? 'Correction en cours' : 'Corriger ce texte'}
    </button>
  )
}

/** Rangée « Écouter le point » + « Corriger ce texte » (administrateur seul ; sinon le gabarit rend « Écouter » seul). */
export function RangeeEntree({ children }: { children: ReactNode }) {
  return (
    <div className="mc-rangee no-export" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', gap: 8 }}>
      {children}
      <BoutonCorriger />
    </div>
  )
}

/** Alt + C ouvre le mode correction (administrateur seul ; jamais pendant une saisie). */
export function useRaccourciCorrection(admin: boolean): void {
  useEffect(() => {
    if (!admin) return
    const touche = (e: globalThis.KeyboardEvent) => {
      if (!e.altKey || e.ctrlKey || e.metaKey || e.code !== 'KeyC') return
      const t = e.target as HTMLElement | null
      if (t && (t.closest('input, textarea, select') || t.isContentEditable)) return
      e.preventDefault()
      definirModeCorrection(true)
    }
    window.addEventListener('keydown', touche)
    return () => window.removeEventListener('keydown', touche)
  }, [admin])
}
