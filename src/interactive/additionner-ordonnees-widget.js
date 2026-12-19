/* ================================================================
 * <additionner-ordonnees-widget> — atelier « Additionner les ordonnées »
 * (5e (4h), « Fonctions : rappels et compléments », point 9 « Somme,
 * produit et quotient de deux fonctions »).
 * Deux préréglages tirés du cours du point : la paire de la figure,
 * f(x) = √(x + 1) et g(x) = x − 2, puis les mêmes fonctions, rôles
 * échangés (le g ⁄ f de l'exemple résolu). Un sélecteur choisit la
 * somme, le produit ou le quotient ; un curseur déplace l'abscisse x.
 * - Somme : la hauteur f(x) (vert) puis la hauteur g(x) (rouge) posée à
 *   son bout ; le point de f + g est en haut de la pile. La courbe de
 *   f + g se trace de la gauche jusqu'à x (« Toute la courbe » la montre
 *   en entier).
 * - Produit, quotient : les points de f, de g et du résultat ; même
 *   tracé progressif. Le quotient est coupé là où g(x) = 0 (droite
 *   verticale en pointillé).
 * - Hors du domaine commun : « f(x) n'existe pas », « g(x) n'existe pas »
 *   ou « g(x) = 0 : le quotient n'existe pas ».
 * Fenêtre FIXE par préréglage et par opération (jamais recadrée sur la
 * valeur du curseur). x se règle au dixième (entier k = 10x : g(2) et
 * g(−1) valent exactement 0). Web Component (Shadow DOM).
 * ================================================================ */
import { styleKatex, tex, texEgalites, texNombre, txtNombre, CSS_BASE } from './katex-shadow.js'
import { curseurHTML, majCurseur, borner } from './variables-aleatoires-commun.js'
import { CSS_LIEUX } from './lieux-geometriques-commun.js'
import { CSS_STAT, el, texte } from './statistique-deux-variables-commun.js'
import { insecables } from './nombres-reels-suites-commun.js'

var W = 360, H = 320
var PX0 = 16, PX1 = W - 16, PY0 = 16, PY1 = H - 16

function racine(x) { return x >= 0 ? Math.sqrt(x) : NaN }

var DOM_RACINE = '[-1\\,;+\\infty\\mathclose{[}'

var PRESETS = [
  {
    bouton: 'f(x)=\\sqrt{x+1},\\ g(x)=x-2',
    aria: 'f de x égale racine de x plus 1, g de x égale x moins 2',
    fTex: '\\sqrt{x+1}', gTex: 'x-2',
    f: function (x) { return racine(x + 1) },
    g: function (x) { return x - 2 },
    xMin: -2, xMax: 6, kDefaut: 30,
    fenetres: { somme: [-5, 7], produit: [-5, 11], quotient: [-6, 6] },
    zerosG: [2],
    textes: {
      somme: [
        'À chaque x, la hauteur de g est posée au bout de celle de f : la somme est la hauteur totale. En x = 3 : 2 + 1 = 3, comme sur la figure du cours.',
        'D:' + '\\operatorname{dom} f=' + DOM_RACINE + '\\text{ et }\\operatorname{dom} g=\\mathbb{R}',
        'Avant −1, f(x) n’existe pas : la somme non plus, même si g(x) existe. On garde l’intersection des domaines.',
        'D:' + '\\operatorname{dom}(f+g)=' + DOM_RACINE,
      ],
      produit: [
        'On multiplie les deux hauteurs. Le produit existe là où f et g existent toutes les deux.',
        'D:' + '\\operatorname{dom}(f\\cdot g)=' + DOM_RACINE,
        'Le produit vaut 0 là où f ou g vaut 0 : en −1 et en 2. La courbe y coupe l’axe des x.',
      ],
      quotient: [
        'On divise la hauteur de f par celle de g. En 2, g(2) = 0 : on ne divise jamais par 0.',
        'D:' + '\\operatorname{dom}\\dfrac{f}{g}=[-1\\,;2\\mathclose{[}\\cup\\mathopen{]}2\\,;+\\infty\\mathclose{[}',
        'Près de 2, le quotient devient très grand ou très petit : la courbe est coupée par la droite x = 2 (en pointillé).',
      ],
    },
  },
  {
    bouton: 'f(x)=x-2,\\ g(x)=\\sqrt{x+1}',
    aria: 'f de x égale x moins 2, g de x égale racine de x plus 1',
    fTex: 'x-2', gTex: '\\sqrt{x+1}',
    f: function (x) { return x - 2 },
    g: function (x) { return racine(x + 1) },
    xMin: -2, xMax: 6, kDefaut: 30,
    fenetres: { somme: [-5, 7], produit: [-5, 11], quotient: [-6, 6] },
    zerosG: [-1],
    textes: {
      somme: [
        'Les mêmes fonctions qu’au premier choix, rôles échangés. La somme ne change pas : f + g = g + f.',
        'D:' + '\\operatorname{dom}(f+g)=' + DOM_RACINE,
        'Avant −1, g(x) n’existe pas : la somme non plus.',
      ],
      produit: [
        'Le produit ne change pas non plus : f · g = g · f.',
        'D:' + '\\operatorname{dom}(f\\cdot g)=' + DOM_RACINE,
      ],
      quotient: [
        'Le quotient, lui, change : on divise maintenant par la racine. En −1, g(−1) = 0 : on retire −1.',
        'D:' + '\\operatorname{dom}\\dfrac{f}{g}=\\mathopen{]}-1\\,;+\\infty\\mathclose{[}',
        'Près de −1, le quotient devient très petit : la courbe est coupée par la droite x = −1 (en pointillé).',
      ],
    },
  },
]

var OPS = [
  { cle: 'somme', bouton: 'f + g', nomTex: 'f+g', appel: function (a) { return '(f+g)(' + a + ')' } },
  { cle: 'produit', bouton: 'f · g', nomTex: 'f\\cdot g', appel: function (a) { return '(f\\cdot g)(' + a + ')' } },
  { cle: 'quotient', bouton: 'f ⁄ g', nomTex: '\\dfrac{f}{g}', appel: function (a) { return '\\left(\\dfrac{f}{g}\\right)(' + a + ')' } },
]
var NOMS_OP = { somme: 'la somme', produit: 'le produit', quotient: 'le quotient' }

/** Valeur de l'opération (NaN hors du domaine commun ou si g(x) = 0 pour le quotient). */
function operer(op, fx, gx) {
  if (isNaN(fx) || isNaN(gx)) return NaN
  if (op === 'somme') return fx + gx
  if (op === 'produit') return fx * gx
  return gx === 0 ? NaN : fx / gx
}

/** Le nombre s'écrit-il exactement avec au plus 2 décimales ? (sinon on écrit « ≈ »). */
function estExact(v) { return Math.abs(v * 100 - Math.round(v * 100)) < 1e-9 }
/** Nombre arrondi au centième, virgule et signe moins. */
function nbTex(v) { return texNombre(v, 2) }
function parTex(v) { return v < 0 ? '(' + nbTex(v) + ')' : nbTex(v) }

var TEMPLATE = document.createElement('template')
TEMPLATE.innerHTML =
  '<style>' + CSS_BASE + CSS_LIEUX + CSS_STAT +
  '.figure svg{max-width:460px;}' +
  '.courbe-f{fill:none;stroke:var(--good,#2f7a4f);stroke-width:2;}' +
  '.courbe-g{fill:none;stroke:var(--bad,#b23a3a);stroke-width:2;}' +
  '.courbe-r{fill:none;stroke:var(--accent,#b65c1f);stroke-width:3.2;stroke-linejoin:round;}' +
  '.asymptote{stroke:var(--ink-soft,#51626f);stroke-width:1.4;stroke-dasharray:6 4;}' +
  '.sonde{stroke:var(--ink-soft,#51626f);stroke-width:1.1;stroke-dasharray:3 3;}' +
  '.hauteur-f{stroke:var(--good,#2f7a4f);stroke-width:6;stroke-linecap:butt;}' +
  '.hauteur-g{stroke:var(--bad,#b23a3a);stroke-width:6;stroke-linecap:butt;}' +
  '.pt-f{fill:var(--good,#2f7a4f);}.pt-g{fill:var(--bad,#b23a3a);}' +
  '.pt-r{fill:var(--accent,#b65c1f);stroke:var(--surface,#fff);stroke-width:1.4;}' +
  '.legende{display:flex;flex-wrap:wrap;gap:2px 12px;justify-content:center;font-size:0.8rem;margin:0 0 8px;}' +
  '.legende > span{display:inline-flex;align-items:center;gap:6px;}' +
  '.legende i{display:inline-block;width:20px;height:4px;}' +
  '.valeurs{font-size:1rem;min-height:3.4em;display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:0 8px;}' +
  '.valeurs .ko{font-size:0.95rem;}' +
  '.prereglages .btn{font-size:0.85rem;}' +
  '</style>' +
  '<p class="consigne">Choisis f et g, puis une opération. Déplace x : à chaque abscisse, on combine la hauteur de f et celle de g.</p>' +
  '<div class="rangee prereglages" role="group" aria-label="Choix de f et g">' +
  PRESETS.map(function (p, i) { return '<button class="btn" data-preset="' + i + '" aria-pressed="false" aria-label="' + p.aria + '">' + tex(p.bouton) + '</button>' }).join('') + '</div>' +
  '<div class="rangee mode" role="group" aria-label="Opération"><span class="etiquette">Opération :</span>' +
  OPS.map(function (o, i) { return '<button class="btn" data-op="' + i + '" aria-pressed="false">' + o.bouton + '</button>' }).join('') + '</div>' +
  '<p class="legende" id="legende"></p>' +
  '<div class="figure"><svg id="svg" class="glisser" viewBox="0 0 ' + W + ' ' + H + '" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Courbes de f, de g et du résultat"></svg></div>' +
  '<div class="reglages">' + curseurHTML('x', 'Abscisse x', -20, 60, 1) + '</div>' +
  '<p class="formule valeurs" id="valeurs" aria-live="polite"></p>' +
  '<div class="rangee"><button class="btn" id="tout" aria-pressed="false">Toute la courbe</button>' +
  '<button class="btn" id="reset">Réinitialiser</button></div>' +
  '<div class="panneau" id="infos"></div>'

class AdditionnerOrdonneesWidget extends HTMLElement {
  constructor() {
    super()
    var sh = this.attachShadow({ mode: 'open' })
    sh.appendChild(styleKatex())
    sh.appendChild(TEMPLATE.content.cloneNode(true))
    this._sh = sh
    this._p = 0
    this._op = 0
    this._k = PRESETS[0].kDefaut
    this._tout = false
  }

  connectedCallback() {
    if (this._monte) return
    this._monte = true
    var self = this, sh = this._sh, svg = sh.getElementById('svg')
    function regler(k) {
      var p = PRESETS[self._p]
      k = borner(Math.round(k), p.xMin * 10, p.xMax * 10)
      if (k !== self._k) { self._k = k; self._rendre() }
    }
    sh.getElementById('x').addEventListener('input', function (e) { regler(parseFloat(e.target.value)) })
    sh.getElementById('x-moins').addEventListener('click', function () { regler(self._k - 1) })
    sh.getElementById('x-plus').addEventListener('click', function () { regler(self._k + 1) })
    sh.querySelectorAll('[data-preset]').forEach(function (b) {
      b.addEventListener('click', function () {
        var i = +b.getAttribute('data-preset')
        if (i === self._p) return
        self._p = i
        self._k = PRESETS[i].kDefaut
        self._rendre()
      })
    })
    sh.querySelectorAll('[data-op]').forEach(function (b) {
      b.addEventListener('click', function () { self._op = +b.getAttribute('data-op'); self._rendre() })
    })
    sh.getElementById('tout').addEventListener('click', function () { self._tout = !self._tout; self._rendre() })
    sh.getElementById('reset').addEventListener('click', function () {
      self._p = 0; self._op = 0; self._k = PRESETS[0].kDefaut; self._tout = false; self._rendre()
    })
    // Glisser sur la figure : x suit l'abscisse du pointeur.
    var prise = false
    function kDepuis(e) {
      var r = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal, p = PRESETS[self._p]
      if (!r.width) return null
      var xs = vb.x + (e.clientX - r.left) * vb.width / r.width
      return Math.round((p.xMin + (xs - PX0) / (PX1 - PX0) * (p.xMax - p.xMin)) * 10)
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
    var sh = this._sh, p = PRESETS[this._p], o = OPS[this._op], k = this._k, x = k / 10
    var Y = p.fenetres[o.cle], yMin = Y[0], yMax = Y[1]
    function px(v) { return PX0 + (v - p.xMin) / (p.xMax - p.xMin) * (PX1 - PX0) }
    function py(v) { return PY1 - (v - yMin) / (yMax - yMin) * (PY1 - PY0) }
    function r(v) { return operer(o.cle, p.f(v), p.g(v)) }
    var fx = p.f(x), gx = p.g(x), rx = r(x)

    // ---------- Réglages ----------
    var inp = sh.getElementById('x')
    inp.min = String(p.xMin * 10); inp.max = String(p.xMax * 10)
    majCurseur(sh, 'x', k, 'x=' + texNombre(x, 1))
    inp.setAttribute('aria-valuetext', 'x égale ' + txtNombre(x, 1))
    sh.querySelectorAll('[data-preset]').forEach(function (b, i) { b.setAttribute('aria-pressed', String(i === this._p)) }, this)
    sh.querySelectorAll('[data-op]').forEach(function (b, i) { b.setAttribute('aria-pressed', String(i === this._op)) }, this)
    sh.getElementById('tout').setAttribute('aria-pressed', String(this._tout))
    sh.getElementById('legende').innerHTML =
      '<span><i style="background:var(--good,#2f7a4f)"></i>' + tex('f(x)=' + p.fTex) + '</span>' +
      '<span><i style="background:var(--bad,#b23a3a)"></i>' + tex('g(x)=' + p.gTex) + '</span>' +
      '<span><i style="background:var(--accent,#b65c1f)"></i>' + tex(o.nomTex) + '</span>'

    // ---------- Figure ----------
    var svg = sh.getElementById('svg')
    svg.innerHTML = ''
    var defs = el('defs', {}, svg)
    var mk = el('marker', { id: 'fleche', markerWidth: '8', markerHeight: '8', refX: '6', refY: '4', orient: 'auto' }, defs)
    el('path', { d: 'M0,0 L8,4 L0,8 Z', class: 'fleche-axe' }, mk)
    var clip = el('clipPath', { id: 'cadre' }, defs)
    el('rect', { x: PX0, y: PY0, width: PX1 - PX0, height: PY1 - PY0 }, clip)
    var gx0, gy0
    for (gx0 = Math.ceil(p.xMin); gx0 <= p.xMax; gx0++) el('line', { x1: px(gx0).toFixed(1), y1: PY0, x2: px(gx0).toFixed(1), y2: PY1, class: 'grille' }, svg)
    for (gy0 = Math.ceil(yMin); gy0 <= yMax; gy0++) el('line', { x1: PX0, y1: py(gy0).toFixed(1), x2: PX1, y2: py(gy0).toFixed(1), class: 'grille' }, svg)
    el('line', { x1: PX0, y1: py(0), x2: PX1 + 6, y2: py(0), class: 'axe', 'marker-end': 'url(#fleche)' }, svg)
    el('line', { x1: px(0), y1: PY1, x2: px(0), y2: PY0 - 6, class: 'axe', 'marker-end': 'url(#fleche)' }, svg)
    texte(svg, PX1 + 4, py(0) + 15, 'x', 'nom-axe', 'end')
    texte(svg, px(0) + 7, PY0 + 4, 'y', 'nom-axe', 'start')
    texte(svg, px(1), py(0) + 15, '1', 'graduation', 'middle')
    texte(svg, px(0) - 5, py(1) + 4, '1', 'graduation', 'end')
    texte(svg, px(0) - 5, py(0) + 15, '0', 'graduation', 'end')
    var gc = el('g', { 'clip-path': 'url(#cadre)' }, svg)
    // Coupures : là où g(x) = 0, le quotient n'est pas tracé d'un seul trait.
    var coupures = o.cle === 'quotient' ? p.zerosG : []
    function chemin(fn, jusqua) {
      var d = '', n = 480, lever = true, xPrec = null
      for (var i = 0; i <= n; i++) {
        var xv = p.xMin + (p.xMax - p.xMin) * i / n
        if (xv > jusqua + 1e-9) break
        var yv = fn(xv)
        if (xPrec !== null && coupures.some(function (c) { return c > xPrec - 1e-9 && c <= xv + 1e-9 })) lever = true
        xPrec = xv
        if (!isFinite(yv) || Math.abs(yv) > 4 * Math.max(Math.abs(yMin), Math.abs(yMax))) { lever = true; continue }
        d += (lever ? 'M' : 'L') + px(xv).toFixed(1) + ',' + py(yv).toFixed(1)
        lever = false
      }
      return d
    }
    // asymptotes du quotient
    coupures.forEach(function (c) {
      el('line', { x1: px(c).toFixed(1), y1: PY0, x2: px(c).toFixed(1), y2: PY1, class: 'asymptote' }, svg)
    })
    el('path', { d: chemin(p.f, p.xMax), class: 'courbe-f' }, gc)
    el('path', { d: chemin(p.g, p.xMax), class: 'courbe-g' }, gc)
    el('path', { d: chemin(r, this._tout ? p.xMax : x), class: 'courbe-r' }, gc)

    // sonde verticale
    var X0 = px(x)
    el('line', { x1: X0.toFixed(1), y1: PY0, x2: X0.toFixed(1), y2: PY1, class: 'sonde' }, svg)
    function bornerY(v) { return borner(v, yMin - 0.5, yMax + 0.5) }
    var dans = function (v) { return isFinite(v) && v >= yMin - 0.05 && v <= yMax + 0.05 }
    if (o.cle === 'somme' && !isNaN(rx)) {
      // hauteur de f depuis l'axe, puis hauteur de g posée à son bout
      el('line', { x1: X0.toFixed(1), y1: py(0).toFixed(1), x2: X0.toFixed(1), y2: py(bornerY(fx)).toFixed(1), class: 'hauteur-f' }, gc)
      el('line', { x1: X0.toFixed(1), y1: py(bornerY(fx)).toFixed(1), x2: X0.toFixed(1), y2: py(bornerY(fx + gx)).toFixed(1), class: 'hauteur-g' }, gc)
    }
    if (dans(fx)) el('circle', { cx: X0.toFixed(1), cy: py(fx).toFixed(1), r: 4, class: 'pt-f' }, svg)
    if (dans(gx)) el('circle', { cx: X0.toFixed(1), cy: py(gx).toFixed(1), r: 4, class: 'pt-g' }, svg)
    if (dans(rx)) el('circle', { cx: X0.toFixed(1), cy: py(rx).toFixed(1), r: 6, class: 'pt-r' }, svg)

    // ---------- Valeurs ----------
    var X = texNombre(x, 1), Xt = txtNombre(x, 1), v, aria
    if (isNaN(fx) || isNaN(gx)) {
      var qui = isNaN(fx) ? 'f' : 'g'
      v = tex(qui + '(' + X + ')') + ' <span class="ko">n’existe pas</span> : ' + NOMS_OP[o.cle] + ' ' + tex(o.appel(X)) + ' n’existe pas non plus.'
      aria = qui + ' de ' + Xt + ' n’existe pas.'
    } else if (o.cle === 'quotient' && gx === 0) {
      v = '<span class="ko">' + tex('g(' + X + ')=0') + ' : le quotient n’existe pas.</span> On ne divise jamais par 0.'
      aria = 'g de ' + Xt + ' égale 0 : le quotient n’existe pas.'
    } else {
      var A = o.appel(X), sep = estExact(fx) && estExact(gx) ? '' : '\\approx '
      var milieu = o.cle === 'somme' ? nbTex(fx) + (gx < 0 ? '' : '+') + nbTex(gx)
        : o.cle === 'produit' ? parTex(fx) + '\\cdot ' + parTex(gx)
          : '\\dfrac{' + nbTex(fx) + '}{' + nbTex(gx) + '}'
      var formel = o.cle === 'somme' ? 'f(' + X + ')+g(' + X + ')' : o.cle === 'produit' ? 'f(' + X + ')\\cdot g(' + X + ')' : '\\dfrac{f(' + X + ')}{g(' + X + ')}'
      var fin = estExact(rx) && sep === '' ? nbTex(rx) : '\\approx ' + nbTex(rx)
      v = texEgalites([A, formel, sep + milieu, fin])
      aria = NOMS_OP[o.cle] + ' en ' + Xt + (estExact(rx) ? ' vaut ' : ' vaut environ ') + txtNombre(rx, 2) + '.'
    }
    sh.getElementById('valeurs').innerHTML = v
    svg.setAttribute('aria-label', 'Courbes de f, de g et de ' + o.bouton + '. Abscisse x = ' + Xt + ' : ' + aria)

    // ---------- Panneau ----------
    var h = '<p class="titre-panneau">Ce qu’il faut voir</p>'
    p.textes[o.cle].forEach(function (l) {
      h += l.indexOf('D:') === 0 ? '<p class="formule">' + tex(l.slice(2)) + '</p>' : '<p class="ligne">' + l + '</p>'
    })
    sh.getElementById('infos').innerHTML = h
  }
}

if (!customElements.get('additionner-ordonnees-widget')) customElements.define('additionner-ordonnees-widget', AdditionnerOrdonneesWidget)
