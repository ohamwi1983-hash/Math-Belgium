/* ================================================================
 * <onde-sonore-widget> — atelier « Le son : période, fréquence et
 * longueur d'onde » (5e (6h), « Fonctions trigonométriques », point
 * « Le son, le courant alternatif et les marées » ; manuel : ex. 15).
 * Un son pur (diapason) est une sinusoïde : p(t) = A sin(2πft), pression
 * en pascals (Pa), t en secondes. L'élève règle la fréquence f (20 Hz à
 * 4 000 Hz) et l'amplitude A ; il lit la période T = 1⁄f sur la courbe et
 * la longueur d'onde λ = v·T (v = 344 m/s dans l'air) sur la bande « le
 * son dans l'air » : en une période, le son parcourt λ. Un 2e son se
 * compare au premier (le plus aigu a la plus grande fréquence). Le
 * manuel note la longueur d'onde T et la période p : ici T = période,
 * λ = longueur d'onde (comme sa synthèse 10). Fenêtres FIXES au choix :
 * 50 ms, 10 ms, 2 ms ou 0,5 ms (la bande dure autant : 344 m/s × fenêtre).
 * Web Component (Shadow DOM).
 * ================================================================ */
import { styleKatex, tex, texNombre, CSS_BASE } from './katex-shadow.js'
import { curseurHTML, majCurseur, borner } from './variables-aleatoires-commun.js'
import { CSS_LIEUX } from './lieux-geometriques-commun.js'
import { CSS_STAT, el, texte } from './statistique-deux-variables-commun.js'
import { insecables, nb } from './nombres-reels-suites-commun.js'

var V = 344 // m/s
var FREQS = (function () {
  var t = [], f
  for (f = 20; f < 100; f += 5) t.push(f)
  for (f = 100; f < 1000; f += 10) t.push(f)
  for (f = 1000; f <= 4000; f += 50) t.push(f)
  return t
})()
var FENETRES = [
  { ms: 50, pas: 10, txt: '50 ms' },
  { ms: 10, pas: 2, txt: '10 ms' },
  { ms: 2, pas: 0.4, txt: '2 ms' },
  { ms: 0.5, pas: 0.1, txt: '0,5 ms' },
]
var L = 460, X0 = 52, X1 = 440, YH = 22, PY = 64 // px par pascal
var YC = YH + 1.25 * PY // ordonnée p = 0
var YB = YC + 1.25 * PY // bas du graphique
var BANDE = 30, PAS_BANDE = BANDE + 46
var DEFAUT = { f: 440, f2: 880, a: 0.6, a2: 0.6, fen: 1, deux: false }

function indice(f) { var i = FREQS.indexOf(f); return i < 0 ? 0 : i }
/** Nombre en texte courant : nb à d décimales, ou d chiffres significatifs pour les petits. */
function sig(x, n) {
  if (x === 0) return '0'
  var e = Math.floor(Math.log10(Math.abs(x)))
  var d = Math.max(0, n - 1 - e)
  return nb(x, Math.min(d, 8))
}
function texSig(x, n) { return sig(x, n).replace(/\s/g, '\\,').replace(',', '{,}').replace('−', '-') }
/** Valeur décimale finie à d décimales ? */
function juste(x, d) { var f = Math.pow(10, d); return Math.abs(Math.round(x * f) - x * f) < 1e-7 }
function hauteur(f) { return f < 250 ? 'plutôt grave' : f <= 2000 ? 'médium' : 'plutôt aigu' }

var TEMPLATE = document.createElement('template')
TEMPLATE.innerHTML =
  '<style>' + CSS_BASE + CSS_LIEUX + CSS_STAT +
  '.figure svg{max-width:560px;}' +
  '.onde1{fill:none;stroke:var(--accent,#b65c1f);stroke-width:2.2;stroke-linejoin:round;}' +
  '.onde2{fill:none;stroke:var(--sky,#2f6fb0);stroke-width:2;stroke-linejoin:round;stroke-dasharray:7 3;}' +
  '.cadre-bande{fill:none;stroke:var(--line,#ccd8e0);stroke-width:1;}' +
  '.dense1{fill:var(--accent,#b65c1f);}' +
  '.dense2{fill:var(--sky,#2f6fb0);}' +
  '.accolade1{fill:none;stroke:var(--accent-ink,#7a3c11);stroke-width:1.6;}' +
  '.accolade2{fill:none;stroke:var(--sky-ink,#1f4e7d);stroke-width:1.6;}' +
  '.titre-bande{font-size:11.5px;fill:var(--ink-soft,#51626f);font-family:var(--sans,sans-serif);font-weight:600;}' +
  '.boutons{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:0 0 10px;}' +
  '.son2{display:contents;}.son2[hidden]{display:none !important;}' +
  '.message{font-size:0.86rem;color:var(--attn,#96650c);font-weight:600;text-align:center;margin:0 0 8px;min-height:2.7em;}' +
  '#formule{min-height:4.2em;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:2px;margin-bottom:4px;}' +
  '</style>' +
  '<p class="consigne">Règle la fréquence : la courbe de la pression et la bande « le son dans l’air » changent. Lis la période T et la longueur d’onde λ.</p>' +
  '<div class="rangee" role="group" aria-label="Fenêtre de temps" id="fenetres"><span class="etiquette">Fenêtre</span>' +
  FENETRES.map(function (w, i) { return '<button class="btn" data-fen="' + i + '">' + w.txt + '</button>' }).join('') + '</div>' +
  '<p class="formule" id="formule"></p>' +
  '<div class="figure"><svg id="svg" viewBox="0 0 ' + L + ' 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Pression en fonction du temps"></svg></div>' +
  '<p class="message" id="message" aria-live="polite"></p>' +
  '<div class="reglages">' + curseurHTML('f', 'Fréquence du son 1', 0, FREQS.length - 1, 1) + curseurHTML('a', 'Amplitude du son 1', 0.2, 1, 0.1) +
  '<div class="son2" id="reglages2">' + curseurHTML('f2', 'Fréquence du son 2', 0, FREQS.length - 1, 1) + curseurHTML('a2', 'Amplitude du son 2', 0.2, 1, 0.1) + '</div></div>' +
  '<div class="boutons"><button class="btn" id="deux" aria-pressed="false">Comparer avec un 2e son</button>' +
  '<button class="btn" id="diapason">La du diapason (440 Hz)</button><button class="btn" id="reset">Réinitialiser</button></div>' +
  '<div class="panneau" id="infos" aria-live="polite"></div>'

class OndeSonoreWidget extends HTMLElement {
  constructor() {
    super()
    var sh = this.attachShadow({ mode: 'open' })
    sh.appendChild(styleKatex())
    sh.appendChild(TEMPLATE.content.cloneNode(true))
    this._sh = sh
    this._etat = Object.assign({}, DEFAUT)
  }

  connectedCallback() {
    if (this._monte) return
    this._monte = true
    var self = this, sh = this._sh, e = this._etat
    function lierF(id, cle) {
      function regler(i) { e[cle] = FREQS[borner(Math.round(i), 0, FREQS.length - 1)]; self._rendre() }
      sh.getElementById(id).addEventListener('input', function (ev) { regler(parseFloat(ev.target.value)) })
      sh.getElementById(id + '-moins').addEventListener('click', function () { regler(indice(e[cle]) - 1) })
      sh.getElementById(id + '-plus').addEventListener('click', function () { regler(indice(e[cle]) + 1) })
    }
    function lierA(id, cle) {
      function regler(v) { e[cle] = borner(Math.round(v * 10) / 10, 0.2, 1); self._rendre() }
      sh.getElementById(id).addEventListener('input', function (ev) { regler(parseFloat(ev.target.value)) })
      sh.getElementById(id + '-moins').addEventListener('click', function () { regler(e[cle] - 0.1) })
      sh.getElementById(id + '-plus').addEventListener('click', function () { regler(e[cle] + 0.1) })
    }
    lierF('f', 'f'); lierA('a', 'a'); lierF('f2', 'f2'); lierA('a2', 'a2')
    sh.getElementById('fenetres').addEventListener('click', function (ev) {
      var b = ev.target.closest && ev.target.closest('[data-fen]')
      if (b) { e.fen = parseInt(b.getAttribute('data-fen'), 10); self._rendre() }
    })
    sh.getElementById('deux').addEventListener('click', function () { e.deux = !e.deux; self._rendre() })
    sh.getElementById('diapason').addEventListener('click', function () { e.f = 440; self._rendre() })
    sh.getElementById('reset').addEventListener('click', function () { Object.assign(e, DEFAUT); self._rendre() })
    this._rendre()
  }

  _rendre() {
    this._dessiner()
    insecables(this._sh)
  }

  _dessiner() {
    var sh = this._sh, e = this._etat, w = FENETRES[e.fen]
    var sons = [{ f: e.f, a: e.a, n: 1 }]
    if (e.deux) sons.push({ f: e.f2, a: e.a2, n: 2 })
    majCurseur(sh, 'f', indice(e.f), 'f=' + e.f + '\\text{ Hz}')
    majCurseur(sh, 'a', e.a, 'A=' + texNombre(e.a, 1) + '\\text{ Pa}')
    majCurseur(sh, 'f2', indice(e.f2), 'f_2=' + e.f2 + '\\text{ Hz}')
    majCurseur(sh, 'a2', e.a2, 'A_2=' + texNombre(e.a2, 1) + '\\text{ Pa}')
    ;['f', 'f2'].forEach(function (id) { var s = sh.getElementById(id); s.setAttribute('aria-valuetext', FREQS[parseInt(s.value, 10)] + ' hertz') })
    sh.getElementById('reglages2').hidden = !e.deux
    sh.getElementById('deux').setAttribute('aria-pressed', String(e.deux))
    sh.getElementById('deux').textContent = e.deux ? 'Retirer le 2e son' : 'Comparer avec un 2e son'
    sh.querySelectorAll('[data-fen]').forEach(function (b) { b.setAttribute('aria-pressed', String(parseInt(b.getAttribute('data-fen'), 10) === e.fen)) })
    sh.getElementById('formule').innerHTML = sons.map(function (s) {
      return tex((s.n === 2 ? 'p_2(t)' : 'p(t)') + '=' + texNombre(s.a, 1) + '\\,\\sin(2\\pi\\cdot ' + s.f + '\\,t)')
    }).map(function (h) { return '<span>' + h + '</span>' }).join('')

    // ---------- Figure ----------
    var svg = sh.getElementById('svg')
    svg.innerHTML = ''
    var hBandes = sons.length * PAS_BANDE
    var Htot = YB + 34 + hBandes + 10
    svg.setAttribute('viewBox', '0 0 ' + L + ' ' + Htot.toFixed(0))
    var defs = el('defs', {}, svg)
    var mk = el('marker', { id: 'fleche', markerWidth: '8', markerHeight: '8', refX: '6', refY: '4', orient: 'auto' }, defs)
    el('path', { d: 'M0,0 L8,4 L0,8 Z', class: 'fleche-axe' }, mk)
    var clip = el('clipPath', { id: 'cadre' }, defs)
    el('rect', { x: X0, y: YH - 4, width: X1 - X0, height: YB - YH + 8 }, clip)
    function tx(tms) { return X0 + tms / w.ms * (X1 - X0) }
    function py(p) { return YC - p * PY }
    // grille et axes
    var v
    for (v = -1; v <= 1.001; v += 0.5) {
      el('line', { x1: X0, y1: py(v).toFixed(1), x2: X1, y2: py(v).toFixed(1), class: 'grille' }, svg)
      el('line', { x1: X0 - 3, y1: py(v).toFixed(1), x2: X0, y2: py(v).toFixed(1), class: 'tick' }, svg)
      texte(svg, X0 - 6, py(v) + 4, nb(v, 1), 'graduation', 'end')
    }
    for (var i = 1; i <= 5; i++) {
      var xt = tx(i * w.pas)
      el('line', { x1: xt.toFixed(1), y1: YH, x2: xt.toFixed(1), y2: YB, class: 'grille' }, svg)
      el('line', { x1: xt.toFixed(1), y1: YC - 3, x2: xt.toFixed(1), y2: YC + 3, class: 'tick' }, svg)
      texte(svg, xt + (i === 5 ? -2 : 0), YB + 14, nb(i * w.pas, 1), 'graduation', i === 5 ? 'end' : 'middle')
    }
    texte(svg, X0, YB + 14, '0', 'graduation', 'middle')
    el('line', { x1: X0, y1: YC, x2: X1 + 14, y2: YC, class: 'axe', 'marker-end': 'url(#fleche)' }, svg)
    el('line', { x1: X0, y1: YB, x2: X0, y2: YH - 10, class: 'axe', 'marker-end': 'url(#fleche)' }, svg)
    texte(svg, X1 + 14, YB + 28, 't (ms)', 'nom-axe', 'end')
    texte(svg, X0 + 6, YH - 6, 'p (Pa)', 'nom-axe', 'start')
    var g = el('g', { 'clip-path': 'url(#cadre)' }, svg)
    var messages = []
    sons.forEach(function (s) {
      var n = 1600, d = ''
      for (var j = 0; j <= n; j++) {
        var tms = w.ms * j / n, p = s.a * Math.sin(2 * Math.PI * s.f * tms / 1000)
        d += (j ? 'L' : 'M') + tx(tms).toFixed(2) + ',' + py(p).toFixed(2)
      }
      el('path', { d: d, class: 'onde' + s.n }, g)
      var Tms = 1000 / s.f, larg = Tms / w.ms * (X1 - X0)
      var nom = sons.length > 1 ? 'du son ' + s.n : ''
      if (larg < 16) messages.push('Courbe ' + nom + ' trop serrée pour y lire T' + ' : choisis une fenêtre plus courte.')
      else if (Tms * 1.25 > w.ms) messages.push('Une période ' + nom + ' ne tient pas dans la fenêtre' + ' : choisis une fenêtre plus longue.')
      else {
        // accolade T entre deux maximums successifs (t = T/4 et 5T/4)
        var xa = tx(Tms / 4), xb = tx(5 * Tms / 4), ya = py(s.a) - 8 - (s.n === 2 ? 0 : 0)
        if (s.n === 2) ya = py(-s.a) + 8
        var sens = s.n === 2 ? 1 : -1
        el('path', { d: 'M' + xa.toFixed(1) + ',' + (ya - sens * 6).toFixed(1) + ' V' + ya.toFixed(1) + ' H' + xb.toFixed(1) + ' V' + (ya - sens * 6).toFixed(1), class: 'accolade' + s.n }, svg)
        texte(svg, (xa + xb) / 2, ya + sens * 6 + (sens > 0 ? 6 : 0), (sons.length > 1 ? 'T' + (s.n === 2 ? '₂' : '₁') : 'T') + (juste(Tms, 3) ? ' = ' : ' ≈ ') + sig(Tms, 3) + ' ms', 'et et-petit ' + (s.n === 2 ? 'et-sky' : 'et-acc'), 'middle')
      }
    })
    // bandes « le son dans l'air » (même durée que la fenêtre : 344 m/s × fenêtre)
    var longueur = V * w.ms / 1000 // m
    sons.forEach(function (s, idx) {
      var y0 = YB + 34 + idx * PAS_BANDE + 14
      texte(svg, X0, y0 - 5, 'Le son ' + (sons.length > 1 ? s.n + ' ' : '') + 'dans l’air (de 0 à ' + sig(longueur, 3) + ' m) : couleur forte = pression haute', 'titre-bande', 'start')
      var lam = V / s.f, pas = 2
      for (var x = X0; x < X1; x += pas) {
        var dist = (x + pas / 2 - X0) / (X1 - X0) * longueur
        var p = Math.sin(2 * Math.PI * dist / lam)
        var op = 0.06 + 0.5 * s.a * (p + 1) / 2
        el('rect', { x: x.toFixed(1), y: y0.toFixed(1), width: pas + 0.3, height: BANDE, class: 'dense' + s.n, 'fill-opacity': op.toFixed(3) }, svg)
      }
      el('rect', { x: X0, y: y0.toFixed(1), width: X1 - X0, height: BANDE, class: 'cadre-bande' }, svg)
      var larg = lam / longueur * (X1 - X0)
      if (larg >= 16 && lam * 1.25 <= longueur) {
        // maximums de pression en dist = λ/4 et 5λ/4
        var xa = X0 + (lam / 4) / longueur * (X1 - X0), xb = X0 + (5 * lam / 4) / longueur * (X1 - X0), yb = y0 + BANDE + 6
        el('path', { d: 'M' + xa.toFixed(1) + ',' + (yb - 5) + ' V' + yb + ' H' + xb.toFixed(1) + ' V' + (yb - 5), class: 'accolade' + s.n }, svg)
        texte(svg, (xa + xb) / 2, yb + 12, (sons.length > 1 ? 'λ' + (s.n === 2 ? '₂' : '₁') : 'λ') + (juste(lam, 3) ? ' = ' : ' ≈ ') + sig(lam, 3) + ' m', 'et et-petit ' + (s.n === 2 ? 'et-sky' : 'et-acc'), 'middle')
      }
    })
    svg.setAttribute('aria-label', 'Pression du son en fonction du temps, fenêtre de ' + w.txt + ' : ' + sons.map(function (s) { return s.f + ' hertz' }).join(' et '))
    sh.getElementById('message').textContent = messages.join(' ')

    // ---------- Panneau ----------
    var NB = ' ', h = ''
    sons.forEach(function (s) {
      var T = 1 / s.f, Tms = 1000 * T, lam = V * T
      var ind = sons.length > 1 ? (s.n === 2 ? '_2' : '_1') : ''
      var cls = s.n === 2 ? 'c-sky' : 'c-acc'
      h += '<p class="titre-panneau">' + (sons.length > 1 ? '<span class="' + cls + '">Son ' + s.n + '</span>' : 'Le son') + '</p>'
      h += '<p class="ligne">Fréquence' + NB + ': ' + tex('f' + ind + '=' + s.f + '\\text{ Hz}') + ' (' + s.f + ' vibrations par seconde)' + NB + ': un son ' + hauteur(s.f) + '.</p>'
      h += '<p class="ligne">Période' + NB + ': ' + tex('T' + ind + '=\\dfrac{1}{f' + ind + '}=\\dfrac{1}{' + s.f + '}\\text{ s}' + (juste(Tms, 3) ? '=' : '\\approx ') + texSig(Tms, 3) + '\\text{ ms}') + '.</p>'
      h += '<p class="ligne">Longueur d’onde' + NB + ': ' + tex('\\lambda' + ind + '=v\\cdot T' + ind + '=\\dfrac{344}{' + s.f + '}' + (juste(lam, 3) ? '=' : '\\approx ') + texSig(lam, 3) + '\\text{ m}') + '.</p>'
    })
    if (sons.length > 1) {
      var a = sons[0], b = sons[1], cmp
      if (a.f === b.f) cmp = 'Les deux sons ont la même fréquence' + NB + ': même période, même longueur d’onde, même hauteur. Seule l’amplitude peut changer (son plus ou moins fort).'
      else {
        var haut = a.f > b.f ? a : b, bas = a.f > b.f ? b : a
        cmp = 'Le son ' + haut.n + ' est le plus aigu' + NB + ': sa fréquence est plus grande, sa période et sa longueur d’onde sont plus courtes.'
        if (haut.f === 2 * bas.f) cmp += ' Fréquence double' + NB + ': il sonne une octave plus haut.'
      }
      h += '<p class="ligne"><strong>Comparaison' + NB + ':</strong> ' + cmp + '</p>'
    }
    h += '<p class="note">' + tex('v=344\\text{ m/s}') + ' est la vitesse du son dans l’air. En une période ' + tex('T') + ', le son avance de ' + tex('\\lambda') + '. L’amplitude ' + tex('A') + ' règle la force du son (fort ou faible)' + NB + '; la hauteur (grave ou aigu) ne dépend que de ' + tex('f') + '.</p>'
    sh.getElementById('infos').innerHTML = h
  }
}

if (!customElements.get('onde-sonore-widget')) customElements.define('onde-sonore-widget', OndeSonoreWidget)
