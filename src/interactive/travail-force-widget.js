/* ================================================================
 * <travail-force-widget> — atelier « Le travail d'une force »
 * (5e (6h), « Géométrie vectorielle du plan et de l'espace », point 9 ;
 * manuel : exploration 5). Curseurs : intensité F (10 à 100 N), longueur
 * du déplacement d (1 à 10 m), angle θ entre la force et le déplacement
 * (0° à 180°, pas 5°). La figure montre le déplacement, la force, sa
 * composante efficace F·cos θ le long du déplacement (vers l'avant ou
 * vers l'arrière) et l'angle θ. Travail W = F·d·cos θ, verdict moteur ⁄
 * résistant ⁄ nul. Fenêtre FIXE (échelles fixes en N et en m).
 * ================================================================ */
import { curseur, tex, styleKatex, ligne, nb, CSS_VECTORIELLE } from './vectorielle-commun.js'

var EC = window.EspaceCommun
var SVGNS = 'http://www.w3.org/2000/svg'
var LARG = 340, HAUT = 230
var X0 = 150, Y0 = 170 // point d'application
var PX_N = 1.25 // pixels par newton
var PX_M = 18 // pixels par mètre

var TEMPLATE = document.createElement('template')
TEMPLATE.innerHTML =
  '<style>' + EC.CSS + CSS_VECTORIELLE + '.sol{stroke:var(--line,#ccd8e0);stroke-width:2;}</style>' +
  '<div class="graphe-zone"><svg id="svg" viewBox="0 0 ' + LARG + ' ' + HAUT + '" role="img" aria-label="Force, déplacement et composante efficace" style="cursor:default"></svg></div>' +
  '<div class="mesures" aria-live="polite">' +
  '<div class="mesure" id="m-eff">Composante efficace<b id="v-eff"></b></div>' +
  '<div class="mesure" id="m-w">Travail W<b id="v-w"></b></div>' +
  '</div>' +
  '<div class="carte calcul" id="carte" aria-live="polite"></div>' +
  '<div class="curseurs">' +
  curseur('f', 'Force F (N)', 10, 100, 10) +
  curseur('d', 'Déplacement d (m)', 1, 10, 1) +
  curseur('t', 'Angle θ (°)', 0, 180, 5) +
  '</div>' +
  '<div class="etapes">' +
  '<button class="btn" type="button" data-t="0">θ = 0°</button>' +
  '<button class="btn" type="button" data-t="90">θ = 90°</button>' +
  '<button class="btn" type="button" data-t="180">θ = 180°</button>' +
  '</div>' +
  '<div class="bas"><button class="btn btn-reset" type="button" id="reset">Réinitialiser</button></div>'

function fleche(svg, x1, y1, x2, y2, cls) {
  var dx = x2 - x1, dy = y2 - y1, l = Math.sqrt(dx * dx + dy * dy)
  if (l < 1) return
  var ux = dx / l, uy = dy / l, t = Math.min(11, l * 0.45), w = t * 0.45
  var bx = x2 - ux * t, by = y2 - uy * t
  ligne(svg, x1, y1, bx, by, cls)
  var p = document.createElementNS(SVGNS, 'polygon')
  p.setAttribute('points', [x2, y2, bx - uy * w, by + ux * w, bx + uy * w, by - ux * w].map(function (n) { return n.toFixed(1) }).join(' '))
  p.setAttribute('class', 'pointe ' + cls)
  svg.appendChild(p)
}
function texte(svg, x, y, s, cls, ancre) {
  var e = document.createElementNS(SVGNS, 'text')
  e.setAttribute('x', x.toFixed(1)); e.setAttribute('y', y.toFixed(1))
  e.setAttribute('text-anchor', ancre || 'middle')
  e.setAttribute('class', 'etiq ' + (cls || ''))
  e.textContent = s
  svg.appendChild(e)
}

class TravailForceWidget extends HTMLElement {
  constructor() {
    super()
    var sh = this.attachShadow({ mode: 'open' })
    sh.appendChild(styleKatex())
    sh.appendChild(TEMPLATE.content.cloneNode(true))
    this._sh = sh
    this._svg = sh.getElementById('svg')
    this._defauts()
  }

  _defauts() { this._F = 80; this._d = 8; this._t = 30 }

  connectedCallback() {
    if (this._pret) return
    this._pret = true
    var self = this, sh = this._sh
    var rendre = function () { self._rendre() }
    sh.getElementById('f').addEventListener('input', function (e) { self._F = +e.target.value; rendre() })
    sh.getElementById('d').addEventListener('input', function (e) { self._d = +e.target.value; rendre() })
    sh.getElementById('t').addEventListener('input', function (e) { self._t = +e.target.value; rendre() })
    sh.querySelectorAll('[data-t]').forEach(function (b) {
      b.addEventListener('click', function () { self._t = +b.getAttribute('data-t'); self._majCurseurs(); rendre() })
    })
    sh.getElementById('reset').addEventListener('click', function () { self._defauts(); self._majCurseurs(); rendre() })
    this._majCurseurs()
    this._rendre()
  }

  _majCurseurs() {
    var sh = this._sh
    sh.getElementById('f').value = this._F
    sh.getElementById('d').value = this._d
    sh.getElementById('t').value = this._t
  }

  /** Valeurs (exposé pour les tests). */
  _analyse() {
    var c = Math.cos((this._t * Math.PI) / 180)
    if (Math.abs(c) < 1e-12) c = 0
    var eff = this._F * c, W = eff * this._d
    return { cos: c, efficace: eff, travail: W, nature: Math.abs(W) < 1e-9 ? 'nul' : W > 0 ? 'moteur' : 'résistant' }
  }

  _rendre() {
    var sh = this._sh, svg = this._svg, a = this._analyse()
    while (svg.firstChild) svg.removeChild(svg.firstChild)
    var F = this._F, d = this._d, t = this._t, th = (t * Math.PI) / 180
    ligne(svg, 8, Y0 + 26, LARG - 8, Y0 + 26, 'sol')
    // objet (petit bloc) au point d'application
    var bloc = document.createElementNS(SVGNS, 'rect')
    bloc.setAttribute('x', X0 - 16); bloc.setAttribute('y', Y0 - 10); bloc.setAttribute('width', 32); bloc.setAttribute('height', 36)
    bloc.setAttribute('class', 'plan2')
    svg.appendChild(bloc)
    // déplacement (au sol)
    fleche(svg, X0, Y0 + 40, X0 + d * PX_M, Y0 + 40, 'v1')
    texte(svg, X0 + (d * PX_M) / 2, Y0 + 58, 'd⃗ = ' + d + ' m', 'etiq-v1')
    // force
    var fx = X0 + F * PX_N * Math.cos(th), fy = Y0 - F * PX_N * Math.sin(th)
    var ex = X0 + a.efficace * PX_N
    if (t !== 0 && t !== 180) {
      ligne(svg, fx, fy, ex, Y0, 'trace')
      if (Math.abs(a.efficace) > 0.5) fleche(svg, X0, Y0, ex, Y0, 'v5')
    }
    fleche(svg, X0, Y0, fx, fy, 'v2')
    texte(svg, fx + (Math.cos(th) >= 0 ? 10 : -10), fy - 8, 'F⃗', 'etiq-v2', Math.cos(th) >= 0 ? 'start' : 'end')
    // angle θ
    if (t > 0) {
      var r = 26, xa = X0 + r, ya = Y0, xb = X0 + r * Math.cos(th), yb = Y0 - r * Math.sin(th)
      var arc = document.createElementNS(SVGNS, 'path')
      arc.setAttribute('d', 'M' + xa + ',' + ya + ' A' + r + ',' + r + ' 0 0,0 ' + xb.toFixed(1) + ',' + yb.toFixed(1))
      arc.setAttribute('class', 'arc')
      svg.appendChild(arc)
      texte(svg, X0 + 38 * Math.cos(th / 2), Y0 - 38 * Math.sin(th / 2) + 5, 'θ', 'etiq-v4')
    }

    sh.getElementById('f-v').textContent = F + ' N'
    sh.getElementById('d-v').textContent = d + ' m'
    sh.getElementById('t-v').textContent = t + '°'
    sh.getElementById('v-eff').textContent = nb(a.efficace, 1) + ' N'
    sh.getElementById('v-w').textContent = nb(a.travail, 1) + ' J'
    sh.getElementById('m-w').classList.toggle('ok', a.nature === 'moteur')
    var carte = sh.getElementById('carte')
    var calc = tex('W = F \\cdot d \\cdot \\cos\\theta = ' + F + ' \\cdot ' + d + ' \\cdot \\cos ' + t + '^\\circ' + (Math.abs(a.travail - Math.round(a.travail)) < 1e-9 ? ' = ' : ' \\approx ') + nb(a.travail, 1).replace('−', '-').replace(',', '{,}') + '\\text{ J}')
    var expl = a.nature === 'moteur'
      ? 'Travail moteur : θ < 90°, la composante efficace pousse dans le sens du déplacement.'
      : a.nature === 'résistant'
        ? 'Travail résistant : θ > 90°, la composante efficace (en rouge) va contre le déplacement. La force freine.'
        : 'Travail nul : la force est perpendiculaire au déplacement. Elle ne l\'aide pas et ne le freine pas.'
    carte.innerHTML = '<div class="verdict">Travail ' + a.nature + '</div><div>' + calc + '</div><div>' + expl + '</div>'
  }
}

if (!customElements.get('travail-force-widget')) customElements.define('travail-force-widget', TravailForceWidget)
