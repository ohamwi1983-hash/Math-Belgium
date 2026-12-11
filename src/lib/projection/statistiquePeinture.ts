/**
 * Dessin (canvas des courbes, sous le surligneur et le stylo) des outils du lot 2 du traceur 2D (11/12/2026, `statistique.ts`) :
 * SOUS les courbes : barres de la loi binomiale (barre de k sur [k − 0,5 ; k + 0,5], celles du calcul coloriées), aire coloriée
 * sous la cloche, repères μ ± kσ ; AU-DESSUS : contour de la cloche, normale superposée, nuage de points, droites d'ajustement,
 * G, G₁, G₂, lecture de la valeur estimée. Même dessin à l'écran, sur l'écran de la classe et à l'export ; recalculé à chaque
 * image pendant une animation (valeurs d'après `debut`).
 */
import type { ElementAnnotation, PageBlanche } from './annotations'
import { depuisPxX, depuisPxY, versPxX, versPxY, xMax, xMin } from './traceur'
import { repereVue } from './vue'
import {
  calculDe,
  calculerNuage,
  COULEUR_COLORIEE,
  COULEUR_ESTIMATION,
  COULEUR_G,
  COULEUR_LOI,
  COULEUR_MAYER,
  COULEUR_MC,
  COULEUR_POINTS,
  COULEUR_REPERES,
  COULEUR_SUPERPOSEE,
  densiteNormale,
  intervalleCalcul,
  loiLisible,
  momentsLoi,
  nuageLisible,
  probaBinomialeK,
  valeursK,
  valeursLoi,
} from './statistique'
import type { Couple } from './statistique'

type Ctx = CanvasRenderingContext2D
type R = ReturnType<typeof repereVue>

const PY_MIN = -4000
const PY_MAX = 4720
const py = (y: number, r: R) => Math.max(PY_MIN, Math.min(PY_MAX, versPxY(y, r)))
const px = (x: number, r: R) => Math.max(-4000, Math.min(5280, versPxX(x, r)))

/** Droite y = ax + b sur toute la fenêtre, coupée aux ordonnées sûres (la pente reste juste). */
function droite(x: Ctx, a: number, b: number, r: R) {
  let [u, v] = [xMin(r), xMax(r)]
  const [yBas, yHaut] = [depuisPxY(PY_MAX, r), depuisPxY(PY_MIN, r)]
  if (Math.abs(a) > 1e-300) {
    const [p, q] = [(yBas - b) / a, (yHaut - b) / a].sort((m, n) => m - n)
    u = Math.max(u, p)
    v = Math.min(v, q)
    if (!(v > u)) return
  }
  x.beginPath()
  x.moveTo(versPxX(u, r), versPxY(a * u + b, r))
  x.lineTo(versPxX(v, r), versPxY(a * v + b, r))
  x.stroke()
}

function rond(x: Ctx, cx: number, cy: number, rayon: number, fond: string, bord: string, ep = 2) {
  x.beginPath()
  x.arc(cx, cy, rayon, 0, 2 * Math.PI)
  x.fillStyle = fond
  x.fill()
  x.lineWidth = ep
  x.strokeStyle = bord
  x.stroke()
}

/** Croix « × » d'un point moyen (G, G₁, G₂), cerclée de blanc pour se lire sur les points du nuage. */
function croix(x: Ctx, cx: number, cy: number, couleur: string, t = 10) {
  x.save()
  x.lineCap = 'round'
  for (const [c, w] of [
    ['#fff', 8],
    [couleur, 4],
  ] as [string, number][]) {
    x.strokeStyle = c
    x.lineWidth = w
    x.beginPath()
    x.moveTo(cx - t, cy - t)
    x.lineTo(cx + t, cy + t)
    x.moveTo(cx - t, cy + t)
    x.lineTo(cx + t, cy - t)
    x.stroke()
  }
  x.restore()
}

/** Cloche y = densité (polyligne de la fenêtre, pas de 2 px). */
function cloche(mu: number, sigma: number, r: R, u = xMin(r), v = xMax(r)): [number, number][] {
  const out: [number, number][] = []
  const [p0, p1] = [Math.max(-10, versPxX(u, r)), Math.min(1290, versPxX(v, r))]
  if (!(p1 > p0)) return out
  const n = Math.max(2, Math.ceil((p1 - p0) / 2))
  for (let i = 0; i <= n; i++) {
    const X = depuisPxX(p0 + ((p1 - p0) * i) / n, r)
    out.push([px(X, r), py(densiteNormale(X, mu, sigma), r)])
  }
  return out
}

/** Sous les courbes : barres de la binomiale, aire coloriée sous la cloche, repères μ ± kσ. */
export function peindreAvantStat(x: Ctx, elements: ElementAnnotation[], page: PageBlanche, maintenant = Date.now()) {
  const r = repereVue(page)
  const axe = py(0, r)
  for (const e of elements) {
    if (!loiLisible(e)) continue
    const v = valeursLoi(e, maintenant)
    const c = calculDe(e)
    x.save()
    if (v.loi === 'binomiale') {
      const [k0, k1] = c ? valeursK(c, v.n) : [1, 0]
      const [u, w] = [Math.max(0, Math.floor(depuisPxX(-20, r))), Math.min(v.n, Math.ceil(depuisPxX(1300, r)))]
      const largeur = Math.abs(versPxX(1, r) - versPxX(0, r))
      for (let k = u; k <= w; k++) {
        const pk = probaBinomialeK(v.n, v.p, k)
        const [a, b] = [px(k - 0.5, r), px(k + 0.5, r)]
        const haut = py(pk, r)
        const coloriee = k >= k0 && k <= k1
        x.globalAlpha = coloriee ? 0.82 : 0.3
        x.fillStyle = coloriee ? COULEUR_COLORIEE : COULEUR_LOI
        x.fillRect(a, haut, b - a, axe - haut)
        x.globalAlpha = 1
        if (largeur >= 6) {
          x.strokeStyle = coloriee ? '#9a5413' : COULEUR_LOI
          x.lineWidth = largeur >= 20 ? 2 : 1
          x.strokeRect(a, haut, b - a, axe - haut)
        }
      }
    } else {
      // Aire coloriée sous la cloche, entre les bornes du calcul (bornes infinies : jusqu'au bord de la fenêtre).
      if (c) {
        const [a, b] = intervalleCalcul(c)
        const u = Math.max(a, depuisPxX(-20, r))
        const w = Math.min(b, depuisPxX(1300, r))
        if (w > u) {
          const pts = cloche(v.mu, v.sigma, r, u, w)
          x.beginPath()
          x.moveTo(px(u, r), axe)
          for (const [p, q] of pts) x.lineTo(p, q)
          x.lineTo(px(w, r), axe)
          x.closePath()
          x.fillStyle = COULEUR_COLORIEE
          x.globalAlpha = 0.5
          x.fill()
          x.globalAlpha = 1
          // Bornes en trait plein (comme les bornes de l'aire du traceur).
          x.strokeStyle = '#9a5413'
          x.lineWidth = 3
          for (const t of [a, b]) {
            if (!Number.isFinite(t)) continue
            x.beginPath()
            x.moveTo(px(t, r), axe)
            x.lineTo(px(t, r), py(densiteNormale(t, v.mu, v.sigma), r))
            x.stroke()
          }
        }
      }
      if (e.reperes) {
        x.strokeStyle = COULEUR_REPERES
        x.lineWidth = 2
        x.setLineDash([8, 7])
        for (let k = -3; k <= 3; k++) {
          const X = v.mu + k * v.sigma
          x.beginPath()
          x.moveTo(px(X, r), axe)
          x.lineTo(px(X, r), py(densiteNormale(X, v.mu, v.sigma), r))
          x.stroke()
        }
        x.setLineDash([])
      }
    }
    x.restore()
  }
}

/** Au-dessus des courbes : cloche, normale superposée, nuage, droites, points moyens, valeur estimée. */
export function peindreApresStat(x: Ctx, elements: ElementAnnotation[], page: PageBlanche, maintenant = Date.now()) {
  const r = repereVue(page)
  x.save()
  x.lineCap = 'round'
  x.lineJoin = 'round'
  for (const e of elements) {
    if (loiLisible(e)) {
      const v = valeursLoi(e, maintenant)
      const tracer = (pts: [number, number][], couleur: string, ep: number) => {
        if (pts.length < 2) return
        x.strokeStyle = couleur
        x.lineWidth = ep
        x.beginPath()
        pts.forEach(([p, q], i) => (i ? x.lineTo(p, q) : x.moveTo(p, q)))
        x.stroke()
      }
      if (v.loi === 'normale') tracer(cloche(v.mu, v.sigma, r), COULEUR_LOI, 5)
      else if (e.normale) {
        const { e: m, s } = momentsLoi(v)
        if (s > 0) tracer(cloche(m, s, r), COULEUR_SUPERPOSEE, 4)
      }
    } else if (nuageLisible(e)) {
      const res = calculerNuage(e)
      if (!res.points.length) continue
      // Droites (sous les points), lecture de l'estimation, puis les points et les points moyens.
      x.lineWidth = 4
      if (res.mc?.ok) {
        x.strokeStyle = COULEUR_MC
        droite(x, res.mc.a, res.mc.b, r)
      }
      if (res.mayer?.ok) {
        x.strokeStyle = COULEUR_MAYER
        x.setLineDash(res.mc?.ok ? [16, 10] : [])
        droite(x, res.mayer.a, res.mayer.b, r)
        // Partage en deux groupes : trait fin pointillé entre le dernier x du premier groupe et le premier x du second.
        const [u, w] = [res.mayer.groupe1[res.mayer.groupe1.length - 1]?.[0], res.mayer.groupe2[0]?.[0]]
        if (u !== undefined && w !== undefined && w > u) {
          const X = px((u + w) / 2, r)
          x.lineWidth = 2
          x.globalAlpha = 0.6
          x.setLineDash([4, 8])
          x.beginPath()
          x.moveTo(X, -10)
          x.lineTo(X, 730)
          x.stroke()
          x.globalAlpha = 1
          x.lineWidth = 4
        }
        x.setLineDash([])
      }
      if (res.estimation) {
        const axeX = Math.max(14, Math.min(706, versPxY(0, r)))
        const axeY = Math.max(14, Math.min(1266, versPxX(0, r)))
        for (const [y, couleur] of [
          [res.estimation.mc, COULEUR_MC],
          [res.estimation.mayer, COULEUR_MAYER],
        ] as [number | null, string][]) {
          if (y === null || !Number.isFinite(y)) continue
          const [X, Y] = [px(res.estimation.x, r), py(y, r)]
          x.strokeStyle = COULEUR_ESTIMATION
          x.lineWidth = 3
          x.setLineDash([9, 8])
          x.beginPath()
          x.moveTo(X, axeX)
          x.lineTo(X, Y)
          x.lineTo(axeY, Y)
          x.stroke()
          x.setLineDash([])
          rond(x, X, Y, 7, '#fff', couleur, 3.5)
          rond(x, X, axeX, 5, COULEUR_ESTIMATION, '#fff', 2)
          rond(x, axeY, Y, 5, COULEUR_ESTIMATION, '#fff', 2)
        }
      }
      const n = res.points.length
      const rayon = n > 150 ? 4 : n > 50 ? 5 : 7
      for (const [X, Y] of res.points) rond(x, px(X, r), py(Y, r), rayon, COULEUR_POINTS, '#fff', 2)
      if (res.mayer?.ok) for (const g of [res.mayer.g1, res.mayer.g2] as Couple[]) croix(x, px(g[0], r), py(g[1], r), COULEUR_MAYER, 9)
      if (e.pointMoyen && res.stats) croix(x, px(res.stats.xb, r), py(res.stats.yb, r), COULEUR_G, 11)
    }
  }
  x.restore()
}
