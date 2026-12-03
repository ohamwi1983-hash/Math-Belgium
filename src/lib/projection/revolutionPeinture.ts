/**
 * Peinture du SOLIDE DE RÉVOLUTION (03/12/2026) sur canvas : écran (`Revolution.tsx`) et export (même fonction).
 * Pas de bibliothèque 3D : projection orthographique (`volumes.ts::projeter`), maillage = contour de la région tourné en
 * 48 pas pour un tour (≈ 4 000 quadrilatères), algorithme du peintre (du plus loin au plus proche), ombrage doux (la lumière
 * vient d'en haut à gauche, les deux faces éclairées). Le maillage est peint OPAQUE sur une toile annexe puis posé à 80 % :
 * surface translucide sans coutures entre les facettes, axe de rotation et profil générateur dessinés par-dessus.
 */
import type { Boite, Cadre, Camera, Tranche, V3, VolumeResolu } from './volumes'
import { camera, pasAngulaires, projeter, tournerPoint } from './volumes'
import type { Rotation } from './vueRevolution'

export interface DonneesSolide {
  v: Extract<VolumeResolu, { ok: true }>
  contour: [number, number][]
  boite: Boite
  /** Angle balayé (degrés). */
  angle: number
  tranche: Tranche | null
}

type Ctx = CanvasRenderingContext2D

function rgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '')
  const n = parseInt(h.length === 3 ? h.replace(/./g, (c) => c + c) : h, 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

const LUMIERE: V3 = (() => {
  const l: V3 = [-0.45, 0.65, 0.62]
  const m = Math.hypot(...l)
  return [l[0] / m, l[1] / m, l[2] / m]
})()

interface Facette {
  pts: [number, number][]
  z: number
  i: number
}

/** Facettes (quadrilatères) d'une surface : `grille[j][i]` = points projetés (x, y écran ; z profondeur). */
function facettes(grille: V3[][], s: number, ferme: boolean, sortie: Facette[]) {
  for (let j = 0; j + 1 < grille.length; j++) {
    const a = grille[j]
    const b = grille[j + 1]
    const n = a.length
    for (let i = 0; i < (ferme ? n : n - 1); i++) {
      const i2 = (i + 1) % n
      const p = [a[i], a[i2], b[i2], b[i]]
      // Normale en coordonnées de vue (x écran, y vers le haut, z vers l'observateur, même échelle).
      const u = [p[2][0] - p[0][0], -(p[2][1] - p[0][1]), (p[2][2] - p[0][2]) * s]
      const w = [p[3][0] - p[1][0], -(p[3][1] - p[1][1]), (p[3][2] - p[1][2]) * s]
      const nx = u[1] * w[2] - u[2] * w[1]
      const ny = u[2] * w[0] - u[0] * w[2]
      const nz = u[0] * w[1] - u[1] * w[0]
      const m = Math.hypot(nx, ny, nz)
      const eclairage = m > 1e-9 ? Math.abs((nx * LUMIERE[0] + ny * LUMIERE[1] + nz * LUMIERE[2]) / m) : 0.5
      sortie.push({ pts: p.map((q) => [q[0], q[1]]), z: (p[0][2] + p[1][2] + p[2][2] + p[3][2]) / 4, i: eclairage })
    }
  }
}

function peindreFacettes(x: Ctx, fs: Facette[], couleur: [number, number, number], clair = 0.42) {
  fs.sort((p, q) => p.z - q.z)
  x.lineJoin = 'round'
  x.lineWidth = 0.9
  for (const f of fs) {
    const k = clair + (1 - clair) * f.i
    const c = `rgb(${Math.min(255, Math.round(couleur[0] * k + 40 * (1 - k)))},${Math.min(255, Math.round(couleur[1] * k + 40 * (1 - k)))},${Math.min(255, Math.round(couleur[2] * k + 40 * (1 - k)))})`
    x.fillStyle = c
    x.strokeStyle = c
    x.beginPath()
    x.moveTo(f.pts[0][0], f.pts[0][1])
    for (let t = 1; t < f.pts.length; t++) x.lineTo(f.pts[t][0], f.pts[t][1])
    x.closePath()
    x.fill()
    x.stroke()
  }
}

function ligne(x: Ctx, pts: [number, number][], ferme = false) {
  if (pts.length < 2) return
  x.beginPath()
  x.moveTo(pts[0][0], pts[0][1])
  for (let i = 1; i < pts.length; i++) x.lineTo(pts[i][0], pts[i][1])
  if (ferme) x.closePath()
}

function fleche(x: Ctx, a: [number, number], b: [number, number], couleur: string, ep: number) {
  const lg = Math.hypot(b[0] - a[0], b[1] - a[1])
  if (lg < 2) return
  const [ux, uy] = [(b[0] - a[0]) / lg, (b[1] - a[1]) / lg]
  const t = 16
  x.fillStyle = couleur
  x.beginPath()
  x.moveTo(b[0], b[1])
  x.lineTo(b[0] - ux * t - uy * t * 0.45, b[1] - uy * t + ux * t * 0.45)
  x.lineTo(b[0] - ux * t + uy * t * 0.45, b[1] - uy * t - ux * t * 0.45)
  x.closePath()
  x.fill()
  void ep
}

function texte(x: Ctx, t: string, p: [number, number], couleur: string, taille = 26, ancre: CanvasTextAlign = 'left') {
  x.font = `italic ${taille}px KaTeX_Math, 'Latin Modern Math', 'Times New Roman', serif`
  x.textAlign = ancre
  x.textBaseline = 'middle'
  x.lineWidth = 5
  x.strokeStyle = 'rgba(255,255,255,0.92)'
  x.strokeText(t, p[0], p[1])
  x.fillStyle = couleur
  x.fillText(t, p[0], p[1])
}

/** Axes et étiquettes : axe de rotation (tirets foncés, flèche, nom), et l'autre axe du repère, discret. */
function axes(x: Ctx, cam: Camera, d: DonneesSolide, rot: Rotation, dessus: boolean) {
  const b = d.boite
  const P = (p: V3) => projeter(cam, p)
  const lx = b.max[0] - b.min[0]
  const ly = b.max[1] - b.min[1]
  const m = Math.max(lx, ly) * 0.14
  if (!dessus) {
    // Repère discret dans le plan de départ (z = 0) : axe des x et axe des y.
    x.strokeStyle = '#9fb0bd'
    x.lineWidth = 1.5
    x.setLineDash([])
    const ex: [V3, V3] = [[b.min[0] - m, 0, 0], [b.max[0] + m, 0, 0]]
    const ey: [V3, V3] = [[0, b.min[1] - m, 0], [0, b.max[1] + m, 0]]
    for (const [a, c] of [ex, ey]) {
      const [pa, pc] = [P(a), P(c)]
      ligne(x, [[pa[0], pa[1]], [pc[0], pc[1]]])
      x.stroke()
    }
    return
  }
  const k = rot.axe === 'k' ? (rot.k ?? 0) : 0
  const [a, c]: [V3, V3] = rot.axe === 'y' ? [[0, b.min[1] - m, 0], [0, b.max[1] + m, 0]] : [[b.min[0] - m, k, 0], [b.max[0] + m, k, 0]]
  const [pa, pc] = [P(a), P(c)]
  x.strokeStyle = '#182430'
  x.lineWidth = 2.6
  x.setLineDash([12, 8])
  ligne(x, [[pa[0], pa[1]], [pc[0], pc[1]]])
  x.stroke()
  x.setLineDash([])
  fleche(x, [pa[0], pa[1]], [pc[0], pc[1]], '#182430', 2.6)
  const nom = rot.axe === 'x' ? 'x' : rot.axe === 'y' ? 'y' : `y = ${String(Math.round(k * 1000) / 1000).replace('.', ',').replace('-', '−')}`
  const [dx, dy] = [pc[0] - pa[0], pc[1] - pa[1]]
  const lg = Math.hypot(dx, dy) || 1
  texte(x, nom, [pc[0] + (dx / lg) * 14 + (-dy / lg) * 18, pc[1] + (dy / lg) * 14 + (dx / lg) * 18], '#182430', 28, dx >= 0 ? 'left' : 'right')
  // Noms des axes du repère discret.
  if (rot.axe !== 'x') {
    const q = P([b.max[0] + m, 0, 0])
    texte(x, 'x', [q[0] + 8, q[1] - 14], '#6b7a86', 24)
  }
  if (rot.axe !== 'y') {
    const q = P([0, b.max[1] + m, 0])
    texte(x, 'y', [q[0] + 10, q[1]], '#6b7a86', 24)
  }
}

/**
 * Peint la scène : repère discret, solide (angle balayé), méridiens, profil de départ et profil générateur (à l'angle
 * atteint), axe de rotation, tranche. `k` : pixels du canvas par pixel de la diapo ; `annexe` : toile de même taille.
 */
export function peindreSolide(x: Ctx, annexe: HTMLCanvasElement, d: DonneesSolide, vue: { theta: number; phi: number; zoom: number }, cadre: Cadre, k: number) {
  const W = x.canvas.width
  const H = x.canvas.height
  x.setTransform(1, 0, 0, 1, 0, 0)
  x.clearRect(0, 0, W, H)
  x.setTransform(k, 0, 0, k, 0, 0)
  const rot = d.v.rotation
  const cam = camera(d.boite, vue, cadre)
  const couleur = rgb(d.v.couleur)
  const trait = d.v.trait
  axes(x, cam, d, rot, false)
  const N = d.contour.length
  const theta = (Math.max(0, Math.min(360, d.angle)) * Math.PI) / 180
  const P = (p: [number, number], t: number) => projeter(cam, tournerPoint(rot, p, t))
  // Surface balayée (opaque sur la toile annexe, posée translucide).
  if (theta > 1e-6 && N > 2) {
    const K = pasAngulaires(d.angle)
    const grille: V3[][] = []
    for (let j = 0; j <= K; j++) {
      const t = (theta * j) / K
      grille.push(d.contour.map((p) => P(p, t)))
    }
    const fs: Facette[] = []
    facettes(grille, cam.s, true, fs)
    if (annexe.width !== W || annexe.height !== H) {
      annexe.width = W
      annexe.height = H
    }
    const y = annexe.getContext('2d')!
    y.setTransform(1, 0, 0, 1, 0, 0)
    y.clearRect(0, 0, W, H)
    y.setTransform(k, 0, 0, k, 0, 0)
    peindreFacettes(y, fs, couleur)
    x.save()
    x.setTransform(1, 0, 0, 1, 0, 0)
    x.globalAlpha = 0.8
    x.drawImage(annexe, 0, 0)
    x.restore()
    // Méridiens tous les 90° (lecture du volume), fins.
    x.strokeStyle = trait
    x.globalAlpha = 0.4
    x.lineWidth = 1.4
    for (let a = Math.PI / 2; a < theta - 1e-6; a += Math.PI / 2) {
      ligne(
        x,
        d.contour.map((p) => {
          const q = P(p, a)
          return [q[0], q[1]]
        }),
        true,
      )
      x.stroke()
    }
    x.globalAlpha = 1
  }
  // Profil de départ (dans le plan du repère) : contour en pointillé quand le solide n'est pas complet.
  const profil = (t: number) => d.contour.map((p) => {
    const q = P(p, t)
    return [q[0], q[1]] as [number, number]
  })
  if (theta < 2 * Math.PI - 1e-6) {
    x.strokeStyle = trait
    x.lineWidth = 2
    x.setLineDash([7, 6])
    ligne(x, profil(0), true)
    x.stroke()
    x.setLineDash([])
  }
  // Profil générateur à l'angle atteint : la région elle-même, mise en évidence.
  const pg = profil(theta)
  ligne(x, pg, true)
  x.fillStyle = d.v.couleur
  x.globalAlpha = 0.42
  x.fill('evenodd')
  x.globalAlpha = 1
  x.strokeStyle = trait
  x.lineWidth = 3.4
  x.stroke()
  axes(x, cam, d, rot, true)
  if (d.tranche) peindreTranche(x, cam, d, d.tranche, theta)
}

/** Tranche d'épaisseur visible (1/40 de la région) : disque, rondelle ou cylindre, balayée comme le solide ; rayons nommés. */
function peindreTranche(x: Ctx, cam: Camera, d: DonneesSolide, t: Tranche, theta: number) {
  const rot = d.v.rotation
  const R = d.v.region
  const e = Math.max((R.v - R.u) / 40, 1e-6)
  const ang = Math.max(theta, 1e-3)
  const K = Math.max(3, pasAngulaires((ang * 180) / Math.PI))
  const P = (p: [number, number], a: number) => projeter(cam, tournerPoint(rot, p, a))
  const anneau = (pts: [number, number][]) => {
    const g: V3[][] = []
    for (let j = 0; j <= K; j++) g.push(pts.map((p) => P(p, (ang * j) / K)))
    return g
  }
  const fs: Facette[] = []
  const k0 = rot.axe === 'k' ? (rot.k ?? 0) : 0
  if (t.sorte === 'cylindre') {
    // Coquille : rayon |x| ± e/2, de lo à hi (profil fermé : face extérieure, dessus, intérieure, dessous).
    const s = t.x >= 0 ? 1 : -1
    const xo = t.x + (s * e) / 2
    const xi = Math.abs(t.x) > e / 2 ? t.x - (s * e) / 2 : 0
    facettes(anneau([[xo, t.lo], [xo, t.hi], [xi, t.hi], [xi, t.lo]]), cam.s, true, fs)
  } else {
    const xo = t.x - e / 2
    const x1 = t.x + e / 2
    facettes(anneau([[xo, t.yInt], [xo, t.yExt], [x1, t.yExt], [x1, t.yInt]]), cam.s, true, fs)
  }
  const c = rgb(d.v.trait)
  x.globalAlpha = 0.94
  peindreFacettes(x, fs, c, 0.5)
  x.globalAlpha = 1
  // Rayons dans le plan de départ (t = 0) : R (et r), ou rayon x et hauteur pour un cylindre.
  const Q = (p: [number, number]) => {
    const q = P(p, 0)
    return [q[0], q[1]] as [number, number]
  }
  x.lineWidth = 3
  x.strokeStyle = '#182430'
  if (t.sorte === 'cylindre') {
    const m = (t.lo + t.hi) / 2
    const [a, b] = [Q([0, m]), Q([t.x, m])]
    ligne(x, [a, b])
    x.stroke()
    texte(x, 'x', [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 18], '#182430', 26, 'center')
    const [h0, h1] = [Q([t.x, t.lo]), Q([t.x, t.hi])]
    x.strokeStyle = '#182430'
    x.lineWidth = 3
    x.setLineDash([6, 5])
    ligne(x, [h0, h1])
    x.stroke()
    x.setLineDash([])
  } else {
    const a = Q([t.x, k0])
    const b = Q([t.x, t.yExt])
    ligne(x, [a, b])
    x.stroke()
    texte(x, 'R', [(a[0] + b[0]) / 2 + 14, (a[1] + b[1]) / 2], '#182430', 26)
    if (t.sorte === 'rondelle' && t.r > 1e-9) {
      const c2 = Q([t.x, t.yInt])
      x.strokeStyle = '#2f6f8f'
      x.lineWidth = 3
      ligne(x, [a, c2])
      x.stroke()
      texte(x, 'r', [(a[0] + c2[0]) / 2 - 14, (a[1] + c2[1]) / 2], '#2f6f8f', 26, 'right')
    }
  }
}
