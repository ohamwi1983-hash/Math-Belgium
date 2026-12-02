/* ================================================================
 * <tangente-cercle-widget> — atelier « La tangente lue sur le cercle »
 * (5e (6h), « Fonctions trigonométriques », point « La fonction
 * tangente » ; manuel : exploration 8, fig. 12).
 * Le point M(cos x ; sin x) tourne sur le cercle trigonométrique. La
 * droite (OM) coupe la tangente au cercle en A(1 ; 0) au point
 * T(1 ; tan x) : l'ordonnée de T est tan x. Une ligne horizontale reporte
 * cette ordonnée sur le graphique de y = tan x, À LA MÊME ÉCHELLE (une
 * unité verticale = le rayon du cercle). Quand (OM) est verticale
 * (x = ±π⁄2), elle ne coupe plus la tangente : asymptote. Option M′
 * (x + π) : même droite, même T, donc tan(x + π) = tan x (période π).
 * x de −π à π par pas de π⁄24 (7,5°), au curseur, aux boutons − / +,
 * au clavier, ou en glissant M sur le cercle (souris, doigt) ou le point
 * du graphique. Fenêtre FIXE : y de −3 à 3, x de −π à π.
 * Web Component (Shadow DOM).
 * ================================================================ */
import { styleKatex, tex, texNombre, CSS_BASE } from './katex-shadow.js'
import { curseurHTML, majCurseur, borner } from './variables-aleatoires-commun.js'
import { CSS_LIEUX } from './lieux-geometriques-commun.js'
import { CSS_STAT, el, texte } from './statistique-deux-variables-commun.js'
import { insecables } from './nombres-reels-suites-commun.js'

var PI = Math.PI
var KMAX = 24 // x = kπ/24, k de −24 à 24
var U = 38 // px par unité : rayon du cercle ET unité verticale du graphique
var YMAX = 3 // fenêtre verticale [−3 ; 3]
var MH = 24, MB = 30 // marges haut / bas
var H = MH + 2 * YMAX * U + MB
var CY = MH + YMAX * U // ordonnée 0 (cercle et graphique)
var OX = 62 // centre O du cercle
var AX = OX + U // abscisse de la tangente (x = 1)
var UX = 34 // px par unité horizontale du graphique
var GX0 = AX + 50, GX1 = GX0 + 2 * PI * UX // graphique : x de −π à π
var GY0 = (GX0 + GX1) / 2 // abscisse x = 0 du graphique
var L = GX1 + 24
var DEFAUT = 6 // π/4

function pgcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var r = a % b; a = b; b = r } return a || 1 }
/** kπ/24 en LaTeX. */
function texX(k) {
  if (k === 0) return '0'
  var g = pgcd(k, 24), p = k / g, q = 24 / g, ap = Math.abs(p)
  var num = (ap === 1 ? '' : String(ap)) + '\\pi'
  return (p < 0 ? '-' : '') + (q === 1 ? num : '\\dfrac{' + num + '}{' + q + '}')
}
/** kπ/24 en texte (étiquettes SVG, aria) : « 3π⁄4 » avec la barre de fraction U+2044. */
function txtX(k) {
  if (k === 0) return '0'
  var g = pgcd(k, 24), p = k / g, q = 24 / g, ap = Math.abs(p)
  var num = (ap === 1 ? '' : String(ap)) + 'π'
  return (p < 0 ? '−' : '') + (q === 1 ? num : num + '⁄' + q)
}
/** kπ/24 en mots (aria-valuetext). */
function motsX(k) {
  if (k === 0) return '0'
  var g = pgcd(k, 24), p = k / g, q = 24 / g, ap = Math.abs(p)
  var t = (p < 0 ? 'moins ' : '') + (ap === 1 ? '' : ap + ' ') + 'pi'
  return q === 1 ? t : t + ' sur ' + q
}
function degres(k) { var d = 7.5 * k; return (d < 0 ? '−' : '') + String(Math.abs(d)).replace('.', ',') + '°' }
function txt(x, d) {
  var f = Math.pow(10, d), v = Math.round(x * f) / f
  if (Math.abs(v) < 1e-12) v = 0
  var s = v.toFixed(d)
  if (s.indexOf('.') >= 0) s = s.replace(/0+$/, '').replace(/\.$/, '')
  return s.replace('.', ',').replace('-', '−')
}

/* Valeurs exactes. tan(kπ/24) pour k pair (multiples de π/12) ; cos et sin pour les multiples de π/6 et π/4. */
var TAN12 = ['0', '2-\\sqrt{3}', '\\dfrac{\\sqrt{3}}{3}', '1', '\\sqrt{3}', '2+\\sqrt{3}', null]
function tanExact(k) {
  if (k % 2 !== 0) return null
  var m = ((k / 2) % 12 + 12) % 12 // tan est de période π = 12 pas de π/12
  if (m === 6) return null
  if (m <= 5) return TAN12[m]
  var e = TAN12[12 - m]
  return e.indexOf('+') >= 0 || e.indexOf('-') >= 0 ? '-(' + e + ')' : '-' + e
}
var EXACTS = [[0, '0'], [0.5, '\\dfrac{1}{2}'], [Math.SQRT2 / 2, '\\dfrac{\\sqrt{2}}{2}'], [Math.sqrt(3) / 2, '\\dfrac{\\sqrt{3}}{2}'], [1, '1']]
function trigExact(v, k) {
  if (k % 4 !== 0 && k % 6 !== 0) return null
  for (var i = 0; i < EXACTS.length; i++) if (Math.abs(Math.abs(v) - EXACTS[i][0]) < 1e-9) return (v < 0 && EXACTS[i][0] !== 0 ? '-' : '') + EXACTS[i][1]
  return null
}
function cosK(k) { var v = Math.cos(k * PI / 24); return Math.abs(v) < 1e-12 ? 0 : v }
function sinK(k) { var v = Math.sin(k * PI / 24); return Math.abs(v) < 1e-12 ? 0 : v }

/** Nom d'un point du cercle : dehors, sauf près de la tangente (à droite), où il passe à l'intérieur. */
function etiquettePoint(svg, c, s, nom, cls) {
  if (c > 0.45) texte(svg, cx(c) - 9, py(s) + (s >= 0 ? -7 : 16), nom, cls, 'end')
  else texte(svg, OX + c * (U + 14), CY - s * (U + 14) + 4, nom, cls, 'middle')
}

/* Repères */
function cx(x) { return OX + x * U } // cercle : abscisse
function py(y) { return CY - y * U } // ordonnée commune
function gx(x) { return GY0 + x * UX } // graphique : abscisse

var TEMPLATE = document.createElement('template')
TEMPLATE.innerHTML =
  '<style>' + CSS_BASE + CSS_LIEUX + CSS_STAT +
  '.figure svg{max-width:560px;}' +
  '.cercle{fill:none;stroke:var(--ink-soft,#51626f);stroke-width:1.5;}' +
  '.tangente{stroke:var(--sky,#2f6fb0);stroke-width:1.6;}' +
  '.rayon{stroke:var(--accent,#b65c1f);stroke-width:2.4;}' +
  '.droite-om{stroke:var(--plan,#5b4ea3);stroke-width:1.6;stroke-dasharray:6 4;fill:none;}' +
  '.droite-om.verticale{stroke-width:2.2;}' +
  '.at{stroke:var(--rose,#b23a7a);stroke-width:5;stroke-linecap:butt;}' +
  '.report{stroke:var(--rose,#b23a7a);stroke-width:1.3;stroke-dasharray:3 3;}' +
  '.report-mp{stroke:var(--good,#2f7a4f);stroke-width:1.3;stroke-dasharray:3 3;}' +
  '.projection{stroke:var(--ink-soft,#51626f);stroke-width:1.1;stroke-dasharray:3 3;}' +
  '.courbe-fond{fill:none;stroke:var(--ink-faint,#9aa7b1);stroke-width:1.5;opacity:0.7;}' +
  '.courbe{fill:none;stroke:var(--rose,#b23a7a);stroke-width:2.6;stroke-linejoin:round;}' +
  '.asymptote{stroke:var(--ink-soft,#51626f);stroke-width:1.1;stroke-dasharray:5 4;}' +
  '.asymptote.active{stroke:var(--plan,#5b4ea3);stroke-width:2.4;stroke-dasharray:7 4;}' +
  '.pt-m{fill:var(--accent,#b65c1f);stroke:var(--surface,#fff);stroke-width:1.5;}' +
  '.pt-mp{fill:var(--good,#2f7a4f);stroke:var(--surface,#fff);stroke-width:1.5;}' +
  '.pt-t{fill:var(--rose,#b23a7a);stroke:var(--surface,#fff);stroke-width:1.5;}' +
  '.pt-o{fill:var(--ink,#182430);}' +
  '.fleche-rose{fill:var(--rose,#b23a7a);}' +

  '.prise-m{fill:transparent;cursor:grab;}' +
  '.boutons{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:0 0 10px;}' +
  // hauteur fixe : la figure, juste dessous, ne bouge jamais sous le doigt quand la formule change de hauteur
  '.valeur-tan{font-size:1.05rem;min-height:58px;display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:0 6px;margin-bottom:6px;}' +
  '</style>' +
  '<p class="consigne">Fais tourner M sur le cercle (glisse-le, ou utilise le curseur). La droite (OM) coupe la tangente en T : son ordonnée est tan x.</p>' +
  '<p class="formule valeur-tan" id="valeur" aria-live="polite"></p>' +
  '<div class="figure"><svg id="svg" class="glisser" viewBox="0 0 ' + L.toFixed(0) + ' ' + H + '" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Cercle trigonométrique et graphique de la fonction tangente"></svg></div>' +
  '<div class="reglages">' + curseurHTML('x', 'Angle x', -KMAX, KMAX, 1) + '</div>' +
  '<div class="boutons"><button class="btn" id="mp" aria-pressed="false">Montrer M′ (x + π)</button>' +
  '<button class="btn" id="reset">Réinitialiser</button></div>' +
  '<div class="panneau" id="infos" aria-live="polite"></div>'

class TangenteCercleWidget extends HTMLElement {
  constructor() {
    super()
    var sh = this.attachShadow({ mode: 'open' })
    sh.appendChild(styleKatex())
    sh.appendChild(TEMPLATE.content.cloneNode(true))
    this._sh = sh
    this._k = DEFAUT
    this._mp = false
  }

  connectedCallback() {
    if (this._monte) return
    this._monte = true
    var self = this, sh = this._sh, svg = sh.getElementById('svg')
    function regler(k) { k = borner(Math.round(k), -KMAX, KMAX); if (k !== self._k) { self._k = k; self._rendre() } }
    sh.getElementById('x').addEventListener('input', function (e) { regler(parseFloat(e.target.value)) })
    sh.getElementById('x-moins').addEventListener('click', function () { regler(self._k - 1) })
    sh.getElementById('x-plus').addEventListener('click', function () { regler(self._k + 1) })
    sh.getElementById('mp').addEventListener('click', function () { self._mp = !self._mp; self._rendre() })
    sh.getElementById('reset').addEventListener('click', function () { self._k = DEFAUT; self._mp = false; self._rendre() })
    // Glisser : sur le cercle, l'angle du pointeur ; sur le graphique, l'abscisse.
    var prise = null
    // Rectangle affiché + viewBox (et non getScreenCTM, faux sous le `zoom` CSS de la figure épinglée).
    function local(e) {
      var r = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal
      if (!r.width || !r.height) return null
      return { x: vb.x + (e.clientX - r.left) * vb.width / r.width, y: vb.y + (e.clientY - r.top) * vb.height / r.height }
    }
    function kDepuis(q, zone) {
      if (zone === 'cercle') {
        var dx = q.x - OX, dy = CY - q.y
        if (Math.hypot(dx, dy) < 4) return null
        return Math.round(Math.atan2(dy, dx) / (PI / 24))
      }
      return Math.round(((q.x - GY0) / UX) / (PI / 24))
    }
    svg.addEventListener('pointerdown', function (e) {
      var q = local(e)
      if (!q) return
      var zone = q.x < (AX + GX0) / 2 ? 'cercle' : 'graphe'
      if (zone === 'cercle' && Math.hypot(q.x - OX, q.y - CY) > U + 30) return
      if (zone === 'graphe' && (q.x < GX0 - 14 || q.x > GX1 + 14)) return
      var k = kDepuis(q, zone)
      if (k === null) return
      e.preventDefault()
      prise = zone
      try { svg.setPointerCapture(e.pointerId) } catch (err) { /* rien */ }
      regler(k)
    })
    svg.addEventListener('pointermove', function (e) {
      if (!prise) return
      e.preventDefault()
      var q = local(e)
      if (!q) return
      var k = kDepuis(q, prise)
      if (k !== null) regler(k)
    })
    function fin(e) { if (!prise) return; prise = null; try { svg.releasePointerCapture(e.pointerId) } catch (err) { /* rien */ } }
    svg.addEventListener('pointerup', fin)
    svg.addEventListener('pointercancel', fin)
    this._rendre()
  }

  _rendre() {
    this._dessiner()
    insecables(this._sh)
  }

  _dessiner() {
    var sh = this._sh, k = this._k, mp = this._mp
    var c = cosK(k), s = sinK(k), definie = Math.abs(c) > 1e-9, t = definie ? s / c : NaN
    majCurseur(sh, 'x', k, 'x=' + texX(k))
    sh.getElementById('x').setAttribute('aria-valuetext', 'x égale ' + motsX(k))
    sh.getElementById('mp').setAttribute('aria-pressed', String(mp))

    var svg = sh.getElementById('svg')
    svg.innerHTML = ''
    var defs = el('defs', {}, svg)
    var mk = el('marker', { id: 'fleche', markerWidth: '8', markerHeight: '8', refX: '6', refY: '4', orient: 'auto' }, defs)
    el('path', { d: 'M0,0 L8,4 L0,8 Z', class: 'fleche-axe' }, mk)
    var clip = el('clipPath', { id: 'cadre-g' }, defs)
    el('rect', { x: (GX0 - 2).toFixed(1), y: MH - 6, width: (GX1 - GX0 + 4).toFixed(1), height: 2 * YMAX * U + 12 }, clip)
    var clipC = el('clipPath', { id: 'cadre-c' }, defs)
    el('rect', { x: 4, y: MH - 6, width: (GX0 - 18).toFixed(1), height: 2 * YMAX * U + 12 }, clipC)

    // ---------- Cercle ----------
    el('line', { x1: cx(-1.35).toFixed(1), y1: CY, x2: (AX + 22).toFixed(1), y2: CY, class: 'axe', 'marker-end': 'url(#fleche)' }, svg)
    el('line', { x1: OX, y1: py(-1.35).toFixed(1), x2: OX, y2: py(1.45).toFixed(1), class: 'axe', 'marker-end': 'url(#fleche)' }, svg)
    el('circle', { cx: OX, cy: CY, r: U, class: 'cercle' }, svg)
    // tangente en A, graduée de −3 à 3
    el('line', { x1: AX, y1: py(-YMAX - 0.15).toFixed(1), x2: AX, y2: py(YMAX + 0.15).toFixed(1), class: 'tangente' }, svg)
    for (var g = -YMAX; g <= YMAX; g++) {
      if (g === 0) continue
      el('line', { x1: AX - 3, y1: py(g).toFixed(1), x2: AX + 3, y2: py(g).toFixed(1), class: 'tick' }, svg)
    }
    texte(svg, AX + 4, MH - 8, 'tangente en A', 'et et-petit et-sky', 'middle')
    var gc = el('g', { 'clip-path': 'url(#cadre-c)' }, svg)
    var M = [cx(c), py(s)]
    // droite (OM), coupée au cadre du cercle
    if (definie) {
      // de M (ou de O si M est à gauche) jusqu'à T, puis un peu au-delà
      var tt = borner(t, -YMAX - 0.6, YMAX + 0.6)
      var xFin = Math.abs(t) > YMAX + 0.6 ? (tt / t) : 1
      var depart = c > 0 ? [c, s] : [0, 0]
      if (c < 0) el('line', { x1: M[0].toFixed(1), y1: M[1].toFixed(1), x2: OX, y2: CY, class: 'droite-om' }, gc)
      el('line', { x1: cx(depart[0]).toFixed(1), y1: py(depart[1]).toFixed(1), x2: cx(xFin).toFixed(1), y2: py(xFin * t).toFixed(1), class: 'droite-om' }, gc)
    } else {
      el('line', { x1: OX, y1: py(-YMAX - 0.2).toFixed(1), x2: OX, y2: py(YMAX + 0.2).toFixed(1), class: 'droite-om verticale' }, gc)
    }
    // projection de M sur l'axe horizontal
    if (Math.abs(s) > 1e-9 && Math.abs(c) > 1e-9) el('line', { x1: M[0].toFixed(1), y1: M[1].toFixed(1), x2: M[0].toFixed(1), y2: CY, class: 'projection' }, svg)
    // rayon [OM]
    el('line', { x1: OX, y1: CY, x2: M[0].toFixed(1), y2: M[1].toFixed(1), class: 'rayon' }, svg)
    // segment AT = tan x
    var tVisible = definie && Math.abs(t) <= YMAX + 1e-9
    if (definie && Math.abs(t) > 1e-9) {
      var tb = borner(t, -YMAX - 0.12, YMAX + 0.12)
      el('line', { x1: AX, y1: CY, x2: AX, y2: py(tb).toFixed(1), class: 'at' }, svg)
      if (!tVisible) el('path', { d: 'M' + AX + ',' + py(tb + (t > 0 ? 0.32 : -0.32)).toFixed(1) + ' l-6,' + (t > 0 ? 10 : -10) + ' h12 z', class: 'fleche-rose' }, svg)
    }
    // points O, A, M, M′, T
    el('circle', { cx: OX, cy: CY, r: 2.6, class: 'pt-o' }, svg)
    texte(svg, OX - 8, CY + 15, 'O', 'et et-petit', 'middle')
    texte(svg, AX + 8, CY + 15, 'A', 'et et-petit et-sky', 'start')
    if (mp) {
      var MP = [cx(-c), py(-s)]
      el('line', { x1: OX, y1: CY, x2: MP[0].toFixed(1), y2: MP[1].toFixed(1), class: 'rayon', style: 'stroke:var(--good,#2f7a4f)' }, svg)
      el('circle', { cx: MP[0].toFixed(1), cy: MP[1].toFixed(1), r: 5.5, class: 'pt-mp' }, svg)
      etiquettePoint(svg, -c, -s, 'M′', 'et et-good')
    }
    el('circle', { cx: M[0].toFixed(1), cy: M[1].toFixed(1), r: 6.5, class: 'pt-m' }, svg)
    el('circle', { cx: M[0].toFixed(1), cy: M[1].toFixed(1), r: 22, class: 'prise-m' }, svg)
    etiquettePoint(svg, c, s, 'M', 'et et-acc')
    if (tVisible) {
      el('circle', { cx: AX, cy: py(t).toFixed(1), r: 5.5, class: 'pt-t' }, svg)
      texte(svg, AX + 9, py(t) + (t >= 0 ? -6 : 14), 'T', 'et et-rose', 'start')
    }

    // ---------- Graphique ----------
    el('line', { x1: (GX0 - 6).toFixed(1), y1: CY, x2: (GX1 + 16).toFixed(1), y2: CY, class: 'axe', 'marker-end': 'url(#fleche)' }, svg)
    el('line', { x1: GY0.toFixed(1), y1: py(-YMAX - 0.1).toFixed(1), x2: GY0.toFixed(1), y2: (MH - 12).toFixed(1), class: 'axe', 'marker-end': 'url(#fleche)' }, svg)
    texte(svg, GX1 + 14, CY + 16, 'x', 'nom-axe', 'end')
    texte(svg, GY0 + 8, MH - 6, 'y', 'nom-axe', 'start')
    for (g = -YMAX; g <= YMAX; g++) {
      if (g === 0) continue
      el('line', { x1: GY0 - 3, y1: py(g).toFixed(1), x2: GY0 + 3, y2: py(g).toFixed(1), class: 'tick' }, svg)
      // graduation masquée quand la ligne pointillée de T passe dessus
      if (!(tVisible && Math.abs(t - g) < 0.25)) texte(svg, GY0 - 6, py(g) + 4, txt(g, 0), 'graduation', 'end')
    }
    for (var q = -4; q <= 4; q++) {
      if (q === 0) continue
      var xq = gx(q * PI / 4)
      el('line', { x1: xq.toFixed(1), y1: CY - (q % 2 ? 2.5 : 4), x2: xq.toFixed(1), y2: CY + (q % 2 ? 2.5 : 4), class: 'tick' }, svg)
      // ±π⁄2 écrits à côté de leur asymptote (jamais traversés par elle)
      if (q % 2 === 0) texte(svg, xq + (q === 4 ? -2 : q === 2 ? 4 : q === -2 ? -4 : 0), CY + 17, txtX(q * 6), 'graduation', q === 4 || q === -2 ? 'end' : q === 2 ? 'start' : 'middle')
    }
    // asymptotes
    ;[-12, 12].forEach(function (ka) {
      el('line', { x1: gx(ka * PI / 24).toFixed(1), y1: py(YMAX + 0.1).toFixed(1), x2: gx(ka * PI / 24).toFixed(1), y2: py(-YMAX - 0.1).toFixed(1), class: 'asymptote' + (k === ka ? ' active' : '') }, svg)
    })
    var gg = el('g', { 'clip-path': 'url(#cadre-g)' }, svg)
    // courbe entière (pâle), puis la partie parcourue depuis 0
    function branche(a, b) {
      var d = '', n = 90
      for (var i = 0; i <= n; i++) {
        var x = a + (b - a) * i / n, y = Math.tan(x)
        y = borner(y, -YMAX - 0.5, YMAX + 0.5)
        d += (i ? 'L' : 'M') + gx(x).toFixed(1) + ',' + py(y).toFixed(1)
      }
      return d
    }
    var eps = 0.002
    var morceaux = [[-PI, -PI / 2 - eps], [-PI / 2 + eps, PI / 2 - eps], [PI / 2 + eps, PI]]
    morceaux.forEach(function (m) { el('path', { d: branche(m[0], m[1]), class: 'courbe-fond' }, gg) })
    var x = k * PI / 24
    morceaux.forEach(function (m) {
      var a = Math.max(m[0], Math.min(0, x)), b = Math.min(m[1], Math.max(0, x))
      if (b - a > 1e-6) el('path', { d: branche(a, b), class: 'courbe' }, gg)
    })
    // report horizontal T → point du graphique
    if (tVisible) {
      // abscisses à reporter : x, et x ± π si M′ est montré (les deux pour x = 0)
      var autres = !mp ? [] : k === 0 ? [-PI, PI] : [x > 0 ? x - PI : x + PI]
      var loin = Math.max.apply(null, [x].concat(autres))
      el('line', { x1: AX + 6, y1: py(t).toFixed(1), x2: gx(loin).toFixed(1), y2: py(t).toFixed(1), class: 'report' }, svg)
      autres.concat([x]).forEach(function (xv, i, tous) {
        var principal = i === tous.length - 1
        el('line', { x1: gx(xv).toFixed(1), y1: py(t).toFixed(1), x2: gx(xv).toFixed(1), y2: CY, class: 'projection' }, svg)
        el('circle', { cx: gx(xv).toFixed(1), cy: py(t).toFixed(1), r: 5.5, class: principal ? 'pt-t' : 'pt-mp' }, svg)
      })
    }
    // repère de x sous l'axe (si pas déjà une graduation écrite)
    if (k % 12 !== 0) texte(svg, gx(x), (definie && t > 0) || !definie ? CY + 17 : CY - 8, txtX(k), 'et et-petit et-acc', 'middle')
    svg.setAttribute('aria-label', 'Cercle trigonométrique et graphique de tangente. x = ' + txtX(k) + (definie ? ', tan x ≈ ' + txt(t, 3) : ', tangente non définie'))

    // ---------- Valeur ----------
    var te = tanExact(k)
    sh.getElementById('valeur').innerHTML = definie
      ? tex('\\tan\\left(' + texX(k) + '\\right)' + (te !== null ? '=' + te + (te.indexOf('sqrt') >= 0 ? '\\approx ' + texNombre(t, 3) : '') : '\\approx ' + texNombre(t, 3)))
      : tex('\\tan\\left(' + texX(k) + '\\right)') + ' n’est pas définie'

    // ---------- Panneau ----------
    var NB = ' '
    var ec = trigExact(c, k), es = trigExact(s, k)
    var coordM = ec !== null && es !== null ? '=\\left(' + ec + '\\,;\\,' + es + '\\right)' : '\\approx(' + texNombre(c, 3) + '\\,;\\,' + texNombre(s, 3) + ')'
    var h = '<p class="titre-panneau">Ce que montre la figure</p>'
    h += '<p class="ligne">' + tex('x=' + texX(k)) + ' (' + degres(k) + ')' + NB + ': ' + tex('M(\\cos x\\,;\\,\\sin x)' + coordM) + '.</p>'
    if (!definie) {
      h += '<p class="ligne"><span class="c-plan">(OM) est verticale.</span> Elle est parallèle à la tangente en A' + NB + ': elles ne se coupent pas. Il n’y a pas de point T.</p>'
      h += '<p class="ligne">' + tex('\\cos x=0') + ', donc ' + tex('\\tan x=\\dfrac{\\sin x}{\\cos x}') + ' n’est pas définie. Sur le graphique, la droite ' + tex('x=' + texX(k)) + ' est une <strong>asymptote</strong> verticale.</p>'
    } else {
      h += '<p class="ligne">La droite (OM) coupe la tangente en ' + tex('T(1\\,;\\,\\tan x)') + '. L’ordonnée de T est ' + tex('\\tan x') + (tVisible ? '' : ', ici hors du cadre (plus loin que 3)') + '.</p>'
      if (c < 0) h += '<p class="ligne">M est à gauche de l’axe vertical' + NB + ': c’est le prolongement de (OM) au-delà de O qui coupe la tangente.</p>'
      if (Math.abs(s) < 1e-9) h += '<p class="ligne">M est sur l’axe horizontal' + NB + ': (OM) coupe la tangente en A lui-même, donc ' + tex('\\tan x=0') + '.</p>'
      else h += '<p class="ligne">Pourquoi' + NB + '? (OM) monte de ' + tex('\\sin x') + ' quand on avance de ' + tex('\\cos x') + '. Jusqu’à la tangente, on avance de 1' + NB + ': on monte donc de ' + tex('\\dfrac{\\sin x}{\\cos x}=\\tan x') + '.</p>'
    }
    if (mp) h += '<p class="ligne"><span class="c-good">M′ (x + π)</span> est le symétrique de M par rapport à O. Il est sur la même droite (OM)' + NB + ': même point T, donc ' + tex('\\tan(x+\\pi)=\\tan x') + '. La fonction tangente a pour période ' + tex('\\pi') + '.</p>'
    h += '<p class="note">Le graphique a la même échelle verticale que le cercle' + NB + ': la ligne pointillée reporte T à la hauteur ' + tex('\\tan x') + ', au-dessus de l’abscisse ' + tex('x') + '.</p>'
    sh.getElementById('infos').innerHTML = h
  }
}

if (!customElements.get('tangente-cercle-widget')) customElements.define('tangente-cercle-widget', TangenteCercleWidget)
