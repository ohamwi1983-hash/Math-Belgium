import { useEffect, useRef } from 'react'
import { latexEnTexte } from '../../lib/projection/diapos'
import { capturerZone } from '../../lib/projection/instantane'
import type { Copie } from '../../lib/projection/morceaux'
import { copieDepuis } from '../../lib/projection/morceaux'
import type { Projection } from './useProjection'

/**
 * « Copier » sur le générateur projeté (retours du professeur du 02/12/2026, point 1) : la zone choisie dans la scène
 * (px logiques 1 280 × 720) est relue DANS l'iframe du générateur (même origine) et figée en instantané HTML
 * (`lib/projection/instantane.ts`).
 *
 * Deux écrans : le générateur ne tourne que dans la fenêtre projetée. La vue du professeur demande la copie à cette
 * fenêtre par le canal de la projection (`copie-demande` → `copie-reponse`) ; un aperçu figé de l'écran de la classe
 * est demandé de la même façon quand le professeur prend l'outil, pour qu'il voie ce qu'il entoure.
 */

export type Cadre = { x: number; y: number; w: number; h: number }
export type ResultatCopie = { copie: Copie } | { erreur: string }

/** Iframe du générateur affiché dans cette fenêtre (null : pas de générateur ici, ou caché par l'écran blanc). */
export function iframeGenerateur(): HTMLIFrameElement | null {
  return document.querySelector<HTMLIFrameElement>('.exo-generateur:not([aria-hidden]) iframe.exo-generateur-cadre')
}

/**
 * Copie de la zone `cadre` (px logiques de la scène) du générateur affiché dans CETTE fenêtre. La zone est d'abord
 * ramenée à la partie visible de l'iframe ; le lasso suit.
 */
export function copierDuGenerateur(cadre: Cadre, lasso: [number, number][] | undefined, source: string, pas: number, gen: string): ResultatCopie {
  const iframe = iframeGenerateur()
  const scene = iframe?.closest<HTMLElement>('.projection-scene-cadre')
  let doc: Document | null = null
  try {
    doc = iframe?.contentDocument ?? null
  } catch {
    doc = null
  }
  if (!iframe || !scene || !doc?.body) return { erreur: 'Le générateur n’est pas affiché dans cette fenêtre.' }
  const rs = scene.getBoundingClientRect()
  const e = rs.width / 1280
  const ri = iframe.getBoundingClientRect()
  const s = iframe.offsetWidth > 0 ? ri.width / iframe.offsetWidth : 1
  const vue = doc.defaultView
  const iw = vue?.innerWidth ?? iframe.offsetWidth
  const ih = vue?.innerHeight ?? iframe.offsetHeight
  // Scène → px CSS de l'iframe, borné à ce qu'elle montre.
  const x0 = Math.max(0, (rs.left + cadre.x * e - ri.left - iframe.clientLeft * s) / s)
  const y0 = Math.max(0, (rs.top + cadre.y * e - ri.top - iframe.clientTop * s) / s)
  const x1 = Math.min(iw, (rs.left + (cadre.x + cadre.w) * e - ri.left - iframe.clientLeft * s) / s)
  const y1 = Math.min(ih, (rs.top + (cadre.y + cadre.h) * e - ri.top - iframe.clientTop * s) / s)
  if (x1 - x0 < 4 || y1 - y0 < 4) return { erreur: 'La zone choisie est en dehors du générateur.' }
  // Et retour : le cadre gardé est la partie visible (px logiques de la scène).
  const k = s / e
  const vrai: Cadre = {
    x: Math.round(((ri.left + iframe.clientLeft * s + x0 * s - rs.left) / e) * 10) / 10,
    y: Math.round(((ri.top + iframe.clientTop * s + y0 * s - rs.top) / e) * 10) / 10,
    w: Math.round((x1 - x0) * k * 10) / 10,
    h: Math.round((y1 - y0) * k * 10) / 10,
  }
  const inst = capturerZone(doc, { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }, { gen, cible: document, parent: scene, enTexte: latexEnTexte })
  if ('erreur' in inst) return inst
  const dx = cadre.x - vrai.x
  const dy = cadre.y - vrai.y
  return {
    copie: {
      source,
      pas,
      cadre: vrai,
      ...(lasso ? { lasso: lasso.map(([a, b]) => [Math.round(a + dx), Math.round(b + dy)] as [number, number]) } : {}),
      generateur: inst,
    },
  }
}

// ---------- deux écrans : demande / réponse par le canal de la projection ----------

const nouvelleDemande = () => `c${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`

/** Vue du professeur : demande la copie à la fenêtre projetée (le générateur y tourne). Réponse ou message en 6 s. */
export function demanderCopie(projection: Projection, cadre: Cadre, lasso: [number, number][] | undefined, apercu = false): Promise<ResultatCopie> {
  const demande = nouvelleDemande()
  return new Promise((ok) => {
    let fini = false
    const finir = (r: ResultatCopie) => {
      if (fini) return
      fini = true
      window.clearTimeout(minuterie)
      arreter()
      ok(r)
    }
    const arreter = projection.ecouter((m) => {
      if (m.type !== 'copie-reponse' || m.demande !== demande) return
      if (m.erreur) return finir({ erreur: m.erreur })
      const c = copieDepuis(m.copie)
      finir(c ? { copie: c } : { erreur: 'La copie reçue est illisible.' })
    })
    const minuterie = window.setTimeout(() => finir({ erreur: 'L’écran de la classe ne répond pas : copiez directement sur la fenêtre projetée.' }), 6000)
    projection.envoyer({ type: 'copie-demande', de: projection.id, demande, cadre, ...(lasso ? { lasso } : {}), ...(apercu ? { apercu: true } : {}) })
  })
}

/** Fenêtre où tourne le générateur : répond aux demandes de copie de la vue du professeur. */
export function useRepondreCopies(projection: Projection) {
  const { ecouter, envoyer, id } = projection
  const actuel = useRef({ p: projection.pageExercice(), cle: '', pas: 0 })
  actuel.current = { p: projection.pageExercice(), cle: projection.diapos[projection.etat.index]?.cle ?? '', pas: projection.etat.pas }
  useEffect(
    () =>
      ecouter((m) => {
        if (m.type !== 'copie-demande') return
        const { p, cle, pas } = actuel.current
        if (!p || !iframeGenerateur()) return
        const r = copierDuGenerateur(m.cadre, m.lasso, cle, pas, p.gen)
        envoyer({ type: 'copie-reponse', de: id, demande: m.demande, ...('erreur' in r ? { erreur: r.erreur } : { copie: r.copie }) })
      }),
    [ecouter, envoyer, id],
  )
}
