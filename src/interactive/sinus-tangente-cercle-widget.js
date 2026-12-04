/* ================================================================
 * <sinus-tangente-cercle-widget> — atelier « sin x < x < tan x sur le
 * cercle » (5e (6h), « Limites et asymptotes », point « Limites des
 * fonctions trigonométriques » ; manuel : synthèse 23, fig. 56 et 57).
 * Sur le cercle trigonométrique, pour x dans ]0 ; π⁄2[ :
 *   [MB] mesure sin x, l'arc AM mesure x (radians), [AT] mesure tan x.
 * Les trois longueurs sont aussi « redressées » côte à côte, à la même
 * échelle : on voit sin x < x < tan x. En divisant par sin x (> 0) puis
 * en passant aux inverses : cos x < sin x ⁄ x < 1. Une règle graduée de
 * 0 à 1 montre cos x et sin x ⁄ x qui se resserrent vers 1 quand x
 * s'approche de 0 (théorème du sandwich).
 * Distinct de `tangente-cercle-widget` (« Fonctions trigonométriques »),
 * qui trace le graphique de tan x.
 * x de 0,01 à 1,55 rad au pas de 0,01 (curseur, − / +, clavier, boutons
 * rapides, ou glisser M sur le quart de cercle). Fenêtre FIXE : une unité
 * = le rayon, hauteur jusqu'à 2 (au-delà, T sort du cadre : flèche).
 * Web Component (Shadow DOM).
 * ================================================================ */
import { styleKatex, tex, texNombre, txtNombre, CSS_BASE } from './katex-shadow.js'
import { curseurHTML, majCurseur, borner } from './variables-aleatoires-commun.js'
import { CSS_LIEUX } from './lieux-geometriques-commun.js'
import { CSS_STAT, el, texte } from './statistique-deux-variables-commun.js'
import { insecables } from './nombres-reels-suites-commun.js'

var KMIN = 1, KMAX = 155 // x = k / 100 rad
var DEFAUT = 80 // x = 0,8
var U = 130 // px par unité (rayon du cercle)
var YMAX = 2 // hauteur visible au-dessus de l'axe
var MH = 26 // marge du haut
var OX = 38, CY = MH + YMAX * U // centre O
var AX = OX + U // abscisse de A et de la tangente
var BX0 = AX + 52, BPAS = 40 // trois barres « redressées »
var RY = CY + 62 // règle de 0 à 1
var RX0 = OX, RX1 = BX0 + 2 * BPAS + 24
var L = RX1 + 22
var H = RY + 46
var RAPIDES = [100, 50, 10, 1]

function cx(x) { return OX + x * U }
function py(y) { return CY - y * U }
function rx(v) { return RX0 + v * (RX1 - RX0) }
/** x = k/100 en LaTeX (virgule) et en texte. */
function texX(k) { return texNombre(k / 100, 2) }
function txtX(k) { return txtNombre(k / 100, 2) }
/** Décimales à écrire pour qu'un écart `e` > 0 reste visible (au moins 4). */
function decimales(e) { return Math.max(4, Math.ceil(-Math.log10(e)) + 1) }

var TEMPLATE = document.createElement('template')
TEMPLATE.innerHTML =
  '<style>' + CSS_BASE + CSS_LIEUX + CSS_STAT +
  '.figure svg{max-width:440px;}' +
  '.cercle{fill:none;stroke:var(--ink-soft,#51626f);stroke-width:1.5;}' +
  '.tangente{stroke:var(--ink-faint,#9aa7b1);stroke-width:1.4;}' +
  '.rayon{stroke:var(--ink,#182430);stroke-width:1.6;}' +
  '.droite-ot{stroke:var(--ink-soft,#51626f);stroke-width:1.2;stroke-dasharray:5 4;}' +
  '.seg-sin{stroke:var(--sky,#2f6fb0);stroke-width:5;stroke-linecap:butt;}' +
  '.seg-tan{stroke:var(--rose,#b23a7a);stroke-width:5;stroke-linecap:butt;}' +
  '.arc-x{fill:none;stroke:var(--accent,#b65c1f);stroke-width:5;stroke-linecap:butt;}' +
  '.seg-cos{stroke:var(--plan,#5b4ea3);stroke-width:4;stroke-linecap:butt;}' +
  '.angle{fill:none;stroke:var(--accent,#b65c1f);stroke-width:1.3;}' +
  '.barre-sin{fill:var(--sky,#2f6fb0);}.barre-x{fill:var(--accent,#b65c1f);}.barre-tan{fill:var(--rose,#b23a7a);}' +
  '.base{stroke:var(--ink-soft,#51626f);stroke-width:1.2;}' +
  '.regle{stroke:var(--ink-soft,#51626f);stroke-width:1.4;}' +
  '.ecart{fill:var(--good,#2f7a4f);fill-opacity:0.16;}' +
  '.pt-cos{fill:var(--plan,#5b4ea3);}.pt-q{fill:var(--good,#2f7a4f);}' +
  '.fleche-rose{fill:var(--rose,#b23a7a);}' +
  '.prise-m{fill:transparent;cursor:grab;}' +
  '.rapides{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;align-items:center;margin:0 0 10px;}' +
  '.rapides .etiquette{width:100%;text-align:center;}' +
  '.ligne-chaine{font-size:1.02rem;min-height:3.2em;display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:0 6px;}' +
  '.legende{display:flex;flex-wrap:wrap;gap:4px 14px;justify-content:center;font-size:0.86rem;margin:0 0 8px;}' +
  '.legende span{display:inline-flex;align-items:center;gap:5px;}' +
  '.legende i{display:inline-block;width:18px;height:5px;}' +
  '</style>' +
  '<p class="consigne">Fais tourner M sur le quart de cercle (glisse-le, ou utilise le curseur). Compare les trois longueurs.</p>' +
  '<p class="legende" aria-hidden="true"><span><i style="background:var(--sky,#2f6fb0)"></i>[MB] = sin x</span>' +
  '<span><i style="background:var(--accent,#b65c1f)"></i>arc AM = x</span>' +
  '<span><i style="background:var(--rose,#b23a7a)"></i>[AT] = tan x</span></p>' +
  '<div class="figure"><svg id="svg" class="glisser" viewBox="0 0 ' + L + ' ' + H + '" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Cercle trigonométrique : sinus, arc et tangente"></svg></div>' +
  '<div class="reglages">' + curseurHTML('x', 'Angle x en radians', KMIN, KMAX, 1) + '</div>' +
  '<div class="rapides"><span class="etiquette">Approche-toi de 0 :</span>' +
  RAPIDES.map(function (k) { return '<button class="btn" data-k="' + k + '" aria-pressed="false">x = ' + txtX(k) + '</button>' }).join('') +
  '</div>' +
  '<p class="formule ligne-chaine" id="chaine1" aria-live="polite"></p>' +
  '<p class="formule ligne-chaine" id="chaine2"></p>' +
  '<div class="panneau" id="infos" aria-live="polite"></div>' +
  '<div class="rapides"><button class="btn" id="reset">Réinitialiser</button></div>'

class SinusTangenteCercleWidget extends HTMLElement {
  constructor() {
    super()
    var sh = this.attachShadow({ mode: 'open' })
    sh.appendChild(styleKatex())
    sh.appendChild(TEMPLATE.content.cloneNode(true))
    this._sh = sh
    this._k = DEFAUT
  }

  connectedCallback() {
    if (this._monte) return
    this._monte = true
    var self = this, sh = this._sh, svg = sh.getElementById('svg')
    function regler(k) { k = borner(Math.round(k), KMIN, KMAX); if (k !== self._k) { self._k = k; self._rendre() } }
    sh.getElementById('x').addEventListener('input', function (e) { regler(parseFloat(e.target.value)) })
    sh.getElementById('x-moins').addEventListener('click', function () { regler(self._k - 1) })
    sh.getElementById('x-plus').addEventListener('click', function () { regler(self._k + 1) })
    sh.querySelectorAll('[data-k]').forEach(function (b) {
      b.addEventListener('click', function () { regler(parseInt(b.getAttribute('data-k'), 10)) })
    })
    sh.getElementById('reset').addEventListener('click', function () { self._k = DEFAUT; self._rendre() })
    // Glisser M : angle du pointeur autour de O (rectangle affiché + viewBox, juste sous le `zoom` de l'épinglage).
    var prise = false
    function local(e) {
      var r = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal
      if (!r.width || !r.height) return null
      return { x: vb.x + (e.clientX - r.left) * vb.width / r.width, y: vb.y + (e.clientY - r.top) * vb.height / r.height }
    }
    function kDepuis(q) {
      var dx = q.x - OX, dy = CY - q.y
      if (Math.hypot(dx, dy) < 6) return null
      return Math.round(Math.atan2(dy, Math.max(dx, 0.0001)) * 100)
    }
    svg.addEventListener('pointerdown', function (e) {
      var q = local(e)
      if (!q) return
      // seulement près du quart de cercle (pas sur les barres ni sur la règle)
      var d = Math.hypot(q.x - OX, q.y - CY)
      if (q.x > AX + 20 || q.y > CY + 12 || d < U - 40 || d > U + 40) return
      var k = kDepuis(q)
      if (k === null) return
      e.preventDefault()
      prise = true
      try { svg.setPointerCapture(e.pointerId) } catch (err) { /* rien */ }
      regler(k)
    })
    svg.addEventListener('pointermove', function (e) {
      if (!prise) return
      e.preventDefault()
      var q = local(e)
      if (!q) return
      var k = kDepuis(q)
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
    var sh = this._sh, k = this._k, x = k / 100
    var s = Math.sin(x), c = Math.cos(x), t = Math.tan(x), q = s / x
    majCurseur(sh, 'x', k, 'x=' + texX(k))
    sh.getElementById('x').setAttribute('aria-valuetext', 'x égale ' + txtX(k) + ' radian' + (k >= 200 ? 's' : ''))
    sh.querySelectorAll('[data-k]').forEach(function (b) { b.setAttribute('aria-pressed', String(parseInt(b.getAttribute('data-k'), 10) === k)) })

    var svg = sh.getElementById('svg')
    svg.innerHTML = ''
    var defs = el('defs', {}, svg)
    var mk = el('marker', { id: 'fleche', markerWidth: '8', markerHeight: '8', refX: '6', refY: '4', orient: 'auto' }, defs)
    el('path', { d: 'M0,0 L8,4 L0,8 Z', class: 'fleche-axe' }, mk)

    // ---------- Cercle (premier quadrant) ----------
    el('line', { x1: OX - 14, y1: CY, x2: AX + 30, y2: CY, class: 'axe', 'marker-end': 'url(#fleche)' }, svg)
    el('line', { x1: OX, y1: CY + 14, x2: OX, y2: py(1.18).toFixed(1), class: 'axe', 'marker-end': 'url(#fleche)' }, svg)
    var a0 = -0.1, a1 = Math.PI / 2 + 0.1
    el('path', { d: 'M' + cx(Math.cos(a0)).toFixed(1) + ',' + py(Math.sin(a0)).toFixed(1) + ' A' + U + ',' + U + ' 0 0 0 ' + cx(Math.cos(a1)).toFixed(1) + ',' + py(Math.sin(a1)).toFixed(1), class: 'cercle' }, svg)
    // tangente en A
    el('line', { x1: AX, y1: CY + 12, x2: AX, y2: MH - 8, class: 'tangente' }, svg)
    var M = [cx(c), py(s)]
    var tVisible = t <= YMAX + 1e-9
    var tb = Math.min(t, YMAX + 0.08)
    // droite (OT), prolongée au-delà de M jusqu'à T (ou jusqu'au haut du cadre)
    var fin = tVisible ? [AX, py(t)] : [OX + (YMAX + 0.08) / t * U, py(YMAX + 0.08)]
    el('line', { x1: M[0].toFixed(1), y1: M[1].toFixed(1), x2: fin[0].toFixed(1), y2: fin[1].toFixed(1), class: 'droite-ot' }, svg)
    // [OB] = cos x, [OM] rayon
    el('line', { x1: OX, y1: CY, x2: M[0].toFixed(1), y2: CY, class: 'seg-cos' }, svg)
    el('line', { x1: OX, y1: CY, x2: M[0].toFixed(1), y2: M[1].toFixed(1), class: 'rayon' }, svg)
    // angle x au centre
    var ra = Math.min(26, U * 0.2)
    el('path', { d: 'M' + (OX + ra) + ',' + CY + ' A' + ra + ',' + ra + ' 0 0 0 ' + (OX + ra * c).toFixed(1) + ',' + (CY - ra * s).toFixed(1), class: 'angle' }, svg)
    // [MB] = sin x, arc AM = x, [AT] = tan x
    el('line', { x1: M[0].toFixed(1), y1: CY, x2: M[0].toFixed(1), y2: M[1].toFixed(1), class: 'seg-sin' }, svg)
    el('path', { d: 'M' + AX + ',' + CY + ' A' + U + ',' + U + ' 0 0 0 ' + M[0].toFixed(2) + ',' + M[1].toFixed(2), class: 'arc-x' }, svg)
    el('line', { x1: AX, y1: CY, x2: AX, y2: py(tb).toFixed(1), class: 'seg-tan' }, svg)
    if (!tVisible) el('path', { d: 'M' + AX + ',' + (MH - 12) + ' l-6,10 h12 z', class: 'fleche-rose' }, svg)
    // points et noms
    el('circle', { cx: OX, cy: CY, r: 2.6, class: 'pt' }, svg)
    texte(svg, OX - 6, CY + 16, 'O', 'et et-petit', 'end')
    texte(svg, AX + 5, CY + 16, 'A', 'et et-petit', 'start')
    if (AX - M[0] > 12) texte(svg, M[0], CY + 16, 'B', 'et et-petit et-plan', 'middle')
    else texte(svg, M[0] - 4, CY + 16, 'B', 'et et-petit et-plan', 'end')
    el('circle', { cx: M[0].toFixed(1), cy: M[1].toFixed(1), r: 6, class: 'pt-acc' }, svg)
    el('circle', { cx: M[0].toFixed(1), cy: M[1].toFixed(1), r: 22, class: 'prise-m' }, svg)
    texte(svg, M[0] - 9, M[1] - 8, 'M', 'et et-acc', 'end')
    if (tVisible) {
      el('circle', { cx: AX, cy: py(t).toFixed(1), r: 4.5, class: 'pt-rose' }, svg)
      // près de A (x petit), T passe au-dessus : jamais sur la flèche de l'axe
      texte(svg, AX + 8, t < 0.2 ? py(t) - 12 : py(t) + 5, 'T', 'et et-rose', 'start')
    } else {
      texte(svg, AX + 8, MH - 2, 'T plus haut', 'et et-petit et-rose', 'start')
    }
    // nom de l'angle
    if (k >= 12) texte(svg, OX + (ra + 10) * Math.cos(x / 2), CY - (ra + 10) * Math.sin(x / 2) + 4, 'x', 'et et-petit et-acc', 'middle')

    // ---------- Les trois longueurs redressées ----------
    el('line', { x1: BX0 - 18, y1: CY, x2: BX0 + 2 * BPAS + 18, y2: CY, class: 'base' }, svg)
    ;[[s, 'barre-sin', 'sin x', 'et-sky'], [x, 'barre-x', 'x', 'et-acc'], [t, 'barre-tan', 'tan x', 'et-rose']].forEach(function (b, i) {
      var bx = BX0 + i * BPAS, v = Math.min(b[0], YMAX + 0.08)
      el('rect', { x: bx - 8, y: py(v).toFixed(1), width: 16, height: Math.max(0.6, v * U).toFixed(1), class: b[1] }, svg)
      if (b[0] > YMAX + 0.08) el('path', { d: 'M' + bx + ',' + (MH - 12) + ' l-7,10 h14 z', class: 'fleche-rose' }, svg)
      texte(svg, bx, CY + 16, b[2], 'et et-petit ' + b[3], 'middle')
    })

    // ---------- Règle de 0 à 1 : cos x < sin x ⁄ x < 1 ----------
    el('rect', { x: rx(c).toFixed(1), y: RY - 9, width: Math.max(0.5, rx(1) - rx(c)).toFixed(1), height: 18, class: 'ecart' }, svg)
    el('line', { x1: RX0, y1: RY, x2: RX1, y2: RY, class: 'regle' }, svg)
    ;[0, 0.5, 1].forEach(function (g) {
      el('line', { x1: rx(g).toFixed(1), y1: RY - 5, x2: rx(g).toFixed(1), y2: RY + 5, class: 'tick' }, svg)
      texte(svg, rx(g), RY + 20, txtNombre(g, 1), 'graduation', g === 0 ? 'start' : g === 1 ? 'end' : 'middle')
    })
    el('circle', { cx: rx(c).toFixed(1), cy: RY, r: 5, class: 'pt-cos' }, svg)
    el('circle', { cx: rx(q).toFixed(1), cy: RY, r: 5, class: 'pt-q' }, svg)
    // cos x sous la règle, à gauche de son point ; sin x ⁄ x au-dessus
    texte(svg, borner(rx(c), RX0 + 22, RX1 - 22), RY + 38, 'cos x', 'et et-petit et-plan', 'middle')
    texte(svg, borner(rx(q), RX0 + 30, RX1 - 30), RY - 13, 'sin x ⁄ x', 'et et-petit et-good', 'middle')
    svg.setAttribute('aria-label', 'Cercle trigonométrique, x = ' + txtX(k) + ' radian. sin x ≈ ' + txtNombre(s, 4) + ', tan x ≈ ' + txtNombre(t, 4) + ', cos x ≈ ' + txtNombre(c, 4) + ', sin x sur x ≈ ' + txtNombre(q, 4))

    // ---------- Chaînes d'inégalités ----------
    var XS = texX(k)
    // assez de décimales pour que les trois membres restent différents quand x s'approche de 0
    var d1 = decimales(Math.min(x - s, t - x)), d2 = decimales(Math.min(1 - q, q - c))
    sh.getElementById('chaine1').innerHTML = tex('\\sin ' + XS + '\\approx ' + texNombre(s, d1)) + ' ' + tex('<' + XS) + ' ' + tex('<\\tan ' + XS + '\\approx ' + texNombre(t, d1))
    sh.getElementById('chaine2').innerHTML = tex('\\cos ' + XS + '\\approx ' + texNombre(c, d2)) + ' ' + tex('<\\dfrac{\\sin ' + XS + '}{' + XS + '}\\approx ' + texNombre(q, d2)) + ' ' + tex('<1')

    // ---------- Panneau ----------
    var NB = ' '
    var h = '<p class="titre-panneau">Ce que montre la figure</p>'
    h += '<p class="ligne">Le cercle a pour rayon 1. L’angle ' + tex('x') + ' est en radians' + NB + ': l’arc ' + tex('AM') + ' mesure ' + tex('x') + '.</p>'
    h += '<p class="ligne"><span class="c-sky">[MB] mesure ' + tex('\\sin x') + '</span>, <span class="c-acc">l’arc mesure ' + tex('x') + '</span>, <span class="c-rose">[AT] mesure ' + tex('\\tan x') + '</span>' + (tVisible ? '' : ' (T est plus haut que le cadre)') + '. On lit sur la figure' + NB + ': ' + tex('\\sin x<x<\\tan x') + '.</p>'
    h += '<p class="ligne">On divise par ' + tex('\\sin x') + ', qui est positif' + NB + ': ' + tex('1<\\dfrac{x}{\\sin x}<\\dfrac{1}{\\cos x}') + '. On passe aux inverses, qui changent le sens' + NB + ': ' + tex('\\cos x<\\dfrac{\\sin x}{x}<1') + '.</p>'
    if (k <= 5) h += '<p class="ligne"><span class="c-good">Les trois longueurs sont presque égales.</span> ' + tex('\\cos x') + ' est tout près de 1. Le quotient, coincé entre ' + tex('\\cos x') + ' et 1, est encore plus près de 1.</p>'
    else h += '<p class="ligne">Rapproche ' + tex('x') + ' de 0' + NB + ': ' + tex('\\cos x') + ' s’approche de 1. Le quotient ' + tex('\\dfrac{\\sin x}{x}') + ' est coincé entre les deux. Il s’approche donc aussi de 1' + NB + ': c’est le théorème du sandwich.</p>'
    h += '<p class="note">Pour ' + tex('x<0') + ', ' + tex('\\dfrac{\\sin(-x)}{-x}=\\dfrac{\\sin x}{x}') + '' + NB + ': le quotient prend les mêmes valeurs. La bande verte montre l’écart entre ' + tex('\\cos x') + ' et 1.</p>'
    sh.getElementById('infos').innerHTML = h
  }
}

if (!customElements.get('sinus-tangente-cercle-widget')) customElements.define('sinus-tangente-cercle-widget', SinusTangenteCercleWidget)
