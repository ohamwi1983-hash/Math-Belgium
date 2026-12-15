/**
 * Dessin (canvas des courbes, sous le surligneur et le stylo) des courbes d'équation, régions, coniques commentées et courbes
 * paramétrées (planche 2 de « projection 2 », `equations.ts`). Le même dessin sert à l'écran et à l'export annoté.
 */
import type { Courbe, PageBlanche } from './annotations'
import { VERT_GARDE, ROUGE_EXCLU } from './gabarits'
import {
  combiner,
  coniqueDe,
  elementsConique,
  equationCartesienne,
  lireCourbeElement,
  polygonesRegion,
  pointSurConique,
  rayonsFocaux,
  sorteDe,
  tracerImplicite,
  valeurT,
} from './equations'
import type { ElementsConique, Ligne } from './equations'
import type { Fonction2, Polyligne, Repere } from './traceur'
import { versPxX, versPxY } from './traceur'
import { valeursCourbe } from './traceurEnrichi'
import { repereVue } from './vue'
import { motifTrait } from './stylesTrait'

type Ctx = CanvasRenderingContext2D

export const COULEUR_SOMMETS = '#2f7a4f'
export const COULEUR_FOYERS = '#c4621d'
export const COULEUR_DIRECTRICES = '#5b3fa0'
export const COULEUR_ASYMPTOTES = '#33434f'

// ---------- motifs des régions (ceux de la droite graduée : vert bleuté « gardé », vermillon « exclu ») ----------

const motifs = new Map<string, CanvasPattern | string>()

/** Gardé : vert bleuté translucide HACHURÉ ; exclu : vermillon translucide À POINTS — jamais la couleur seule. */
function motif(x: Ctx, genre: 'garde' | 'exclu'): CanvasPattern | string {
  const deja = motifs.get(genre)
  if (deja) return deja
  const repli = genre === 'garde' ? 'rgba(0, 158, 115, 0.24)' : 'rgba(213, 94, 0, 0.16)'
  if (typeof document === 'undefined') return repli
  const T = genre === 'garde' ? 14 : 16
  const c = document.createElement('canvas')
  c.width = T * 4
  c.height = T * 4
  const m = c.getContext('2d')
  if (!m) return repli
  m.scale(4, 4)
  m.fillStyle = repli
  m.fillRect(0, 0, T, T)
  if (genre === 'garde') {
    m.strokeStyle = VERT_GARDE
    m.globalAlpha = 0.7
    m.lineWidth = 1.6
    m.beginPath()
    for (const d of [-T, 0, T]) {
      m.moveTo(d, T)
      m.lineTo(d + T, 0)
    }
    m.stroke()
  } else {
    m.fillStyle = ROUGE_EXCLU
    m.globalAlpha = 0.6
    for (const [px, py] of [
      [T / 4, T / 4],
      [(3 * T) / 4, (3 * T) / 4],
    ]) {
      m.beginPath()
      m.arc(px, py, 1.9, 0, 2 * Math.PI)
      m.fill()
    }
  }
  const p = x.createPattern(c, 'repeat')
  if (!p) return repli
  p.setTransform(new DOMMatrix().scale(0.25, 0.25))
  motifs.set(genre, p)
  return p
}

const memoRegions = new Map<string, { garde: number[][]; exclu: number[][] }>()

/** Inéquations de la page (valeurs des curseurs du moment) et leur fonction « gardé ⇔ H ≤ 0 ». */
export function systemeRegions(courbes: Courbe[], page: PageBlanche, maintenant = Date.now()): { H: Fonction2; cle: string } | null {
  const G: Fonction2[] = []
  const cles: string[] = []
  for (const c of courbes) {
    if (sorteDe(c) !== 'region') continue
    const v = valeursCourbe(c, maintenant)
    const l = lireCourbeElement(c, page.angle, v)
    if (!l.ok || l.sorte !== 'region') continue
    G.push(l.G)
    cles.push(`${c.saisie}|${v ? JSON.stringify(v) : ''}`)
  }
  if (!G.length) return null
  const r = repereVue(page)
  return { H: combiner(G, !!page.regions?.ou), cle: `${page.angle}|${r.ex}|${r.ey}|${r.cx ?? 0}|${r.cy ?? 0}|${page.regions?.ou ? 'ou' : 'et'}|${cles.join('&')}` }
}

function remplir(x: Ctx, polys: number[][], style: CanvasPattern | string) {
  if (!polys.length) return
  x.beginPath()
  for (const p of polys) {
    x.moveTo(p[0], p[1])
    for (let i = 2; i < p.length; i += 2) x.lineTo(p[i], p[i + 1])
    x.closePath()
  }
  x.fillStyle = style
  x.fill()
}

/** Régions (sous tout le reste) : gardé hachuré vert, exclu à points vermillon (sauf « Montrer aussi l'exclu » décoché). */
export function peindreRegions(x: Ctx, courbes: Courbe[], page: PageBlanche, maintenant = Date.now()) {
  const s = systemeRegions(courbes, page, maintenant)
  if (!s) return
  let p = memoRegions.get(s.cle)
  if (!p) {
    p = polygonesRegion(s.H, repereVue(page))
    if (memoRegions.size > 30) memoRegions.delete(memoRegions.keys().next().value as string)
    memoRegions.set(s.cle, p)
  }
  remplir(x, p.garde, motif(x, 'garde'))
  if (!page.regions?.sansExclu) remplir(x, p.exclu, motif(x, 'exclu'))
}

// ---------- coniques commentées, point M(t) ----------

function ligneEntiere(x: Ctx, l: Pick<Ligne, 'a' | 'b' | 'c'>, r: Repere) {
  // a x + b y = c : deux points lointains de la droite.
  const n = Math.hypot(l.a, l.b) || 1
  const [px, py] = [(l.a * l.c) / (n * n), (l.b * l.c) / (n * n)]
  const [dx, dy] = [-l.b / n, l.a / n]
  const L = 1e4 * Math.max(r.ex, r.ey)
  x.beginPath()
  x.moveTo(versPxX(px - dx * L, r), versPxY(py - dy * L, r))
  x.lineTo(versPxX(px + dx * L, r), versPxY(py + dy * L, r))
  x.stroke()
}

function rond(x: Ctx, px: number, py: number, rayon: number, plein: string, bord = '#fff', ep = 2.5) {
  x.beginPath()
  x.arc(px, py, rayon, 0, 2 * Math.PI)
  x.fillStyle = plein
  x.fill()
  x.strokeStyle = bord
  x.lineWidth = ep
  x.stroke()
}

/** Conique d'une courbe de la page et ses éléments (paramètres à leur valeur du moment). */
export function coniqueCourbe(c: Courbe, page: PageBlanche, maintenant = Date.now()) {
  if (sorteDe(c) !== 'equation') return null
  const v = valeursCourbe(c, maintenant)
  const k = coniqueDe(lireCourbeElement(c, page.angle, v), page.angle, v ?? {})
  const el = k ? elementsConique(k) : null
  return k && el ? { k, el } : null
}

export const commentaireActif = (c: Courbe, el: ElementsConique, nom: keyof NonNullable<Courbe['commentaires']>) => !!c.commentaires?.[nom] && el.cases[nom].raison === null

function peindreConique(x: Ctx, c: Courbe, page: PageBlanche, maintenant: number) {
  if (!c.commentaires || !Object.values(c.commentaires).some(Boolean)) return
  const kc = coniqueCourbe(c, page, maintenant)
  if (!kc) return
  const { k, el } = kc
  const r = repereVue(page)
  x.save()
  x.lineCap = 'round'
  if (commentaireActif(c, el, 'directrices')) {
    x.strokeStyle = COULEUR_DIRECTRICES
    x.lineWidth = 3
    x.setLineDash([12, 9])
    for (const d of el.directrices) ligneEntiere(x, d, r)
  }
  if (commentaireActif(c, el, 'asymptotes')) {
    x.strokeStyle = COULEUR_ASYMPTOTES
    x.lineWidth = 2.5
    x.setLineDash([10, 8])
    for (const a of el.asymptotes) ligneEntiere(x, a, r)
  }
  x.setLineDash([])
  if (commentaireActif(c, el, 'sommets')) {
    if (el.centre && el.rayon) {
      // Cercle : centre et un rayon.
      const [cx, cy] = [versPxX(el.centre.x, r), versPxY(el.centre.y, r)]
      x.strokeStyle = COULEUR_SOMMETS
      x.lineWidth = 3
      x.beginPath()
      x.moveTo(cx, cy)
      x.lineTo(versPxX(el.centre.x + el.rayon * Math.cos(0.6), r), versPxY(el.centre.y + el.rayon * Math.sin(0.6), r))
      x.stroke()
      rond(x, cx, cy, 8, COULEUR_SOMMETS)
    } else for (const s of el.sommets) rond(x, versPxX(s.x, r), versPxY(s.y, r), 9, COULEUR_SOMMETS)
  }
  if (commentaireActif(c, el, 'foyers')) {
    const M = pointSurConique(k, c.pointM)
    const rf = M && rayonsFocaux(el, M)
    if (M && rf) {
      const [mx, my] = [versPxX(M[0], r), versPxY(M[1], r)]
      x.strokeStyle = '#4a5560'
      x.lineWidth = 3
      const cibles = el.rayons === 'directrice' ? [el.foyers[0], ...(rf.H ? [{ x: rf.H[0], y: rf.H[1] }] : [])] : el.foyers
      for (const f of cibles) {
        x.beginPath()
        x.moveTo(mx, my)
        x.lineTo(versPxX(f.x, r), versPxY(f.y, r))
        x.stroke()
      }
      for (const f of el.foyers) rond(x, versPxX(f.x, r), versPxY(f.y, r), 9, COULEUR_FOYERS)
      rond(x, mx, my, 11, '#fff', '#182430', 4)
    } else for (const f of el.foyers) rond(x, versPxX(f.x, r), versPxY(f.y, r), 9, COULEUR_FOYERS)
  }
  x.restore()
}

/** Petite pointe de flèche (sens de parcours d'une courbe paramétrée) en (px ; py), dans la direction (dx ; dy). */
function pointe(x: Ctx, px: number, py: number, dx: number, dy: number, couleur: string) {
  const L = Math.hypot(dx, dy)
  if (L < 1e-9) return
  const [ux, uy] = [dx / L, dy / L]
  const t = 16
  x.beginPath()
  x.moveTo(px + ux * t * 0.6, py + uy * t * 0.6)
  x.lineTo(px - ux * t * 0.6 - uy * t * 0.5, py - uy * t * 0.6 + ux * t * 0.5)
  x.lineTo(px - ux * t * 0.6 + uy * t * 0.5, py - uy * t * 0.6 - ux * t * 0.5)
  x.closePath()
  x.fillStyle = couleur
  x.fill()
}

function peindreParametree(x: Ctx, c: Courbe, page: PageBlanche, maintenant: number) {
  const v = valeursCourbe(c, maintenant)
  const l = lireCourbeElement(c, page.angle, v)
  if (!l.ok || l.sorte !== 'parametree') return
  const r = repereVue(page)
  x.save()
  if (c.cartesienne) {
    const eq = equationCartesienne(l.arbreX, l.arbreY, page.angle, v ?? {})
    if (eq) {
      x.strokeStyle = c.couleur
      x.globalAlpha = 0.55
      x.lineWidth = 2.5
      x.setLineDash([9, 8])
      for (const p of tracerImplicite(eq.F, r)) tracer(x, p)
      x.setLineDash([])
      x.globalAlpha = 1
    }
  }
  if (c.pointTrace !== false) {
    const t = valeurT(c, v)
    if (t !== null) {
      const [X, Y] = [l.X(t), l.Y(t)]
      if (!Number.isNaN(X) && !Number.isNaN(Y)) {
        const [mx, my] = [versPxX(X, r), versPxY(Y, r)]
        const [ox, oy] = [versPxX(0, r), versPxY(0, r)]
        // Projections sur les axes (pointillé) et segment OM (gris).
        x.strokeStyle = c.couleur
        x.lineWidth = 2.5
        x.setLineDash([8, 7])
        x.beginPath()
        x.moveTo(mx, my)
        x.lineTo(mx, oy)
        x.moveTo(mx, my)
        x.lineTo(ox, my)
        x.stroke()
        x.setLineDash([])
        x.strokeStyle = '#8a96a0'
        x.lineWidth = 2.5
        x.beginPath()
        x.moveTo(ox, oy)
        x.lineTo(mx, my)
        x.stroke()
        // Sens de parcours : petites pointes au tiers et aux deux tiers du chemin parcouru.
        const de = Number(c.params?.t?.min ?? 0)
        for (const f of [0.35, 0.7]) {
          const tf = de + (t - de) * f
          const h = Math.max(1e-4, Math.abs(t - de) * 1e-3)
          const [x0, y0, x1, y1] = [l.X(tf - h), l.Y(tf - h), l.X(tf + h), l.Y(tf + h)]
          if ([x0, y0, x1, y1].some(Number.isNaN) || Math.abs(t - de) < 0.2) continue
          pointe(x, versPxX(l.X(tf), r), versPxY(l.Y(tf), r), versPxX(x1, r) - versPxX(x0, r), versPxY(y1, r) - versPxY(y0, r), c.couleur)
        }
        rond(x, mx, my, 12, '#fff', c.couleur, 5)
      }
    }
  }
  x.restore()
}

function tracer(x: Ctx, l: Polyligne) {
  x.beginPath()
  l.forEach(([px, py], i) => (i === 0 ? x.moveTo(px, py) : x.lineTo(px, py)))
  x.stroke()
}

/** Après les courbes : commentaires des coniques, point M(t) et sa trace, équation cartésienne. */
export function peindreApresEquations(x: Ctx, courbes: Courbe[], page: PageBlanche, maintenant = Date.now()) {
  for (const c of courbes) {
    const s = sorteDe(c)
    if (s === 'equation') peindreConique(x, c, page, maintenant)
    else if (s === 'parametree') peindreParametree(x, c, page, maintenant)
  }
}

/** Bord d'une région : plein si compris (≤, ≥), pointillé si exclu (<, >). Autres courbes : le style de trait choisi (15/12/2026,
 * `stylesTrait.ts` ; absent = continu, comme avant). */
export function tiretsCourbe(c: Courbe): number[] {
  if (sorteDe(c) !== 'region') return motifTrait(c.trait, c.epaisseur)
  return /<=|>=/.test(c.saisie) ? [] : [3 * c.epaisseur, 2.4 * c.epaisseur]
}
