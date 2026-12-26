/**
 * Peinture des annotations sur canvas (mode projection), commune au tableau en direct (`Tableau.tsx`) et
 * à l'export annoté (`exportPptx.tsx`) : même rendu à l'écran, dans le PowerPoint et dans le PDF.
 * `k` = pixels du canvas par pixel logique de la diapo (1 280 × 720).
 */
import type { Arc, Courbe, ElementAnnotation, PageBlanche, Trait } from './annotations'
import { polylignesCourbe } from './equations'
import { peindreApresEquations, peindreRegions, tiretsCourbe } from './equationsPeinture'
import { peindreApresCourbes, peindreAvantCourbes, valeursCourbe } from './traceurEnrichi'
import { peindreAiresCourbes } from './aireCourbes'
import { peindreApresAnalyse, peindreAvantAnalyse } from './analysePeinture'
import { peindreApresStat, peindreAvantStat } from './statistiquePeinture'
import { peindreApresFonctions, peindreAvantFonctions } from './fonctionsPeinture'
import { GRIS_ORIGINALE, originalesGrisees } from './fonctionsOutils'
import { elementsAffiches, enregistrerFonctionsPage, estMasquee } from './appelsFonctions'
import { peindreApresLieux, peindreAvantLieux } from './lieuxPeinture'
import { courbeCachee } from './suites'
import { IDENTITE, repereVue } from './vue'
import type { Transfo } from './vue'
import { boiteForme, pointeFleche } from './posees'
import type { Forme } from './posees'
import { motifTrait, opaciteDe } from './stylesTrait'
import { estPrep } from './preparation'

/** Deux toiles de travail (fluo, stylo) pour peindre la couche du jour à part (réutilisées). */
let toiles: [CanvasRenderingContext2D | null, CanvasRenderingContext2D | null] | null = null
function toilesCouche(w: number, h: number): [CanvasRenderingContext2D | null, CanvasRenderingContext2D | null] {
  try {
    if (!toiles) toiles = [document.createElement('canvas').getContext('2d'), document.createElement('canvas').getContext('2d')]
    for (const x of toiles) {
      if (!x) continue
      if (x.canvas.width !== w) x.canvas.width = w
      if (x.canvas.height !== h) x.canvas.height = h
    }
    return toiles
  } catch {
    return [null, null]
  }
}

/** Droite (p, q) coupée aux bords de l'écran (1 280 × 720). */
function droiteEcran(p: [number, number], q: [number, number]): [number, number][] {
  const [dx, dy] = [q[0] - p[0], q[1] - p[1]]
  let t0 = -Infinity
  let t1 = Infinity
  for (const [d, v, max] of [
    [dx, p[0], 1280],
    [dy, p[1], 720],
  ] as const) {
    if (Math.abs(d) < 1e-9) continue
    const [a, b] = [-v / d, (max - v) / d]
    t0 = Math.max(t0, Math.min(a, b))
    t1 = Math.min(t1, Math.max(a, b))
  }
  if (!Number.isFinite(t0) || !Number.isFinite(t1) || t1 < t0) return [p, q]
  return [
    [p[0] + t0 * dx, p[1] + t0 * dy],
    [p[0] + t1 * dx, p[1] + t1 * dy],
  ]
}

/**
 * Traits et arcs d'une page : surligneur sur `xf` (le canvas est posé en `multiply` sur la diapo), stylo et
 * arcs du compas sur `xs` ; la gomme (`destination-out`) efface les deux. Épingles et courbes : ailleurs.
 * `t` : transformation page → écran (page « repère » zoomée, `vue.ts`) — les points suivent le graphique, les
 * épaisseurs suivent le zoom (`t.s`), une droite tracée à l'équerre reste prolongée jusqu'aux bords.
 */
export function peindreTraits(xf: CanvasRenderingContext2D, xs: CanvasRenderingContext2D, elements: ElementAnnotation[], k: number, t: Transfo = IDENTITE) {
  // « Ma préparation » (26/12/2026) : la gomme du jour n'efface que la couche du jour. Les éléments de la préparation
  // (marqués, déjà en tête de liste) sont peints d'abord ; s'il y a une gomme dans la couche du jour, cette couche est peinte
  // à part puis posée par-dessus (fluo en `multiply`, comme s'il était tracé directement). Sans gomme du jour : un seul
  // passage dans l'ordre, rendu identique à avant.
  if (elements.some((e) => estPrep(e)) && elements.some((e) => !estPrep(e) && (e.genre === undefined || e.genre === 'trait') && e.gomme)) {
    peindreTraits(xf, xs, elements.filter((e) => estPrep(e)), k, t)
    const [tf, ts] = toilesCouche(xs.canvas.width, xs.canvas.height)
    if (!tf || !ts) return
    peindreTraits(tf, ts, elements.filter((e) => !estPrep(e)), k, t)
    for (const [x, src, op] of [
      [xf, tf, 'multiply'],
      [xs, ts, 'source-over'],
    ] as const) {
      x.save()
      x.setTransform(1, 0, 0, 1, 0, 0)
      x.globalCompositeOperation = op
      x.drawImage(src.canvas, 0, 0)
      x.restore()
    }
    return
  }
  for (const x of [xf, xs]) {
    x.setTransform(1, 0, 0, 1, 0, 0)
    x.clearRect(0, 0, x.canvas.width, x.canvas.height)
    x.setTransform(k, 0, 0, k, 0, 0)
    x.lineJoin = 'round'
  }
  const ecran = ([px, py]: [number, number]): [number, number] => [px * t.zx + t.tx, py * t.zy + t.ty]
  const tracer = (x: CanvasRenderingContext2D, el: Trait | Arc) => {
    x.beginPath()
    if (el.genre === 'arc') {
      const [cx, cy] = ecran([el.cx, el.cy])
      const rx = el.r * t.zx
      const ry = (el.ry ?? el.r) * t.zy
      const tour = Math.abs(el.a1 - el.a0) >= 2 * Math.PI
      if (Math.abs(rx - ry) < 1e-6) {
        if (tour) x.arc(cx, cy, rx, 0, 2 * Math.PI)
        else x.arc(cx, cy, rx, el.a0, el.a1, el.a1 < el.a0)
      } else if (tour) x.ellipse(cx, cy, rx, ry, 0, 0, 2 * Math.PI)
      else x.ellipse(cx, cy, rx, ry, 0, el.a0, el.a1, el.a1 < el.a0)
    } else {
      let pts = el.points.map(ecran)
      if (el.droite && pts.length === 2) pts = droiteEcran(pts[0], pts[1])
      pts.forEach(([px, py], i) => (i === 0 ? x.moveTo(px, py) : x.lineTo(px, py)))
      if (pts.length === 1) x.lineTo(pts[0][0] + 0.1, pts[0][1])
    }
    x.stroke()
  }
  for (const el of elements) {
    if (el.genre === 'forme') {
      xs.globalCompositeOperation = 'source-over'
      peindreForme(xs, el, t)
      continue
    }
    if (el.genre !== undefined && el.genre !== 'trait' && el.genre !== 'arc') continue
    if (el.genre !== 'arc' && el.gomme) {
      for (const x of [xf, xs]) {
        x.globalCompositeOperation = 'destination-out'
        x.strokeStyle = '#000'
        x.lineCap = 'round'
        x.lineWidth = (el.epaisseur ?? 44) * t.s
        tracer(x, el)
      }
    } else if (el.genre !== 'arc' && el.fluo) {
      xf.globalCompositeOperation = 'multiply'
      xf.strokeStyle = el.couleur
      xf.lineCap = 'butt'
      xf.lineWidth = (el.epaisseur ?? 22) * t.s
      tracer(xf, el)
    } else {
      xs.globalCompositeOperation = 'source-over'
      xs.strokeStyle = el.couleur
      xs.lineCap = 'round'
      xs.lineWidth = (el.epaisseur ?? 5) * t.s
      tracer(xs, el)
    }
  }
  xf.globalCompositeOperation = 'source-over'
  xs.globalCompositeOperation = 'source-over'
}

/** Forme posée (planche 5) : trait droit, flèche, rectangle, ellipse — couleur et épaisseur du stylo, épaisseur qui suit le
 * zoom comme les traits (`t.s`). Coordonnées de la PAGE ramenées à l'écran par `t`. Choix du 15/12/2026 (`stylesTrait.ts`),
 * facultatifs : style du trait (absent = continu ; la pointe d'une flèche reste pleine) et, pour le rectangle et l'ellipse,
 * remplissage translucide SOUS le bord (absent = aucun : la forme d'avant). */
export function peindreForme(x: CanvasRenderingContext2D, f: Forme, t: Transfo = IDENTITE) {
  const e = ([px, py]: [number, number]): [number, number] => [px * t.zx + t.tx, py * t.zy + t.ty]
  const [x0, y0] = e([f.x0, f.y0])
  const [x1, y1] = e([f.x1, f.y1])
  const ep = f.epaisseur * t.s
  x.save()
  x.strokeStyle = f.couleur
  x.fillStyle = f.couleur
  x.lineWidth = ep
  x.lineCap = 'round'
  x.lineJoin = 'round'
  const motif = motifTrait(f.trait, ep)
  x.setLineDash(motif)
  x.beginPath()
  if (f.forme === 'rectangle' || f.forme === 'ellipse') {
    const b = boiteForme({ x0, y0, x1, y1 })
    if (f.forme === 'rectangle') x.rect(b.x, b.y, b.w, b.h)
    else x.ellipse(b.x + b.w / 2, b.y + b.h / 2, Math.max(0.5, b.w / 2), Math.max(0.5, b.h / 2), 0, 0, 2 * Math.PI)
    if (f.remplissage) {
      x.fillStyle = f.remplissage
      x.globalAlpha = opaciteDe(f.opacite)
      x.fill()
      x.globalAlpha = 1
    }
    x.stroke()
  } else {
    x.moveTo(x0, y0)
    x.lineTo(x1, y1)
    x.stroke()
    if (f.forme === 'fleche') {
      // Pointe pleine (triangle) : nette à toute épaisseur, le trait s'arrête à sa base — toujours en trait continu.
      x.setLineDash([])
      const [g, d] = pointeFleche({ x0, y0, x1, y1 }, ep)
      x.beginPath()
      x.moveTo(x1, y1)
      x.lineTo(g[0], g[1])
      x.lineTo(d[0], d[1])
      x.closePath()
      x.fill()
      x.stroke()
    }
  }
  x.restore()
}

/** Courbes du traceur (page « repère ») : recalculées pour la vue (nettes à tout zoom), épaisseur du stylo, coupées aux
 * discontinuités, rien hors du cadre. `elements` (traceur enrichi, 28/11/2026) : aires et famille dessous, tangentes,
 * vecteurs et points dessus ; paramètres à leur valeur du moment (animation comprise). */
export function peindreCourbes(x: CanvasRenderingContext2D, courbes: Courbe[], page: PageBlanche | null, k: number, elements: ElementAnnotation[] = []) {
  x.setTransform(1, 0, 0, 1, 0, 0)
  x.clearRect(0, 0, x.canvas.width, x.canvas.height)
  if (!page || page.fond !== 'repere') return
  x.setTransform(k, 0, 0, k, 0, 0)
  x.save()
  x.beginPath()
  x.rect(0, 0, 1280, 720)
  x.clip()
  x.lineJoin = 'round'
  x.lineCap = 'round'
  const maintenant = Date.now()
  const r = repereVue(page)
  // Ajouts au lot 3 (11/12/2026, `appelsFonctions.ts`) : fonctions de la page retenues (une fonction peut en appeler une autre, même
  // cachée) ; puis ce qui s'appuie sur une courbe cachée n'est pas dessiné.
  enregistrerFonctionsPage(elements)
  elements = elementsAffiches(elements)
  // Régions (inéquations, planche 2 de « projection 2 ») tout en dessous : on voit le quadrillage au travers.
  // Tableau de valeurs « courbe cachée au début » (planche 3) : la courbe n'est pas dessinée.
  courbes = courbes.filter((c) => !courbeCachee(elements, c.id) && !estMasquee(c))
  peindreRegions(x, courbes, page, maintenant)
  peindreAvantLieux(x, elements, page, maintenant)
  peindreAvantCourbes(x, elements, courbes, page, maintenant, (c, v) => polylignesCourbe(c, page.angle, r, v))
  // Aires entre deux courbes et zones touchées (03/12/2026) : elles aussi SOUS les courbes et le stylo.
  peindreAiresCourbes(x, elements, page, maintenant)
  // Lot 1 du 11/12/2026 (`analysePeinture.ts`) : asymptotes, rectangles, solution sur l'axe — sous les courbes.
  peindreAvantAnalyse(x, elements, courbes, page, maintenant)
  // Lot 2 du 11/12/2026 (`statistiquePeinture.ts`) : barres de la binomiale, aire sous la cloche, repères μ ± kσ.
  peindreAvantStat(x, elements, page, maintenant)
  // Lot 3 du 11/12/2026 (`fonctionsPeinture.ts`) : axe de la symétrie, droite y = x, chemin [0 ; x] du cercle — sous les courbes.
  peindreAvantFonctions(x, elements, page, maintenant)
  // Originale d'une transformée : en gris, en tirets (la transformée prend sa couleur).
  const grises = originalesGrisees(elements)
  for (const c of courbes) {
    const polylignes = polylignesCourbe(c, page.angle, r, valeursCourbe(c, maintenant))
    const grise = grises.has(c.id)
    x.strokeStyle = grise ? GRIS_ORIGINALE : c.couleur
    x.lineWidth = c.epaisseur
    x.setLineDash(grise ? [14, 9] : tiretsCourbe(c))
    for (const l of polylignes) {
      x.beginPath()
      l.forEach(([px, py], i) => (i === 0 ? x.moveTo(px, py) : x.lineTo(px, py)))
      x.stroke()
    }
    x.setLineDash([])
  }
  peindreApresEquations(x, courbes, page, maintenant)
  peindreApresCourbes(x, elements, courbes, page, maintenant)
  // Sécante et tangente limite, dérivée qui se dessine, crochets de la solution : au-dessus des courbes.
  peindreApresAnalyse(x, elements, courbes, page, maintenant)
  // Cloche, normale superposée, nuage de points, droites d'ajustement, points moyens, valeur estimée.
  peindreApresStat(x, elements, page, maintenant)
  // Transformées, réciproques, fonctions par morceaux, cercle et sinusoïde.
  peindreApresFonctions(x, elements, page, maintenant)
  peindreApresLieux(x, elements, courbes, page, maintenant)
  x.restore()
}
