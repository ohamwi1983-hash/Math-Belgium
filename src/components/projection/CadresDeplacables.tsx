import { createContext, useContext, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { avecPosition, bornerCadre, cadresDe, cleCadre, DOUBLE_TOUCHER, nomCadre, PAS_CLAVIER, SEUIL_GLISSER } from '../../lib/projection/cadres'
import type { CadresPage, CalqueCadres } from '../../lib/projection/cadres'
import type { ElementAnnotation } from '../../lib/projection/annotations'
import type { MagasinAnnotations } from './magasinAnnotations'
import { suivrePointeur } from './ObjetsPage'

type P = [number, number]

/**
 * Ce qu'il faut pour DÉPLACER les boîtes d'informations calculées du traceur 2D (11/12/2026, `lib/projection/cadres.ts`) : fourni
 * par le tableau (écran du professeur et écran de la classe) autour des calques d'étiquettes. Absent (export PDF / PowerPoint,
 * « Revoir le cours ») : les boîtes sont dessinées à leur place — choisie à la main ou automatique — sans rien d'interactif.
 */
export interface ContexteCadresValeur {
  annotations: MagasinAnnotations
  /** Clé de la page dans le magasin (`b:<id>`). */
  page: string
  versDiapo: (cx: number, cy: number) => P
  /** Boîtes saisissables : stylo (et ses outils) posé, comme les gabarits et les textes posés. Stylo pris : on écrit par-dessus. */
  actif: boolean
}

export const ContexteCadres = createContext<ContexteCadresValeur | null>(null)

/** Le calque est-il interactif (tableau) ? Sinon (export), il reste `aria-hidden` comme avant. */
export const useCadresInteractifs = () => useContext(ContexteCadres) !== null

const nouvelId = () => `k${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
const TITRE = 'Glisser pour déplacer · double-clic : place d’origine'
const FLECHES: Record<string, P> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }

/** Dernier toucher sans glisser (double toucher / double-clic : place automatique). */
let dernierToucher: { k: string; t: number; x: number; y: number } | null = null

/** Clés des boîtes montrées sur la page (au-delà de `SEUIL_NETTOYAGE` positions, celles des absentes sont oubliées). */
function boitesPresentes(el: HTMLElement | null, k: string): Set<string> {
  const s = new Set<string>([k])
  const racine = el?.closest('.projection-tableau') ?? el?.parentElement?.parentElement
  racine?.querySelectorAll<HTMLElement>('[data-cadre]').forEach((b) => b.dataset.cadre && s.add(b.dataset.cadre))
  return s
}

/**
 * Boîte encadrée d'une information calculée, posée par `boite(...)` des calques d'étiquettes. `left` / `top` : sa place (choisie à
 * la main ou automatique, déjà bornée), `l` / `h` : sa taille estimée (bornage pendant le glissement, le même qu'au rendu).
 */
export function CadreTraceur({
  calque,
  cle,
  left,
  top,
  l,
  h,
  tex,
  couleur,
  taille,
  classe = '',
  deplacee,
  forme,
  children,
}: {
  calque: CalqueCadres
  cle: string
  left: number
  top: number
  l: number
  h: number
  tex: string
  couleur: string
  taille: number
  classe?: string
  deplacee: boolean
  forme?: string
  children: ReactNode
}) {
  const ctx = useContext(ContexteCadres)
  const [glisse, setGlisse] = useState(false)
  const ref = useRef<HTMLSpanElement>(null)
  /** Rafale de flèches en cours : une seule étape d'« Annuler » pour une touche tenue. */
  const rafale = useRef(false)
  const k = cleCadre(calque, cle)
  const style = { left, top, borderColor: couleur, fontSize: taille }
  const base = `traceur-boite${classe ? ` ${classe}` : ''}`
  if (!ctx?.actif)
    return (
      <span className={base} style={style} data-tex={tex} data-forme={forme} data-cadre={k} data-deplacee={deplacee ? '' : undefined} aria-hidden={ctx ? 'true' : undefined}>
        {children}
      </span>
    )
  const { annotations, page, versDiapo } = ctx
  const liste = (): ElementAnnotation[] => annotations.pages.get(page) ?? []
  /** Écrit la position (ou la retire : `coin` = null) ; `id` : celui du nouvel élément s'il faut le créer. */
  const ecrire = (coin: P | null, id: string, presentes: Set<string>): CadresPage => {
    const existant = cadresDe(liste())
    const el = avecPosition(existant, id, k, coin, presentes)
    if (existant) annotations.remplacer(page, el as unknown as ElementAnnotation)
    else annotations.ajouter(page, el as unknown as ElementAnnotation)
    return el
  }
  const remettre = () => {
    const avant = cadresDe(liste())
    if (!avant || !(k in avant.positions)) return
    annotations.noterModif(page, avant as unknown as ElementAnnotation)
    annotations.remplacer(page, avecPosition(avant, avant.id, k, null, boitesPresentes(ref.current, k)) as unknown as ElementAnnotation)
  }

  const surPointerDown = (e: React.PointerEvent<HTMLSpanElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    e.stopPropagation()
    e.preventDefault()
    const maintenant = performance.now()
    const d = dernierToucher
    if (d && d.k === k && maintenant - d.t < DOUBLE_TOUCHER.ms && Math.hypot(e.clientX - d.x, e.clientY - d.y) < DOUBLE_TOUCHER.px) {
      // Double-clic / double toucher : place automatique (une étape d'« Annuler »). Rien à faire pour une boîte jamais déplacée.
      dernierToucher = null
      remettre()
      suivrePointeur(e, () => {}, () => {})
      return
    }
    const [cx0, cy0] = [e.clientX, e.clientY]
    const depart = versDiapo(cx0, cy0)
    const coin0: P = [left, top]
    const avant = cadresDe(liste())
    const id = nouvelId()
    const presentes = boitesPresentes(ref.current, k)
    let bouge = false
    let annule = false
    const fin = () => {
      window.removeEventListener('keydown', surEchap, true)
      setGlisse(false)
    }
    const surEchap = (ev: KeyboardEvent) => {
      if (ev.key !== 'Escape' || !bouge || annule) return
      // Échap pendant le glissement : la boîte revient où elle était, sans étape d'« Annuler ».
      ev.preventDefault()
      ev.stopPropagation()
      annule = true
      if (avant) annotations.remplacer(page, avant as unknown as ElementAnnotation)
      else if (cadresDe(liste())?.id === id) annotations.retirer(page, id)
      fin()
    }
    window.addEventListener('keydown', surEchap, true)
    suivrePointeur(
      e,
      (ev) => {
        if (annule) return
        if (!bouge && Math.hypot(ev.clientX - cx0, ev.clientY - cy0) < SEUIL_GLISSER) return
        if (!bouge) {
          bouge = true
          setGlisse(true)
        }
        const p = versDiapo(ev.clientX, ev.clientY)
        ecrire(bornerCadre([coin0[0] + p[0] - depart[0], coin0[1] + p[1] - depart[1]], l, h), id, presentes)
      },
      (ev) => {
        fin()
        if (annule) return
        if (!bouge) {
          dernierToucher = { k, t: maintenant, x: ev.clientX, y: ev.clientY }
          return
        }
        dernierToucher = null
        // Un déplacement = UNE étape d'« Annuler » (élément créé : « Annuler » le retire, c'est le dernier posé).
        if (avant) annotations.noterModif(page, avant as unknown as ElementAnnotation)
      },
    )
  }

  const surTouche = (e: React.KeyboardEvent<HTMLSpanElement>) => {
    const f = FLECHES[e.key]
    if (e.key === 'Home') {
      e.preventDefault()
      e.stopPropagation()
      remettre()
      return
    }
    if (!f) return
    e.preventDefault()
    e.stopPropagation()
    const pas = e.shiftKey ? 1 : PAS_CLAVIER
    const coin = bornerCadre([left + f[0] * pas, top + f[1] * pas], l, h)
    if (coin[0] === left && coin[1] === top) return
    if (!rafale.current) {
      rafale.current = true
      const avant = cadresDe(liste())
      if (avant) annotations.noterModif(page, avant as unknown as ElementAnnotation)
    }
    ecrire(coin, nouvelId(), boitesPresentes(ref.current, k))
  }

  return (
    <span
      ref={ref}
      className={`${base} traceur-boite--deplacable projection-interactif${glisse ? ' traceur-boite--glisse' : ''}`}
      style={style}
      data-tex={tex}
      data-forme={forme}
      data-cadre={k}
      data-deplacee={deplacee ? '' : undefined}
      role="button"
      tabIndex={0}
      aria-label={nomCadre(tex)}
      aria-roledescription="cadre déplaçable"
      aria-keyshortcuts="ArrowLeft ArrowRight ArrowUp ArrowDown Shift+ArrowLeft Home"
      title={`${TITRE} · flèches du clavier (Maj : 1 px) · Origine : place d’origine`}
      onPointerDown={surPointerDown}
      onClick={(e) => e.stopPropagation()}
      onKeyDown={surTouche}
      onKeyUp={(e) => {
        if (FLECHES[e.key]) rafale.current = false
      }}
      onBlur={() => {
        rafale.current = false
      }}
    >
      {children}
    </span>
  )
}
