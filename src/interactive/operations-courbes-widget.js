/* ================================================================
 * <operations-courbes-widget> — atelier « Construire une courbe point
 * par point » (5e (6h), « Limites et asymptotes », point « Domaine et
 * opérations sur les fonctions » ; manuel : exercice 14, p. 168).
 * À partir des courbes de f(x) = x et g(x) = sin x, on construit celles
 * de x + sin x (on ajoute les hauteurs), x · sin x (on les multiplie) et
 * sin x ⁄ x (on divise ; pas d'image en 0, point vide en (0 ; 1)).
 * Un repère vertical se déplace (curseur, − / +, clavier, ou glisser sur
 * la figure) : f(x), g(x) et le résultat y sont lus. « Laisser une
 * trace » garde les points construits ; « Toute la courbe » la montre
 * avec ses bornes en pointillé (x − 1 et x + 1 ; −|x| et |x| ;
 * −1⁄|x| et 1⁄|x|).
 * Fenêtres FIXES par opération : x et y de −7 à 7 (somme, produit, même
 * échelle sur les deux axes) ; x de −9,4 à 9,4 et y de −1,5 à 1,5 pour
 * le quotient (échelle verticale agrandie, dite sous la figure).
 * Web Component (Shadow DOM).
 * ================================================================ */
import { styleKatex, tex, texNombre, txtNombre, CSS_BASE } from './katex-shadow.js'
import { curseurHTML, majCurseur, borner } from './variables-aleatoires-commun.js'
import { CSS_LIEUX } from './lieux-geometriques-commun.js'
import { CSS_STAT, el, texte } from './statistique-deux-variables-commun.js'
import { insecables } from './nombres-reels-suites-commun.js'

var W = 360, H = 320
var PX0 = 16, PX1 = W - 16, PY0 = 16, PY1 = H - 16
var OPS = [
  { cle: 'somme', bouton: 'f + g', nom: 'h', tex: 'x+\\sin x', X: 7, Y: 7, pas: 1, k: 70,
    f: function (x) { return x + Math.sin(x) },
    bornes: [function (x) { return x - 1 }, function (x) { return x + 1 }], nomsBornes: ['y = x − 1', 'y = x + 1'] },
  { cle: 'produit', bouton: 'f · g', nom: 'i', tex: 'x\\sin x', X: 7, Y: 7, pas: 1, k: 70,
    f: function (x) { return x * Math.sin(x) },
    bornes: [function (x) { return -Math.abs(x) }, function (x) { return Math.abs(x) }], nomsBornes: ['y = −|x|', 'y = |x|'] },
  { cle: 'quotient', bouton: 'g ⁄ f', nom: 'j', tex: '\\dfrac{\\sin x}{x}', X: 9.4, Y: 1.5, pas: 0.5, k: 94,
    f: function (x) { return x === 0 ? NaN : Math.sin(x) / x },
    bornes: [function (x) { return -1 / Math.abs(x) }, function (x) { return 1 / Math.abs(x) }], nomsBornes: ['y = −1⁄|x|', 'y = 1⁄|x|'] },
]
var DEFAUT = 20 // x = 2 (dixièmes)

function px(x, o) { return PX0 + (x + o.X) / (2 * o.X) * (PX1 - PX0) }
function py(y, o) { return PY1 - (y + o.Y) / (2 * o.Y) * (PY1 - PY0) }
function texN(v, d) { return texNombre(v, d === undefined ? 3 : d) }

var TEMPLATE = document.createElement('template')
TEMPLATE.innerHTML =
  '<style>' + CSS_BASE + CSS_LIEUX + CSS_STAT +
  '.figure svg{max-width:460px;}' +
  '.courbe-f{fill:none;stroke:var(--sky,#2f6fb0);stroke-width:2;}' +
  '.courbe-g{fill:none;stroke:var(--good,#2f7a4f);stroke-width:2;}' +
  '.courbe-r{fill:none;stroke:var(--accent,#b65c1f);stroke-width:3.2;stroke-linejoin:round;}' +
  '.borne{fill:none;stroke:var(--ink-soft,#51626f);stroke-width:1.2;stroke-dasharray:5 4;}' +
  '.sonde{stroke:var(--ink-soft,#51626f);stroke-width:1.1;stroke-dasharray:3 3;}' +
  '.hauteur-f{stroke:var(--sky,#2f6fb0);stroke-width:5;stroke-linecap:butt;}' +
  '.hauteur-g{stroke:var(--good,#2f7a4f);stroke-width:5;stroke-linecap:butt;}' +
  '.pt-f{fill:var(--sky,#2f6fb0);}.pt-g{fill:var(--good,#2f7a4f);}.pt-r{fill:var(--accent,#b65c1f);stroke:var(--surface,#fff);stroke-width:1.4;}' +
  '.trace{fill:var(--accent,#b65c1f);}' +
  '.pt-vide{fill:var(--surface-2,#f7f9fb);stroke:var(--accent,#b65c1f);stroke-width:2.2;}' +
  '.legende{display:flex;flex-wrap:wrap;gap:2px 12px;justify-content:center;font-size:0.8rem;margin:0 0 8px;}' +
  '.legende > span{display:inline-flex;align-items:center;gap:6px;}' +
  '.legende i{display:inline-block;width:20px;height:4px;}' +
  '.valeurs{font-size:1rem;min-height:3.4em;display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:0 8px;}' +
  '</style>' +
  '<p class="consigne">Choisis une opération. Déplace le repère vertical : à chaque x, on combine la hauteur de f et celle de g.</p>' +
  '<div class="rangee mode" role="group" aria-label="Opération"><span class="etiquette">Construire :</span>' +
  OPS.map(function (o, i) { return '<button class="btn" data-op="' + i + '" aria-pressed="false">' + o.bouton + '</button>' }).join('') + '</div>' +
  '<p class="legende" id="legende"></p>' +
  '<div class="figure"><svg id="svg" class="glisser" viewBox="0 0 ' + W + ' ' + H + '" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Courbes de f, de g et du résultat"></svg></div>' +
  '<p class="note" id="echelle" style="text-align:center;margin:0 0 8px;"></p>' +
  '<div class="reglages">' + curseurHTML('x', 'Abscisse x du repère vertical', -70, 70, 1) + '</div>' +
  '<p class="formule valeurs" id="valeurs" aria-live="polite"></p>' +
  '<div class="rangee"><button class="btn" id="trace" aria-pressed="true">Laisser une trace</button>' +
  '<button class="btn" id="tout" aria-pressed="false">Toute la courbe</button>' +
  '<button class="btn" id="effacer">Effacer la trace</button></div>' +
  '<div class="panneau" id="infos"></div>' +
  '<div class="rangee"><button class="btn" id="reset">Réinitialiser</button></div>'

class OperationsCourbesWidget extends HTMLElement {
  constructor() {
    super()
    var sh = this.attachShadow({ mode: 'open' })
    sh.appendChild(styleKatex())
    sh.appendChild(TEMPLATE.content.cloneNode(true))
    this._sh = sh
    this._op = 0
    this._k = DEFAUT
    this._trace = true
    this._tout = false
    this._points = [{}, {}, {}]
  }

  connectedCallback() {
    if (this._monte) return
    this._monte = true
    var self = this, sh = this._sh, svg = sh.getElementById('svg')
    function regler(k) {
      var o = OPS[self._op]
      k = borner(Math.round(k), -o.k, o.k)
      if (k !== self._k) { self._k = k; self._rendre() }
    }
    this._regler = regler
    sh.getElementById('x').addEventListener('input', function (e) { regler(parseFloat(e.target.value)) })
    sh.getElementById('x-moins').addEventListener('click', function () { regler(self._k - 1) })
    sh.getElementById('x-plus').addEventListener('click', function () { regler(self._k + 1) })
    sh.querySelectorAll('[data-op]').forEach(function (b) {
      b.addEventListener('click', function () {
        self._op = +b.getAttribute('data-op')
        var o = OPS[self._op]
        self._k = borner(self._k, -o.k, o.k)
        self._rendre()
      })
    })
    sh.getElementById('trace').addEventListener('click', function () { self._trace = !self._trace; self._rendre() })
    sh.getElementById('tout').addEventListener('click', function () { self._tout = !self._tout; self._rendre() })
    sh.getElementById('effacer').addEventListener('click', function () { self._points[self._op] = {}; self._rendre() })
    sh.getElementById('reset').addEventListener('click', function () {
      self._op = 0; self._k = DEFAUT; self._trace = true; self._tout = false; self._points = [{}, {}, {}]; self._rendre()
    })
    // Glisser sur la figure : le repère suit l'abscisse du pointeur (rectangle affiché + viewBox).
    var prise = false
    function kDepuis(e) {
      var r = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal
      if (!r.width) return null
      var xs = vb.x + (e.clientX - r.left) * vb.width / r.width, o = OPS[self._op]
      return Math.round(((xs - PX0) / (PX1 - PX0) * 2 * o.X - o.X) * 10)
    }
    svg.addEventListener('pointerdown', function (e) {
      var k = kDepuis(e)
      if (k === null) return
      e.preventDefault()
      prise = true
      try { svg.setPointerCapture(e.pointerId) } catch (err) { /* rien */ }
      regler(k)
    })
    svg.addEventListener('pointermove', function (e) {
      if (!prise) return
      e.preventDefault()
      var k = kDepuis(e)
      if (k !== null) regler(k)
    })
    function fin(e) { if (!prise) return; prise = false; try { svg.releasePointerCapture(e.pointerId) } catch (err) { /* rien */ } }
    svg.addEventListener('pointerup', fin)
    svg.addEventListener('pointercancel', fin)
    this._rendre()
  }

  _rendre() {
    this._dessiner()
    insecables(this._sh)
  }

  _dessiner() {
    var sh = this._sh, o = OPS[this._op], k = this._k, x = k / 10
    var fx = x, gx = Math.sin(x), r = o.f(x)
    if (this._trace && !isNaN(r)) this._points[this._op][k] = true
    var inp = sh.getElementById('x')
    inp.min = String(-o.k); inp.max = String(o.k)
    majCurseur(sh, 'x', k, 'x=' + texNombre(x, 1))
    inp.setAttribute('aria-valuetext', 'x égale ' + txtNombre(x, 1))
    sh.querySelectorAll('[data-op]').forEach(function (b, i) { b.setAttribute('aria-pressed', String(i === this._op)) }, this)
    sh.getElementById('trace').setAttribute('aria-pressed', String(this._trace))
    sh.getElementById('tout').setAttribute('aria-pressed', String(this._tout))
    sh.getElementById('legende').innerHTML =
      '<span><i style="background:var(--sky,#2f6fb0)"></i>' + tex('f(x)=x') + '</span>' +
      '<span><i style="background:var(--good,#2f7a4f)"></i>' + tex('g(x)=\\sin x') + '</span>' +
      '<span><i style="background:var(--accent,#b65c1f)"></i>' + tex(o.nom + '(x)=' + o.tex) + '</span>'
    sh.getElementById('echelle').textContent = (o.cle === 'quotient'
      ? 'Ici, l’échelle verticale est agrandie : une graduation vaut 0,5.'
      : 'Même échelle sur les deux axes : une graduation vaut 1.') +
      (this._tout ? ' En pointillé : ' + o.nomsBornes[0] + ' et ' + o.nomsBornes[1] + '.' : '')

    // ---------- Figure ----------
    var svg = sh.getElementById('svg')
    svg.innerHTML = ''
    var defs = el('defs', {}, svg)
    var mk = el('marker', { id: 'fleche', markerWidth: '8', markerHeight: '8', refX: '6', refY: '4', orient: 'auto' }, defs)
    el('path', { d: 'M0,0 L8,4 L0,8 Z', class: 'fleche-axe' }, mk)
    var clip = el('clipPath', { id: 'cadre' }, defs)
    el('rect', { x: PX0, y: PY0, width: PX1 - PX0, height: PY1 - PY0 }, clip)
    // quadrillage et graduations
    var nx = Math.floor(o.X), ny = Math.round(o.Y / o.pas)
    for (var gxi = -nx; gxi <= nx; gxi++) el('line', { x1: px(gxi, o).toFixed(1), y1: PY0, x2: px(gxi, o).toFixed(1), y2: PY1, class: 'grille' }, svg)
    for (var gyi = -ny; gyi <= ny; gyi++) el('line', { x1: PX0, y1: py(gyi * o.pas, o).toFixed(1), x2: PX1, y2: py(gyi * o.pas, o).toFixed(1), class: 'grille' }, svg)
    el('line', { x1: PX0, y1: py(0, o), x2: PX1 + 6, y2: py(0, o), class: 'axe', 'marker-end': 'url(#fleche)' }, svg)
    el('line', { x1: px(0, o), y1: PY1, x2: px(0, o), y2: PY0 - 6, class: 'axe', 'marker-end': 'url(#fleche)' }, svg)
    texte(svg, PX1 + 4, py(0, o) + 15, 'x', 'nom-axe', 'end')
    texte(svg, px(0, o) + 7, PY0 + 4, 'y', 'nom-axe', 'start')
    texte(svg, px(1, o), py(0, o) + 15, '1', 'graduation', 'middle')
    texte(svg, px(0, o) - 10, py(1, o) + 4, '1', 'graduation', 'end') // à l'écart du point vide (0 ; 1)
    texte(svg, px(0, o) - 5, py(0, o) + 15, '0', 'graduation', 'end')
    var gc = el('g', { 'clip-path': 'url(#cadre)' }, svg)
    function chemin(fn) {
      var d = '', n = 400, lever = true
      for (var i = 0; i <= n; i++) {
        var xv = -o.X + 2 * o.X * i / n, yv = fn(xv)
        if (!isFinite(yv) || Math.abs(yv) > 4 * o.Y) { lever = true; continue }
        d += (lever ? 'M' : 'L') + px(xv, o).toFixed(1) + ',' + py(yv, o).toFixed(1)
        lever = false
      }
      return d
    }
    el('path', { d: chemin(function (v) { return v }), class: 'courbe-f' }, gc)
    el('path', { d: chemin(Math.sin), class: 'courbe-g' }, gc)
    if (this._tout) {
      o.bornes.forEach(function (b) { el('path', { d: chemin(b), class: 'borne' }, gc) })
      el('path', { d: chemin(function (v) { return o.f(v) }), class: 'courbe-r' }, gc)
      if (o.cle === 'quotient') el('circle', { cx: px(0, o), cy: py(1, o).toFixed(1), r: 4.5, class: 'pt-vide' }, svg)
    }
    // trace
    var pts = this._points[this._op]
    Object.keys(pts).forEach(function (kk) {
      var xv = +kk / 10, yv = o.f(xv)
      if (isFinite(yv) && Math.abs(yv) <= o.Y + 0.5) el('circle', { cx: px(xv, o).toFixed(1), cy: py(yv, o).toFixed(1), r: 2.6, class: 'trace' }, gc)
    })
    // repère vertical
    var X0 = px(x, o)
    el('line', { x1: X0.toFixed(1), y1: PY0, x2: X0.toFixed(1), y2: PY1, class: 'sonde' }, svg)
    var dans = function (v) { return Math.abs(v) <= o.Y + 0.3 }
    if (o.cle === 'somme') {
      // la hauteur de g est posée au bout de la hauteur de f
      el('line', { x1: (X0 - 3).toFixed(1), y1: py(0, o), x2: (X0 - 3).toFixed(1), y2: py(borner(fx, -o.Y - 0.3, o.Y + 0.3), o).toFixed(1), class: 'hauteur-f' }, gc)
      el('line', { x1: (X0 + 3).toFixed(1), y1: py(borner(fx, -o.Y - 0.3, o.Y + 0.3), o).toFixed(1), x2: (X0 + 3).toFixed(1), y2: py(borner(fx + gx, -o.Y - 0.3, o.Y + 0.3), o).toFixed(1), class: 'hauteur-g' }, gc)
    }
    if (dans(fx)) el('circle', { cx: X0.toFixed(1), cy: py(fx, o).toFixed(1), r: 4, class: 'pt-f' }, svg)
    if (dans(gx)) el('circle', { cx: X0.toFixed(1), cy: py(gx, o).toFixed(1), r: 4, class: 'pt-g' }, svg)
    if (!isNaN(r) && dans(r)) el('circle', { cx: X0.toFixed(1), cy: py(r, o).toFixed(1), r: 6, class: 'pt-r' }, svg)
    svg.setAttribute('aria-label', 'Courbes de f de x égale x et de g de x égale sinus x. Repère en x = ' + txtNombre(x, 1) + (isNaN(r) ? ' : pas d’image.' : ' : ' + o.nom + ' de x ≈ ' + txtNombre(r, 3) + '.'))

    // ---------- Valeurs au repère ----------
    var X = texNombre(x, 1), v = ''
    var gtex = Math.abs(gx) < 5e-4 ? '0' : texN(gx)
    if (o.cle === 'somme') v = tex(o.nom + '(' + X + ')=f(' + X + ')+g(' + X + ')') + ' ' + tex('\\approx ' + texN(fx, 1) + (gx < 0 ? '' : '+') + gtex + '=' + texN(r))
    else if (o.cle === 'produit') v = tex(o.nom + '(' + X + ')=f(' + X + ')\\cdot g(' + X + ')') + ' ' + tex('\\approx ' + (fx < 0 ? '(' + texN(fx, 1) + ')' : texN(fx, 1)) + '\\cdot ' + (gx < 0 ? '(' + gtex + ')' : gtex) + '\\approx ' + texN(r))
    else if (k === 0) v = tex(o.nom + '(0)=\\dfrac{\\sin 0}{0}=\\dfrac{0}{0}') + ' : pas d’image'
    else v = tex(o.nom + '(' + X + ')=\\dfrac{g(' + X + ')}{f(' + X + ')}') + ' ' + tex('\\approx\\dfrac{' + gtex + '}{' + texN(fx, 1) + '}\\approx ' + texN(r))
    sh.getElementById('valeurs').innerHTML = v

    // ---------- Panneau ----------
    var NB = ' ', h = '<p class="titre-panneau">Ce qu’il faut voir</p>'
    if (o.cle === 'somme') {
      h += '<p class="ligne">On <strong>ajoute</strong> les hauteurs. La vague de ' + tex('\\sin x') + ' est posée sur la droite ' + tex('y=x') + '.</p>'
      h += '<p class="ligne">Comme ' + tex('-1\\le\\sin x\\le 1') + ', la courbe reste entre ' + tex('y=x-1') + ' et ' + tex('y=x+1') + '. Domaine' + NB + ': ' + tex('\\mathbb{R}') + '.</p>'
    } else if (o.cle === 'produit') {
      h += '<p class="ligne">On <strong>multiplie</strong> les hauteurs. Si ' + tex('x=0') + ' ou ' + tex('\\sin x=0') + ', le produit vaut 0' + NB + ': la courbe coupe l’axe en ' + tex('0') + ', ' + tex('\\pi') + ', ' + tex('2\\pi') + '…</p>'
      h += '<p class="ligne">Comme ' + tex('-1\\le\\sin x\\le 1') + ', la courbe reste entre ' + tex('y=-|x|') + ' et ' + tex('y=|x|') + '. Le produit de deux nombres négatifs est positif' + NB + ': regarde à gauche.</p>'
    } else {
      h += '<p class="ligne">On <strong>divise</strong> la hauteur de g par celle de f. On ne divise jamais par 0' + NB + ': le domaine est ' + tex('\\mathbb{R}_0') + ', les réels sans 0.</p>'
      h += '<p class="ligne">Près de 0, le quotient s’approche de 1' + NB + ': la courbe a un point vide en ' + tex('(0\\,;1)') + '. On le démontre au point 11. Loin de 0, elle reste entre ' + tex('-\\dfrac{1}{|x|}') + ' et ' + tex('\\dfrac{1}{|x|}') + '.</p>'
    }
    h += '<p class="note">Avance le repère pas à pas avec « Laisser une trace »' + NB + ': les points orange dessinent la courbe.</p>'
    sh.getElementById('infos').innerHTML = h
  }
}

if (!customElements.get('operations-courbes-widget')) customElements.define('operations-courbes-widget', OperationsCourbesWidget)
