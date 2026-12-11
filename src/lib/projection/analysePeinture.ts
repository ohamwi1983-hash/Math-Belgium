/**
 * Dessin (canvas des courbes, sous le surligneur et le stylo) des outils du lot 1 du traceur 2D (11/12/2026, `analyse.ts`) :
 * asymptotes en tirets, rectangles / trapèzes sous la courbe, solution d'une résolution graphique sur l'axe des x (mêmes couleurs
 * que la droite graduée des gabarits : gardé vert bleuté, exclu vermillon, crochets comme le cours), sécante (A, B, h, Δy) et la
 * tangente à la limite, point qui glisse avec sa tangente et trace de f′ (et f″). Même dessin à l'écran, sur l'écran de la classe
 * et à l'export (toile rastérisée) ; recalculé à chaque image pendant une animation (valeurs calculées d'après `debut`).
 */
import type { Courbe, ElementAnnotation, PageBlanche } from './annotations'
import { depuisPxY, versPxX, versPxY, xMax, xMin } from './traceur'
import { calculerTangente, COULEUR_TANGENTE, fonctionCourbe } from './traceurEnrichi'
import type { Aire } from './traceurEnrichi'
import { ROUGE_EXCLU, VERT_GARDE } from './gabarits'
import { repereVue } from './vue'
import {
  aLaLimite,
  asymptotesCourbe,
  calculerRectangles,
  calculerSecante,
  COULEUR_DERIVEE,
  COULEUR_DERIVEE2,
  COULEUR_RECTANGLES,
  COULEUR_SECANTE,
  derivee2En,
  deriveeEn,
  deriveeLisible,
  hSecante,
  rectanglesDe,
  resolutionLisible,
  resoudreElement,
  secanteLisible,
  traceDerivee,
  TRAIT_RECTANGLES,
  xDerivee,
} from './analyse'
import type { Derivee, Resolution, Secante } from './analyse'

type Ctx = CanvasRenderingContext2D

const PY_MIN = -4000
const PY_MAX = 4720
const py = (y: number, r: ReturnType<typeof repereVue>) => Math.max(PY_MIN, Math.min(PY_MAX, versPxY(y, r)))
/** Ordonnée (px) de l'axe des x, gardée dans le cadre (comme les bornes de l'aire). */
export const axePx = (page: PageBlanche) => Math.max(20, Math.min(700, versPxY(0, repereVue(page))))
export const CROCHET = '#b65c1f'
const genre = (e: ElementAnnotation) => (e as { genre?: string }).genre

/** Droite y = y0 + m(x − x0) sur toute la fenêtre, COUPÉE aux ordonnées sûres (jamais des bouts écrasés : la pente reste juste). */
function droiteParPente(x: Ctx, x0: number, y0: number, m: number, page: PageBlanche) {
  const r = repereVue(page)
  let [a, b] = [xMin(r), xMax(r)]
  const [yBas, yHaut] = [depuisPxY(PY_MAX, r), depuisPxY(PY_MIN, r)]
  if (Math.abs(m) > 1e-12) {
    const [u, v] = [x0 + (yBas - y0) / m, x0 + (yHaut - y0) / m].sort((p, q) => p - q)
    a = Math.max(a, u)
    b = Math.min(b, v)
    if (!(b > a)) return
  }
  x.beginPath()
  x.moveTo(versPxX(a, r), versPxY(y0 + m * (a - x0), r))
  x.lineTo(versPxX(b, r), versPxY(y0 + m * (b - x0), r))
  x.stroke()
}

function rond(x: Ctx, px: number, pyy: number, rayon: number, fond: string, bord: string, ep = 3) {
  x.beginPath()
  x.arc(px, pyy, rayon, 0, 2 * Math.PI)
  x.fillStyle = fond
  x.fill()
  x.lineWidth = ep
  x.strokeStyle = bord
  x.stroke()
}

/** Crochet sur l'axe : « [ » tourné vers l'intérieur = borne comprise (comme la droite graduée des gabarits). */
export function crochet(x: Ctx, px: number, axe: number, versDroite: boolean) {
  const dx = versDroite ? 12 : -12
  const xv = px + (versDroite ? -3 : 3)
  x.beginPath()
  x.moveTo(xv + dx, axe - 26)
  x.lineTo(xv, axe - 26)
  x.lineTo(xv, axe + 26)
  x.lineTo(xv + dx, axe + 26)
  x.strokeStyle = CROCHET
  x.lineWidth = 5
  x.lineCap = 'butt'
  x.lineJoin = 'miter'
  x.stroke()
  x.lineCap = 'round'
  x.lineJoin = 'round'
}

/** Sous les courbes : asymptotes (tirets, couleur de la courbe), rectangles, bandes de la solution sur l'axe. */
export function peindreAvantAnalyse(x: Ctx, elements: ElementAnnotation[], courbes: Courbe[], page: PageBlanche, maintenant = Date.now()) {
  const r = repereVue(page)
  // Asymptotes.
  for (const c of courbes) {
    if (c.asymptotes !== true) continue
    const as = asymptotesCourbe(c, page, maintenant)
    if (!as.length) continue
    x.save()
    x.strokeStyle = c.couleur
    x.lineWidth = 3
    x.globalAlpha = 0.9
    x.setLineDash([14, 10])
    for (const a of as) {
      if (a.sorte === 'AV') {
        const px = versPxX(a.x, r)
        if (px < -10 || px > 1290) continue
        x.beginPath()
        x.moveTo(px, -10)
        x.lineTo(px, 730)
        x.stroke()
      } else droiteParPente(x, 0, a.p, a.m, page)
    }
    x.restore()
  }
  // Rectangles sous la courbe (aire « sous une courbe » avec `rectangles`).
  for (const e of elements) {
    if (genre(e) !== 'aire') continue
    const a = e as Aire
    const rect = !a.mode ? rectanglesDe(a) : null
    if (!rect) continue
    const c = courbes.find((k) => k.id === a.courbe)
    const f = c && fonctionCourbe(c, page, maintenant)
    if (!f) continue
    const res = calculerRectangles(f, a, rect, maintenant)
    if (!res.ok) continue
    const axe = py(0, r)
    x.save()
    for (const q of res.morceaux) {
      const [x0, x1] = [versPxX(q.x0, r), versPxX(q.x1, r)]
      x.beginPath()
      x.moveTo(x0, axe)
      x.lineTo(x0, py(q.y0, r))
      x.lineTo(x1, py(q.y1, r))
      x.lineTo(x1, axe)
      x.closePath()
      x.fillStyle = COULEUR_RECTANGLES
      x.globalAlpha = 0.24
      x.fill()
      x.globalAlpha = 1
      x.strokeStyle = TRAIT_RECTANGLES
      x.lineWidth = res.n > 40 ? 1.2 : 2
      x.stroke()
    }
    // Point d'échantillon (rectangles) : le sommet qui touche la courbe.
    if (rect.methode !== 'trapezes' && res.n <= 40)
      for (const q of res.morceaux) {
        const xe = rect.methode === 'gauche' ? q.x0 : rect.methode === 'droite' ? q.x1 : (q.x0 + q.x1) / 2
        rond(x, versPxX(xe, r), py(q.y0, r), 4.5, TRAIT_RECTANGLES, '#fff', 1.5)
      }
    x.restore()
  }
  // Résolution graphique : bandes gardé / exclu sur l'axe des x (sous les courbes).
  for (const e of elements) {
    if (genre(e) !== 'resolution' || !resolutionLisible(e as unknown as Resolution)) continue
    const res = resoudreElement(e as unknown as Resolution, elements, page, maintenant)
    if (!res.ok || (e as unknown as Resolution).relation === '=') continue
    const axe = axePx(page)
    const HB = 26
    const vx = (v: number) => (v === -Infinity ? -20 : v === Infinity ? 1300 : Math.max(-20, Math.min(1300, versPxX(v, r))))
    let x0 = -20
    const blocs: { x1: number; x2: number; garde: boolean }[] = []
    for (const i of res.intervalles) {
      if (i.a === i.b) continue
      const [x1, x2] = [vx(i.a), vx(i.b)]
      if (x1 > x0) blocs.push({ x1: x0, x2: x1, garde: false })
      if (x2 > x1) blocs.push({ x1, x2, garde: true })
      x0 = Math.max(x0, x2)
    }
    if (x0 < 1300) blocs.push({ x1: x0, x2: 1300, garde: false })
    x.save()
    for (const b of blocs) {
      x.fillStyle = b.garde ? VERT_GARDE : ROUGE_EXCLU
      x.globalAlpha = b.garde ? 0.34 : 0.3
      x.fillRect(b.x1, axe - HB / 2, b.x2 - b.x1, HB)
    }
    x.restore()
  }
}

/** Au-dessus des courbes : sécante et tangente limite, dérivée qui se dessine, crochets et points de la solution. */
export function peindreApresAnalyse(x: Ctx, elements: ElementAnnotation[], courbes: Courbe[], page: PageBlanche, maintenant = Date.now()) {
  const r = repereVue(page)
  const fonction = (id: string) => {
    const c = courbes.find((k) => k.id === id)
    return c ? fonctionCourbe(c, page, maintenant) : null
  }
  x.save()
  x.lineCap = 'round'
  x.lineJoin = 'round'
  for (const e of elements) {
    const g = genre(e)
    if (g === 'secante' && secanteLisible(e as unknown as Secante)) {
      const s = e as unknown as Secante
      const f = fonction(s.courbe)
      if (!f) continue
      const h = hSecante(s, maintenant)
      const res = calculerSecante(f, s.a, h)
      if (!res.ok) continue
      const [ax, ay] = [versPxX(s.a, r), py(res.ya, r)]
      const [bx, by] = [versPxX(s.a + h, r), py(res.yb, r)]
      // Accroissements : h (horizontal) puis f(a + h) − f(a) (vertical), en pointillé.
      x.save()
      x.strokeStyle = COULEUR_SECANTE
      x.globalAlpha = 0.85
      x.lineWidth = 2.5
      x.setLineDash([6, 5])
      x.beginPath()
      x.moveTo(ax, ay)
      x.lineTo(bx, ay)
      x.lineTo(bx, by)
      x.stroke()
      x.restore()
      x.strokeStyle = COULEUR_SECANTE
      x.lineWidth = 3.5
      droiteParPente(x, s.a, res.ya, res.taux, page)
      if (res.limite) {
        const t = calculerTangente(f, s.a)
        if (t.ok) {
          x.strokeStyle = COULEUR_TANGENTE
          x.lineWidth = 4
          droiteParPente(x, t.x0, t.y0, t.m, page)
        }
      }
      rond(x, bx, by, 9, COULEUR_SECANTE, '#fff', 2.5)
      if (res.limite) rond(x, ax, ay, 11, '#fff', COULEUR_TANGENTE, 5)
      else rond(x, ax, ay, 9, COULEUR_SECANTE, '#fff', 2.5)
    } else if (g === 'derivee' && deriveeLisible(e as unknown as Derivee)) {
      const d = e as unknown as Derivee
      const f = fonction(d.courbe)
      if (!f) continue
      const u = Math.min(d.de, d.a)
      const xc = xDerivee(d, maintenant)
      // Traces de f′ (et f″) de u jusqu'au point courant.
      for (const [ordre, couleur] of (d.seconde ? [[2, COULEUR_DERIVEE2], [1, COULEUR_DERIVEE]] : [[1, COULEUR_DERIVEE]]) as [1 | 2, string][]) {
        x.strokeStyle = couleur
        x.lineWidth = 4.5
        for (const l of traceDerivee(f, u, xc, r, ordre)) {
          x.beginPath()
          l.forEach(([lx, ly], i) => (i === 0 ? x.moveTo(versPxX(lx, r), py(ly, r)) : x.lineTo(versPxX(lx, r), py(ly, r))))
          x.stroke()
        }
      }
      const y = f(xc)
      const m = deriveeEn(f, xc)
      if (!Number.isFinite(y)) continue
      const [mx, my] = [versPxX(xc, r), py(y, r)]
      if (Number.isFinite(m)) {
        x.strokeStyle = COULEUR_TANGENTE
        x.lineWidth = 3
        droiteParPente(x, xc, y, m, page)
        const ppy = py(m, r)
        // Lien vertical entre le point de la courbe et le point (x ; pente).
        x.save()
        x.strokeStyle = '#33434f'
        x.globalAlpha = 0.55
        x.lineWidth = 2
        x.setLineDash([4, 6])
        x.beginPath()
        x.moveTo(mx, my)
        x.lineTo(mx, ppy)
        x.stroke()
        x.restore()
        if (d.seconde) {
          const m2 = derivee2En(f, xc)
          if (Number.isFinite(m2)) {
            x.save()
            x.strokeStyle = COULEUR_DERIVEE
            x.lineWidth = 2.5
            x.setLineDash([10, 7])
            droiteParPente(x, xc, m, m2, page)
            x.restore()
            rond(x, mx, py(m2, r), 9, COULEUR_DERIVEE2, '#fff', 2.5)
          }
        }
        rond(x, mx, ppy, 10, COULEUR_DERIVEE, '#fff', 2.5)
      }
      rond(x, mx, my, 11, '#fff', COULEUR_TANGENTE, 5)
    } else if (g === 'resolution' && resolutionLisible(e as unknown as Resolution)) {
      const rs = e as unknown as Resolution
      const res = resoudreElement(rs, elements, page, maintenant)
      if (!res.ok) continue
      const f = fonction(rs.f)
      const axe = axePx(page)
      const bornes: { v: number; ferme: boolean; gauche: boolean }[] = []
      for (const i of res.intervalles) {
        if (i.a === i.b) {
          bornes.push({ v: i.a, ferme: true, gauche: true }, { v: i.a, ferme: true, gauche: false })
          continue
        }
        if (Number.isFinite(i.a) && !(res.fenetre && i.a === res.fenetre[0])) bornes.push({ v: i.a, ferme: i.aFerme, gauche: true })
        if (Number.isFinite(i.b) && !(res.fenetre && i.b === res.fenetre[1])) bornes.push({ v: i.b, ferme: i.bFerme, gauche: false })
      }
      // Repères verticaux : de l'axe au point de la courbe (plein = compris, creux = exclu).
      const guides = [...bornes.map((b) => ({ v: b.v, ferme: b.ferme })), ...res.points.map((v) => ({ v, ferme: true }))]
      for (const gd of guides) {
        const yf = f ? f(gd.v) : NaN
        const px = versPxX(gd.v, r)
        if (px < -20 || px > 1300) continue
        if (Number.isFinite(yf)) {
          x.save()
          x.strokeStyle = '#33434f'
          x.globalAlpha = 0.6
          x.lineWidth = 2
          x.setLineDash([4, 6])
          x.beginPath()
          x.moveTo(px, axe)
          x.lineTo(px, py(yf, r))
          x.stroke()
          x.restore()
          rond(x, px, py(yf, r), 8, gd.ferme ? '#182430' : '#fff', '#182430', 3)
        }
      }
      for (const b of bornes) {
        const px = versPxX(b.v, r)
        if (px < -20 || px > 1300) continue
        // « [ » vers la droite : borne gauche comprise ou borne droite exclue.
        crochet(x, px, axe, b.gauche ? b.ferme : !b.ferme)
      }
      // « = » : les solutions, points pleins sur l'axe.
      for (const v of res.points) {
        const px = versPxX(v, r)
        if (px >= -20 && px <= 1300) rond(x, px, axe, 9, VERT_GARDE, '#fff', 3)
      }
    }
  }
  x.restore()
}

/** La sécante est-elle à la limite (h = ±0,01) à cet instant ? */
export const secanteALaLimite = (s: Secante, maintenant = Date.now()) => aLaLimite(hSecante(s, maintenant))
