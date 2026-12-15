/**
 * Dessin (canvas des courbes, sous le surligneur et le stylo) des outils du lot 3 du traceur 2D (11/12/2026, `fonctionsOutils.ts`) :
 * transformée d'une courbe (l'originale passe en gris dans `peindreCourbes`), flèche du point caractéristique vers son image ;
 * réciproque (droite y = x en tirets, f⁻¹, M et M′ reliés) ; fonction par morceaux (chaque intervalle à part, points pleins / creux) ;
 * cercle trigonométrique et sinusoïde qui se déroule. Même dessin à l'écran, sur l'écran de la classe et à l'export ; recalculé à
 * chaque image pendant une animation (valeurs calculées d'après `debut`).
 */
import type { ElementAnnotation, PageBlanche } from './annotations'
import { depuisPxY, versPxX, versPxY, xMax, xMin } from './traceur'
import type { Polyligne } from './traceur'
import { repereVue } from './vue'
import {
  angleCercle,
  calculerReciproque,
  calculerTransformee,
  cercleSinusLisible,
  COULEUR_ANGLE,
  COULEUR_DIAGONALE,
  COULEUR_FLECHE,
  COULEUR_LIAISON,
  COULEUR_SINUS,
  COULEUR_VALEUR,
  geometrieCercle,
  graduationsRadians,
  lectureMemorisee,
  parMorceauxLisible,
  pointsMorceaux,
  polylignesMorceaux,
  polylignesReciproque,
  reciproqueLisible,
  transformeeLisible,
  valeurTrigo,
} from './fonctionsOutils'
import type { CercleSinus } from './fonctionsOutils'
import { echantillonner } from './traceur'
import { motifTrait } from './stylesTrait'

type Ctx = CanvasRenderingContext2D
type R = ReturnType<typeof repereVue>
const PY = (y: number, r: R) => Math.max(-4000, Math.min(4720, versPxY(y, r)))

function lignes(x: Ctx, pl: Polyligne[]) {
  for (const l of pl) {
    x.beginPath()
    l.forEach(([px, py], i) => (i === 0 ? x.moveTo(px, py) : x.lineTo(px, py)))
    x.stroke()
  }
}

function rond(x: Ctx, px: number, py: number, rayon: number, fond: string, bord: string, ep = 3.5) {
  x.beginPath()
  x.arc(px, py, rayon, 0, 2 * Math.PI)
  x.fillStyle = fond
  x.fill()
  x.lineWidth = ep
  x.strokeStyle = bord
  x.stroke()
}

/** Flèche pleine de (x0 ; y0) à (x1 ; y1) (px), pointe qui s'arrête `recul` px avant l'arrivée (le rond du point). */
function fleche(x: Ctx, x0: number, y0: number, x1: number, y1: number, couleur: string, recul = 10, ep = 4) {
  const d = Math.hypot(x1 - x0, y1 - y0)
  if (d < recul + 14) return
  const [ux, uy] = [(x1 - x0) / d, (y1 - y0) / d]
  const [bx, by] = [x1 - ux * recul, y1 - uy * recul]
  const t = 18
  const l = 8
  x.save()
  x.strokeStyle = couleur
  x.fillStyle = couleur
  x.lineWidth = ep
  x.setLineDash([])
  x.beginPath()
  x.moveTo(x0, y0)
  x.lineTo(bx - ux * t * 0.8, by - uy * t * 0.8)
  x.stroke()
  x.beginPath()
  x.moveTo(bx, by)
  x.lineTo(bx - ux * t - uy * l, by - uy * t + ux * l)
  x.lineTo(bx - ux * t + uy * l, by - uy * t - ux * l)
  x.closePath()
  x.fill()
  x.restore()
}

/** Petit carré d'angle droit en (px ; py), côtés selon les directions u et v (px, unitaires). */
function angleDroit(x: Ctx, px: number, py: number, u: [number, number], v: [number, number], couleur: string, c = 12) {
  x.save()
  x.strokeStyle = couleur
  x.lineWidth = 2.5
  x.setLineDash([])
  x.beginPath()
  x.moveTo(px + u[0] * c, py + u[1] * c)
  x.lineTo(px + u[0] * c + v[0] * c, py + u[1] * c + v[1] * c)
  x.lineTo(px + v[0] * c, py + v[1] * c)
  x.stroke()
  x.restore()
}

/** Sous les courbes : axe de la symétrie, droite y = x, partie gardée de f (restriction), segment [0 ; x] de l'axe. */
export function peindreAvantFonctions(x: Ctx, elements: ElementAnnotation[], page: PageBlanche, maintenant = Date.now()) {
  const r = repereVue(page)
  for (const e of elements) {
    if (transformeeLisible(e) && (e.transformation === 'symetrieX' || e.transformation === 'symetrieY')) {
      // L'axe de la symétrie, souligné en tirets orangés.
      x.save()
      x.strokeStyle = COULEUR_FLECHE
      x.globalAlpha = 0.7
      x.lineWidth = 3
      x.setLineDash([16, 10])
      x.beginPath()
      if (e.transformation === 'symetrieX') {
        const py = versPxY(0, r)
        x.moveTo(0, py)
        x.lineTo(1280, py)
      } else {
        const px = versPxX(0, r)
        x.moveTo(px, 0)
        x.lineTo(px, 720)
      }
      x.stroke()
      x.restore()
    } else if (reciproqueLisible(e)) {
      // Droite y = x en tirets, sur toute la vue.
      const [a, b] = [Math.max(xMin(r), depuisPxY(720, r)), Math.min(xMax(r), depuisPxY(0, r))]
      if (b > a) {
        x.save()
        x.strokeStyle = COULEUR_DIAGONALE
        x.lineWidth = 2.5
        x.setLineDash([14, 10])
        x.beginPath()
        x.moveTo(versPxX(a, r), versPxY(a, r))
        x.lineTo(versPxX(b, r), versPxY(b, r))
        x.stroke()
        x.restore()
      }
      const res = calculerReciproque(e, elements, page, maintenant)
      if (res.ok && ((e.de ?? '').trim() || (e.jusqua ?? '').trim())) {
        // Restriction tapée : la partie gardée de f, soulignée.
        x.save()
        x.strokeStyle = res.originale.couleur
        x.globalAlpha = 0.22
        x.lineWidth = res.originale.epaisseur + 12
        x.setLineDash([])
        for (const m of res.bij.morceaux) lignes(x, echantillonner((t) => (t >= m.u && t <= m.v ? res.f(t) : NaN), r))
        x.restore()
      }
    } else if (cercleSinusLisible(e)) {
      const t = angleCercle(e, maintenant)
      const y0 = versPxY(0, r)
      x.save()
      // Le chemin parcouru sur l'axe des x (même longueur que l'arc) dans la couleur de l'angle.
      x.strokeStyle = COULEUR_ANGLE
      x.globalAlpha = 0.55
      x.lineWidth = 9
      x.lineCap = 'butt'
      x.beginPath()
      x.moveTo(versPxX(0, r), y0)
      x.lineTo(versPxX(t, r), y0)
      x.stroke()
      x.restore()
    }
  }
}

/** Au-dessus des courbes : transformées et flèches, réciproques, fonctions par morceaux, cercle et sinusoïde. */
export function peindreApresFonctions(x: Ctx, elements: ElementAnnotation[], page: PageBlanche, maintenant = Date.now()) {
  const r = repereVue(page)
  for (const e of elements) {
    if (transformeeLisible(e)) {
      const res = calculerTransformee(e, elements, page, maintenant)
      if (!res.ok) continue
      x.save()
      x.strokeStyle = e.couleur
      x.lineWidth = res.originale.epaisseur
      x.setLineDash([])
      lignes(x, echantillonner(res.g, r))
      const [px, py] = [versPxX(res.P[0], r), PY(res.P[1], r)]
      const [qx, qy] = [versPxX(res.Q[0], r), PY(res.Q[1], r)]
      const memePoint = Math.hypot(qx - px, qy - py) < 3
      if (!memePoint) {
        if (e.transformation === 'symetrieX' || e.transformation === 'symetrieY') {
          // Flèche perpendiculaire à l'axe, marque d'angle droit là où elle le traverse.
          fleche(x, px, py, qx, qy, COULEUR_FLECHE, 11)
          const [ax, ay] = e.transformation === 'symetrieX' ? [px, versPxY(0, r)] : [versPxX(0, r), py]
          const d = Math.hypot(qx - px, qy - py)
          const u: [number, number] = [(qx - px) / d, (qy - py) / d]
          angleDroit(x, ax, ay, [-u[0], -u[1]], [u[1], -u[0]], COULEUR_FLECHE)
        } else fleche(x, px, py, qx, qy, COULEUR_FLECHE, 11)
      }
      rond(x, px, py, 9, '#fff', '#6b757e')
      rond(x, qx, qy, 9, '#fff', e.couleur)
      x.restore()
    } else if (reciproqueLisible(e)) {
      const res = calculerReciproque(e, elements, page, maintenant)
      if (!res.ok) continue
      x.save()
      x.strokeStyle = e.couleur
      x.lineWidth = res.originale.epaisseur
      x.setLineDash([])
      lignes(x, polylignesReciproque(res.f, res.bij.morceaux, r))
      // M et M′ reliés par un segment perpendiculaire à y = x (marque d'angle droit au milieu, sur la droite).
      const [mx, my] = [versPxX(res.M[0], r), PY(res.M[1], r)]
      const [nx, ny] = [versPxX(res.Mp[0], r), PY(res.Mp[1], r)]
      const d = Math.hypot(nx - mx, ny - my)
      if (d > 6) {
        x.strokeStyle = COULEUR_DIAGONALE
        x.lineWidth = 3
        x.setLineDash([8, 7])
        x.beginPath()
        x.moveTo(mx, my)
        x.lineTo(nx, ny)
        x.stroke()
        const h = (res.M[0] + res.M[1]) / 2
        const [hx, hy] = [versPxX(h, r), versPxY(h, r)]
        const u: [number, number] = [(nx - mx) / d, (ny - my) / d]
        const dd = Math.hypot(versPxX(1, r) - versPxX(0, r), versPxY(1, r) - versPxY(0, r))
        const w: [number, number] = [(versPxX(1, r) - versPxX(0, r)) / dd, (versPxY(1, r) - versPxY(0, r)) / dd]
        angleDroit(x, hx, hy, u, w, COULEUR_DIAGONALE, 11)
      }
      rond(x, mx, my, 9, '#fff', res.originale.couleur)
      rond(x, nx, ny, 9, '#fff', e.couleur)
      x.restore()
    } else if (parMorceauxLisible(e)) {
      const l = lectureMemorisee(e, page.angle)
      if (!l.ok) continue
      x.save()
      x.strokeStyle = e.couleur
      x.lineWidth = e.epaisseur
      // Style du trait choisi (15/12/2026) : absent = continu ; les points pleins / creux aux bornes restent pleins.
      if (e.trait) x.lineCap = 'round'
      x.setLineDash(motifTrait(e.trait, e.epaisseur))
      lignes(x, polylignesMorceaux(e, page))
      x.setLineDash([])
      // Points creux d'abord, pleins ensuite : à un raccord continu, le plein recouvre le creux.
      const pts = pointsMorceaux(l.morceaux).map((p) => ({ ...p, px: versPxX(p.x, r), py: versPxY(p.y, r) })).filter((p) => p.px > -20 && p.px < 1300 && p.py > -20 && p.py < 740)
      for (const p of pts) if (!p.plein) rond(x, p.px, p.py, 8, '#fff', e.couleur, 3.5)
      for (const p of pts) if (p.plein) rond(x, p.px, p.py, 8, e.couleur, e.couleur, 3.5)
      x.restore()
    } else if (cercleSinusLisible(e)) {
      peindreCercle(x, e, r, maintenant)
    }
  }
}

function peindreCercle(x: Ctx, e: CercleSinus, r: R, maintenant: number) {
  const t = angleCercle(e, maintenant)
  const G = geometrieCercle(e, t)
  const [cx, cy] = [versPxX(e.centre, r), versPxY(0, r)]
  const [rx, ry] = [Math.abs(versPxX(e.centre + 1, r) - cx), Math.abs(versPxY(1, r) - cy)]
  const px = (p: [number, number]): [number, number] => [versPxX(p[0], r), versPxY(p[1], r)]
  x.save()
  x.setLineDash([])
  // Cercle trigonométrique et ses deux diamètres (axes du cercle).
  x.strokeStyle = '#33434f'
  x.lineWidth = 3
  x.beginPath()
  x.ellipse(cx, cy, rx, ry, 0, 0, 2 * Math.PI)
  x.stroke()
  x.strokeStyle = '#8a949c'
  x.lineWidth = 1.5
  x.beginPath()
  x.moveTo(cx - rx - 14, cy)
  x.lineTo(cx + rx + 14, cy)
  x.moveTo(cx, cy - ry - 14)
  x.lineTo(cx, cy + ry + 14)
  x.stroke()
  // Arc parcouru sur le cercle (de 0 à x) et angle orienté près du centre (une spirale qui s'élargit à chaque tour).
  x.strokeStyle = COULEUR_ANGLE
  x.lineWidth = 7
  x.lineCap = 'round'
  x.beginPath()
  x.ellipse(cx, cy, rx, ry, 0, 0, -Math.min(t, 2 * Math.PI - 1e-6), true)
  if (t > 1e-6) x.stroke()
  if (t > 0.05) {
    x.lineWidth = 3
    x.beginPath()
    const pas = Math.max(8, Math.ceil(t * 24))
    let fin: [number, number] = [cx, cy]
    let avant: [number, number] = [cx, cy]
    for (let i = 0; i <= pas; i++) {
      const th = (t * i) / pas
      const k = 0.26 + (0.07 * th) / (2 * Math.PI)
      const p: [number, number] = [cx + rx * k * Math.cos(th), cy - ry * k * Math.sin(th)]
      if (i === 0) x.moveTo(p[0], p[1])
      else x.lineTo(p[0], p[1])
      avant = fin
      fin = p
    }
    x.stroke()
    // Pointe de l'angle orienté.
    const [dx, dy] = [fin[0] - avant[0], fin[1] - avant[1]]
    const d = Math.hypot(dx, dy) || 1
    const [ux, uy] = [dx / d, dy / d]
    x.fillStyle = COULEUR_ANGLE
    x.beginPath()
    x.moveTo(fin[0] + ux * 6, fin[1] + uy * 6)
    x.lineTo(fin[0] - ux * 8 - uy * 6, fin[1] - uy * 8 + ux * 6)
    x.lineTo(fin[0] - ux * 8 + uy * 6, fin[1] - uy * 8 - ux * 6)
    x.closePath()
    x.fill()
  }
  // Rayon jusqu'au point P.
  const P = px(G.P)
  x.strokeStyle = COULEUR_ANGLE
  x.lineWidth = 3
  x.beginPath()
  x.moveTo(cx, cy)
  x.lineTo(P[0], P[1])
  x.stroke()
  // Graduations en radians sur l'axe des x.
  x.strokeStyle = COULEUR_ANGLE
  x.lineWidth = 3
  for (const g of graduationsRadians(e.fin)) {
    const gx = versPxX(g.x, r)
    x.beginPath()
    x.moveTo(gx, cy - 9)
    x.lineTo(gx, cy + 9)
    x.stroke()
  }
  // La courbe se déroule de 0 à x.
  x.strokeStyle = COULEUR_SINUS
  x.lineWidth = 5
  x.beginPath()
  const n = Math.max(2, Math.ceil(t * 60))
  for (let i = 0; i <= n; i++) {
    const s = (t * i) / n
    const p = px([s, valeurTrigo(e.fonction, s)])
    if (i === 0) x.moveTo(p[0], p[1])
    else x.lineTo(p[0], p[1])
  }
  if (t > 1e-6) x.stroke()
  // Valeur (rouge) : sur le cercle et sous la courbe, même longueur.
  const [s0, s1] = [px(G.segment[0]), px(G.segment[1])]
  const Q = px(G.Q)
  x.strokeStyle = COULEUR_VALEUR
  x.lineWidth = 5
  x.lineCap = 'butt'
  x.beginPath()
  x.moveTo(s0[0], s0[1])
  x.lineTo(s1[0], s1[1])
  x.moveTo(Q[0], cy)
  x.lineTo(Q[0], Q[1])
  x.stroke()
  // Liaison en pointillé (cos : report du pied sur le diamètre vertical par un quart de cercle, puis l'horizontale).
  x.strokeStyle = COULEUR_LIAISON
  x.lineWidth = 2.5
  x.lineCap = 'round'
  x.setLineDash([4, 7])
  if (G.report) {
    const c = Math.cos(t)
    const th0 = c >= 0 ? 0 : Math.PI
    if (Math.abs(c) > 1e-3) {
      x.beginPath()
      x.ellipse(cx, cy, rx * Math.abs(c), ry * Math.abs(c), 0, -th0, -(th0 + Math.PI / 2), true)
      x.stroke()
    }
  }
  const [l0, l1] = [px(G.liaison[0]), px(G.liaison[1])]
  x.beginPath()
  x.moveTo(l0[0], l0[1])
  x.lineTo(l1[0], l1[1])
  x.stroke()
  x.setLineDash([])
  rond(x, P[0], P[1], 9, '#fff', COULEUR_ANGLE)
  rond(x, Q[0], Q[1], 9, '#fff', COULEUR_SINUS)
  x.restore()
}
