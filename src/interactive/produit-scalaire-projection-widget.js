/* ================================================================
 * <produit-scalaire-projection-widget> — atelier « Le produit scalaire
 * par projection » (5e (6h), « Géométrie vectorielle du plan et de
 * l'espace », point 11 ; manuel : 10.10, 10.12). Curseurs : |AB| et |AC|
 * (1 à 6, pas 0,5), angle θ = BAC (0° à 180°, pas 5°). E est la
 * projection orthogonale de C sur (AB) : la figure montre [CE], l'angle
 * droit en E et le vecteur AE (en rouge). Le panneau compare
 * ‖AB‖·‖AC‖·cos θ et ±‖AB‖·‖AE‖ (même sens : +, sens contraires : −).
 * Fenêtre FIXE (une unité = 26 px).
 * ================================================================ */
import { curseur, tex, styleKatex, ligne, nb, CSS_VECTORIELLE } from './vectorielle-commun.js'

var EC = window.EspaceCommun
var SVGNS = 'http://www.w3.org/2000/svg'
var LARG = 340, HAUT = 236
var XA = 170, YA = 186, U = 26

var TEMPLATE = document.createElement('template')
TEMPLATE.innerHTML =
  '<style>' + EC.CSS + CSS_VECTORIELLE + '</style>' +
  '<div class="graphe-zone"><svg id="svg" viewBox="0 0 ' + LARG + ' ' + HAUT + '" role="img" aria-label="Vecteurs AB et AC, projection orthogonale E de C sur la droite AB" style="cursor:default"></svg></div>' +
  '<div class="mesures" aria-live="polite">' +
  '<div class="mesure">‖AB‖·‖AC‖·cos θ<b id="v-def"></b></div>' +
  '<div class="mesure">± ‖AB‖·‖AE‖<b id="v-proj"></b></div>' +
  '</div>' +
  '<div class="carte calcul" id="carte" aria-live="polite"></div>' +
  '<div class="curseurs">' +
  curseur('ab', 'Longueur AB', 1, 6, 0.5) +
  curseur('ac', 'Longueur AC', 1, 6, 0.5) +
  curseur('t', 'Angle θ (°)', 0, 180, 5) +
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
function point(svg, x, y, nom, dx, dy, cls) {
  var c = document.createElementNS(SVGNS, 'circle')
  c.setAttribute('cx', x.toFixed(1)); c.setAttribute('cy', y.toFixed(1)); c.setAttribute('r', 3.4); c.setAttribute('class', 'pt')
  svg.appendChild(c)
  var e = document.createElementNS(SVGNS, 'text')
  e.setAttribute('x', (x + dx).toFixed(1)); e.setAttribute('y', (y + dy).toFixed(1))
  e.setAttribute('text-anchor', 'middle'); e.setAttribute('class', 'etiq ' + (cls || ''))
  e.textContent = nom
  svg.appendChild(e)
}

class ProduitScalaireProjectionWidget extends HTMLElement {
  constructor() {
    super()
    var sh = this.attachShadow({ mode: 'open' })
    sh.appendChild(styleKatex())
    sh.appendChild(TEMPLATE.content.cloneNode(true))
    this._sh = sh
    this._svg = sh.getElementById('svg')
    this._defauts()
  }

  _defauts() { this._ab = 5; this._ac = 4; this._t = 50 }

  connectedCallback() {
    if (this._pret) return
    this._pret = true
    var self = this, sh = this._sh
    var rendre = function () { self._rendre() }
    sh.getElementById('ab').addEventListener('input', function (e) { self._ab = +e.target.value; rendre() })
    sh.getElementById('ac').addEventListener('input', function (e) { self._ac = +e.target.value; rendre() })
    sh.getElementById('t').addEventListener('input', function (e) { self._t = +e.target.value; rendre() })
    sh.getElementById('reset').addEventListener('click', function () { self._defauts(); self._majCurseurs(); rendre() })
    this._majCurseurs()
    this._rendre()
  }

  _majCurseurs() {
    var sh = this._sh
    sh.getElementById('ab').value = this._ab
    sh.getElementById('ac').value = this._ac
    sh.getElementById('t').value = this._t
  }

  /** Valeurs (exposé pour les tests). */
  _analyse() {
    var c = Math.cos((this._t * Math.PI) / 180)
    if (Math.abs(c) < 1e-12) c = 0
    var ae = this._ac * c // mesure algébrique de AE sur l'axe orienté par AB
    return { def: this._ab * this._ac * c, ae: ae, proj: (ae >= 0 ? 1 : -1) * this._ab * Math.abs(ae), memeSens: ae > 0, droit: c === 0 }
  }

  _rendre() {
    var sh = this._sh, svg = this._svg, a = this._analyse()
    while (svg.firstChild) svg.removeChild(svg.firstChild)
    var th = (this._t * Math.PI) / 180
    var xb = XA + this._ab * U, xc = XA + this._ac * U * Math.cos(th), yc = YA - this._ac * U * Math.sin(th)
    var xe = XA + a.ae * U
    ligne(svg, 6, YA, LARG - 6, YA, 'trace')
    if (!a.droit && this._t !== 0 && this._t !== 180) {
      ligne(svg, xc, yc, xe, YA, 'aide')
      // angle droit en E
      var s = 8, sg = a.ae >= 0 ? -1 : 1
      var p = document.createElementNS(SVGNS, 'polyline')
      p.setAttribute('points', [xe + sg * s, YA, xe + sg * s, YA - s, xe, YA - s].join(' '))
      p.setAttribute('class', 'angle')
      svg.appendChild(p)
    }
    if (Math.abs(a.ae) * U > 1) fleche(svg, XA, YA + 14, xe, YA + 14, 'v5')
    fleche(svg, XA, YA, xb, YA, 'v1')
    fleche(svg, XA, YA, xc, yc, 'v2')
    if (this._t > 0) {
      var r = 24, arc = document.createElementNS(SVGNS, 'path')
      arc.setAttribute('d', 'M' + (XA + r) + ',' + YA + ' A' + r + ',' + r + ' 0 0,0 ' + (XA + r * Math.cos(th)).toFixed(1) + ',' + (YA - r * Math.sin(th)).toFixed(1))
      arc.setAttribute('class', 'arc')
      svg.appendChild(arc)
    }
    point(svg, XA, YA, 'A', -2, 32, '')
    point(svg, xb, YA, 'B', 0, -10, 'etiq-v1')
    point(svg, xc, yc, 'C', xc >= XA ? 10 : -10, -8, 'etiq-v2')
    if (Math.abs(xe - XA) > 4 && Math.abs(xe - xb) > 4) point(svg, xe, YA, 'E', 0, 32, 'etiq-v5')

    var f = function (n) { return nb(n, 2) }
    sh.getElementById('ab-v').textContent = f(this._ab)
    sh.getElementById('ac-v').textContent = f(this._ac)
    sh.getElementById('t-v').textContent = this._t + '°'
    sh.getElementById('v-def').textContent = f(a.def)
    sh.getElementById('v-proj').textContent = f(a.proj)
    var k = function (n) { return nb(n, 2).replace('−', '-').replace(',', '{,}') }
    var carte = sh.getElementById('carte')
    var ligne1 = tex('\\vec{AB} \\cdot \\vec{AC} = ' + k(this._ab) + ' \\cdot ' + k(this._ac) + ' \\cdot \\cos ' + this._t + '^\\circ \\approx ' + k(a.def))
    var ligne2
    if (a.droit) ligne2 = 'θ = 90° : E est en A, ' + tex('|AE| = 0') + ' et le produit scalaire est nul.'
    else if (a.memeSens) ligne2 = 'AE et AB ont le même sens : ' + tex('\\vec{AB} \\cdot \\vec{AE} = |AB| \\cdot |AE| \\approx ' + k(this._ab) + ' \\cdot ' + k(Math.abs(a.ae)) + ' \\approx ' + k(a.proj)) + '.'
    else ligne2 = 'AE et AB sont de sens contraires : ' + tex('\\vec{AB} \\cdot \\vec{AE} = -|AB| \\cdot |AE| \\approx -' + k(this._ab) + ' \\cdot ' + k(Math.abs(a.ae)) + ' \\approx ' + k(a.proj)) + '.'
    carte.innerHTML = '<div class="verdict">' + (a.droit ? 'Produit scalaire nul' : a.def > 0 ? 'Produit scalaire positif' : 'Produit scalaire négatif') + '</div><div>' + ligne1 + '</div><div>' + ligne2 + '</div>'
  }
}

if (!customElements.get('produit-scalaire-projection-widget')) customElements.define('produit-scalaire-projection-widget', ProduitScalaireProjectionWidget)
