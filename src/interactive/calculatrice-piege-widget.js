/* ================================================================
 * <calculatrice-piege-widget> — atelier « Le piège de la calculatrice »
 * (5e (6h), « Limites et asymptotes », point « Polynômes et fonctions
 * rationnelles en un réel » ; manuel : exercice 25, fig. 81 à 83).
 * f(x) = ((40 + x¹⁶)² − 1600) ⁄ x¹⁶ = x¹⁶ + 80 pour x ≠ 0 : la limite
 * en 0 vaut 80. Calculée TELLE QUELLE par une machine qui ne garde
 * qu'un nombre fixe de chiffres, l'expression donne des valeurs fausses
 * près de 0 (40 + x¹⁶ = 40 dès que x¹⁶ est trop petit), puis 0.
 * Machines au choix : 10 chiffres, 15 chiffres (comme une Casio Graph
 * Math+ en interne), ordinateur (flottants binaires « double », ≈ 16
 * chiffres : les valeurs du logiciel graphique du manuel). Les machines
 * décimales sont SIMULÉES exactement (entiers BigInt) : chaque résultat
 * intermédiaire est arrondi à N chiffres significatifs (au plus proche).
 * Figure : courbe « telle quelle » contre x¹⁶ + 80 (point vide en
 * (0 ; 80)), deux fenêtres FIXES (large / zoom près de 0, comme les
 * fig. 81 et 82). Tableau du manuel (x = 0,6 … 0,01), calcul pas à pas
 * pour un x choisi au curseur. Web Component (Shadow DOM).
 * ================================================================ */
import { styleKatex, tex, texNombre, CSS_BASE } from './katex-shadow.js'
import { curseurHTML, majCurseur, borner } from './variables-aleatoires-commun.js'
import { CSS_LIEUX } from './lieux-geometriques-commun.js'
import { CSS_STAT, el, texte } from './statistique-deux-variables-commun.js'
import { insecables, CSS_RS } from './nombres-reels-suites-commun.js'

/* ---------------- Décimaux exacts : valeur = m · 10^e (m BigInt) ---------------- */
var DIX = 10n
function puissanceDix(n) { return DIX ** BigInt(n) }
function absB(m) { return m < 0n ? -m : m }
function nbChiffres(m) { return absB(m).toString().length }
function normer(d) {
  var m = d.m, e = d.e
  if (m === 0n) return { m: 0n, e: 0 }
  while (m % DIX === 0n) { m /= DIX; e++ }
  return { m: m, e: e }
}
/** « 0.37 », « 4.3e-9 », « 80 » → décimal exact. */
function lire(s) {
  s = String(s).toLowerCase()
  var exp = 0, i = s.indexOf('e')
  if (i >= 0) { exp = parseInt(s.slice(i + 1), 10); s = s.slice(0, i) }
  var neg = s[0] === '-'
  if (neg) s = s.slice(1)
  var p = s.indexOf('.'), dec = 0
  if (p >= 0) { dec = s.length - p - 1; s = s.slice(0, p) + s.slice(p + 1) }
  var m = BigInt(s || '0')
  return normer({ m: neg ? -m : m, e: exp - dec })
}
/** Arrondi à n chiffres significatifs (au plus proche, la moitié vers l'extérieur). */
function arrondir(d, n) {
  var nd = nbChiffres(d.m)
  if (d.m === 0n || nd <= n) return normer(d)
  var p = puissanceDix(nd - n), q = d.m / p, r = d.m % p
  if (absB(r) * 2n >= p) q += d.m < 0n ? -1n : 1n
  return normer({ m: q, e: d.e + nd - n })
}
function plus(a, b) {
  var e = Math.min(a.e, b.e)
  return normer({ m: a.m * puissanceDix(a.e - e) + b.m * puissanceDix(b.e - e), e: e })
}
function moins(a, b) { return plus(a, { m: -b.m, e: b.e }) }
function fois(a, b) { return normer({ m: a.m * b.m, e: a.e + b.e }) }
function divise(a, b, n) {
  var P = n + 6 + nbChiffres(b.m)
  return arrondir({ m: (a.m * puissanceDix(P)) / b.m, e: a.e - b.e - P }, n)
}
function enNombre(d) { return parseFloat(d.m.toString() + 'e' + d.e) }
function puissance16(x) { var a = x; for (var i = 0; i < 4; i++) a = fois(a, a); return a }

var QUARANTE = lire('40'), MILLE6 = lire('1600'), QUATREVINGT = lire('80')

/** Calcul « tel quel » : x¹⁶, 40 + x¹⁶, (…)², − 1600, ÷ x¹⁶. `n` = chiffres gardés ; 0 = ordinateur (double). */
export function calculMachine(xs, n) {
  if (!n) {
    var x = Number(xs), a = Math.pow(x, 16), b = 40 + a, c = b * b, d = c - 1600
    return [a, b, c, d, d / a].map(function (v) { return lire(String(v)) })
  }
  var A = arrondir(puissance16(lire(xs)), n)
  var B = arrondir(plus(QUARANTE, A), n)
  var C = arrondir(fois(B, B), n)
  var D = arrondir(moins(C, MILLE6), n)
  var R = D.m === 0n ? { m: 0n, e: 0 } : divise(D, A, n)
  return [A, B, C, D, R]
}
/** Valeur exacte de x¹⁶ + 80 (et de x¹⁶). */
function exacte(xs) { var a = puissance16(lire(xs)); return { a: a, f: plus(a, QUATREVINGT) } }

/* ---------------- Écritures ---------------- */
/** Chiffres et exposant décimal : valeur = 0,c₁c₂… · 10^(k+1), c₁ ≠ 0. */
function parties(d) { var s = absB(d.m).toString(); return { s: s, k: s.length - 1 + d.e, neg: d.m < 0n } }
/** Écriture décimale (virgule) ou scientifique ; `sig` = chiffres significatifs exactement (zéros gardés) ou rien. */
function ecrire(d, sig, mode) {
  var virg = mode === 'tex' ? '{,}' : ','
  if (d.m === 0n) return '0'
  var p = parties(sig ? arrondir(d, sig) : d), s = p.s
  if (sig) while (s.length < sig) s += '0'
  var sgn = p.neg ? (mode === 'tex' ? '-' : '−') : ''
  if (p.k < -4 || p.k > 8) {
    var man = s[0] + (s.length > 1 ? virg + s.slice(1) : '')
    if (mode === 'tex') return sgn + man + '\\cdot 10^{' + p.k + '}'
    return sgn + man + ' · 10' + String(p.k).split('').map(function (c) { return '⁰¹²³⁴⁵⁶⁷⁸⁹'['0123456789'.indexOf(c)] || '⁻' }).join('')
  }
  var ent, dec
  if (p.k >= 0) {
    if (s.length <= p.k + 1) { ent = s + '0'.repeat(p.k + 1 - s.length); dec = '' }
    else { ent = s.slice(0, p.k + 1); dec = s.slice(p.k + 1) }
  } else { ent = '0'; dec = '0'.repeat(-p.k - 1) + s }
  return sgn + ent + (dec ? virg + dec : '')
}
/** Comparaison de deux écritures de même gabarit : chiffres communs du début en vert, le reste souligné. */
function compare(machine, juste) {
  var i = 0
  while (i < machine.length && machine[i] === juste[i]) i++
  if (i === machine.length) return '<span class="chiffres-ok">' + machine + '</span>'
  // jamais une virgule seule en « bon » début
  var ok = machine.slice(0, i).replace(/,$/, '')
  return (ok ? '<span class="chiffres-ok">' + ok + '</span>' : '') + '<span class="chiffres-ko">' + machine.slice(ok.length) + '</span>'
}

/* ---------------- Figure ---------------- */
var W = 360, H = 300
var PX0 = 40, PX1 = W - 14, PY0 = 18, PY1 = H - 30
var YMIN = -10, YMAX = 130
var FENETRES = [{ x: 1.3, pas: 0.5, nom: 'x de −1,3 à 1,3' }, { x: 0.32, pas: 0.1, nom: 'zoom : x de −0,32 à 0,32' }]
var MACHINES = [{ n: 10, nom: '10 chiffres' }, { n: 15, nom: '15 chiffres (Casio)' }, { n: 0, nom: 'Ordinateur (≈ 16 chiffres)' }]
var TABLE = ['0.6', '0.5', '0.4', '0.3', '0.2', '0.1', '0.01']
var KMIN = 1, KMAX = 80, DEFAUT = 30
var MACHINE_DEFAUT = 2 // l'ordinateur : les valeurs du logiciel graphique du manuel (et du cours)

function px(x, X) { return PX0 + (x + X) / (2 * X) * (PX1 - PX0) }
function py(y) { return PY1 - (y - YMIN) / (YMAX - YMIN) * (PY1 - PY0) }
function texteX(k) { return (k / 100).toFixed(2).replace(/0+$/, '').replace(/\.$/, '') }

var TEMPLATE = document.createElement('template')
TEMPLATE.innerHTML =
  '<style>' + CSS_BASE + CSS_LIEUX + CSS_STAT + CSS_RS +
  '.figure svg{max-width:460px;}' +
  '.courbe-machine{fill:none;stroke:var(--rose,#b23a7a);stroke-width:1.6;stroke-linejoin:round;}' +
  '.courbe-juste{fill:none;stroke:var(--good,#2f7a4f);stroke-width:3;stroke-dasharray:7 4;stroke-linecap:round;}' +
  '.repere-x{stroke:var(--accent,#b65c1f);stroke-width:1.2;stroke-dasharray:3 3;}' +
  '.pt-vide{fill:var(--surface-2,#f7f9fb);stroke:var(--good,#2f7a4f);stroke-width:2.2;}' +
  '.chiffres-ko{color:var(--bad,#b23a3a);text-decoration:underline wavy;text-underline-offset:3px;}' +
  '.legende{display:flex;flex-wrap:wrap;gap:4px 14px;justify-content:center;font-size:0.86rem;margin:0 0 8px;}' +
  '.legende span{display:inline-flex;align-items:center;gap:6px;}' +
  '.legende i{display:inline-block;width:22px;height:0;border-top:3px solid var(--rose,#b23a7a);}' +
  '.legende i.juste{border-top:3px dashed var(--good,#2f7a4f);}' +
  '.titre-zone{font-weight:700;font-size:0.88rem;margin:4px 0 6px;text-align:center;}' +
  '.pas td:first-child{text-align:left;}' +
  '.pas td:last-child{text-align:right;}' +
  '.tableau td{font-variant-numeric:tabular-nums;}' +
  '</style>' +
  '<p class="consigne">Choisis combien de chiffres la machine garde. Compare la courbe calculée telle quelle à celle de x¹⁶\u00a0+\u00a080.</p>' +
  '<p class="formule" id="formule"></p>' +
  '<p class="legende" aria-hidden="true"><span><i></i>calculée telle quelle</span><span><i class="juste"></i>x¹⁶ + 80</span></p>' +
  '<div class="figure"><svg id="svg" viewBox="0 0 ' + W + ' ' + H + '" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Courbe calculée par la machine et courbe de x puissance 16, plus 80"></svg></div>' +
  '<div class="rangee mode" role="group" aria-label="Chiffres gardés par la machine"><span class="etiquette">La machine garde :</span>' +
  MACHINES.map(function (m, i) { return '<button class="btn" data-m="' + i + '" aria-pressed="false">' + m.nom + '</button>' }).join('') + '</div>' +
  '<div class="rangee mode" role="group" aria-label="Fenêtre du graphique"><span class="etiquette">Fenêtre :</span>' +
  FENETRES.map(function (f, i) { return '<button class="btn" data-f="' + i + '" aria-pressed="false">' + f.nom + '</button>' }).join('') + '</div>' +
  '<div class="reglages">' + curseurHTML('x', 'Valeur de x pour le calcul pas à pas', KMIN, KMAX, 1) + '</div>' +
  '<div class="panneau" id="pas" aria-live="polite"></div>' +
  '<div class="panneau"><p class="titre-zone">Le tableau du manuel</p><div class="defile"><table class="tableau" id="table"></table></div>' +
  '<p class="note">Valeurs affichées avec 10 chiffres, comme l’écran d’une calculatrice. En vert : les chiffres justes. Soulignés : les chiffres faux.</p></div>' +
  '<div class="panneau" id="infos"></div>' +
  '<div class="rangee"><button class="btn" id="reset">Réinitialiser</button></div>'

class CalculatricePiegeWidget extends HTMLElement {
  constructor() {
    super()
    var sh = this.attachShadow({ mode: 'open' })
    sh.appendChild(styleKatex())
    sh.appendChild(TEMPLATE.content.cloneNode(true))
    this._sh = sh
    this._m = MACHINE_DEFAUT
    this._f = 0
    this._k = DEFAUT
    this._cache = {}
  }

  connectedCallback() {
    if (this._monte) return
    this._monte = true
    var self = this, sh = this._sh
    function regler(k) { k = borner(Math.round(k), KMIN, KMAX); if (k !== self._k) { self._k = k; self._rendre() } }
    sh.getElementById('x').addEventListener('input', function (e) { regler(parseFloat(e.target.value)) })
    sh.getElementById('x-moins').addEventListener('click', function () { regler(self._k - 1) })
    sh.getElementById('x-plus').addEventListener('click', function () { regler(self._k + 1) })
    sh.querySelectorAll('[data-m]').forEach(function (b) { b.addEventListener('click', function () { self._m = +b.getAttribute('data-m'); self._rendre() }) })
    sh.querySelectorAll('[data-f]').forEach(function (b) { b.addEventListener('click', function () { self._f = +b.getAttribute('data-f'); self._rendre() }) })
    sh.getElementById('reset').addEventListener('click', function () { self._m = MACHINE_DEFAUT; self._f = 0; self._k = DEFAUT; self._rendre() })
    sh.getElementById('formule').innerHTML = tex('f(x)=\\dfrac{(40+x^{16})^2-1600}{x^{16}}') + '&nbsp; ' + tex('=x^{16}+80') + ' pour ' + tex('x\\neq 0')
    this._rendre()
  }

  _rendre() {
    this._dessiner()
    insecables(this._sh)
  }

  /** Échantillons de la courbe « telle quelle » (fonction paire : calcul pour x > 0, reporté de l'autre côté). */
  _echantillons(n, X) {
    var cle = n + ':' + X
    if (this._cache[cle]) return this._cache[cle]
    var nb = 320, pts = []
    for (var i = 1; i <= nb; i++) {
      var xv = Number((X * i / nb).toFixed(5)), r = calculMachine(String(xv), n)[4]
      pts.push([xv, enNombre(r)])
    }
    this._cache[cle] = pts
    return pts
  }

  _dessiner() {
    var sh = this._sh, k = this._k, mach = MACHINES[this._m], fen = FENETRES[this._f], X = fen.x
    var xs = texteX(k)
    majCurseur(sh, 'x', k, 'x=' + texNombre(k / 100, 2))
    sh.getElementById('x').setAttribute('aria-valuetext', 'x égale ' + xs.replace('.', ','))
    sh.querySelectorAll('[data-m]').forEach(function (b, i) { b.setAttribute('aria-pressed', String(i === this._m)) }, this)
    sh.querySelectorAll('[data-f]').forEach(function (b, i) { b.setAttribute('aria-pressed', String(i === this._f)) }, this)

    // ---------- Figure ----------
    var svg = sh.getElementById('svg')
    svg.innerHTML = ''
    var defs = el('defs', {}, svg)
    var mk = el('marker', { id: 'fleche', markerWidth: '8', markerHeight: '8', refX: '6', refY: '4', orient: 'auto' }, defs)
    el('path', { d: 'M0,0 L8,4 L0,8 Z', class: 'fleche-axe' }, mk)
    var clip = el('clipPath', { id: 'cadre' }, defs)
    el('rect', { x: PX0, y: PY0, width: PX1 - PX0, height: PY1 - PY0 }, clip)
    for (var g = 0; g <= YMAX; g += 20) {
      el('line', { x1: PX0, y1: py(g).toFixed(1), x2: PX1, y2: py(g).toFixed(1), class: 'grille' }, svg)
      if (g > 0) texte(svg, PX0 - 4, py(g) + 4, String(g), 'graduation', 'end') // à gauche du cadre : jamais sous la courbe
    }
    var nTicks = Math.floor(X / fen.pas + 1e-9)
    for (var t = -nTicks; t <= nTicks; t++) {
      if (t === 0) continue
      var xt = px(t * fen.pas, X)
      el('line', { x1: xt.toFixed(1), y1: py(0) - 3, x2: xt.toFixed(1), y2: py(0) + 3, class: 'tick' }, svg)
      texte(svg, xt, py(0) + 16, String(Math.round(t * fen.pas * 10) / 10).replace('.', ',').replace('-', '−'), 'graduation', 'middle')
    }
    el('line', { x1: PX0, y1: py(0), x2: PX1 + 8, y2: py(0), class: 'axe', 'marker-end': 'url(#fleche)' }, svg)
    el('line', { x1: px(0, X), y1: PY1, x2: px(0, X), y2: PY0 - 8, class: 'axe', 'marker-end': 'url(#fleche)' }, svg)
    texte(svg, PX1 + 6, py(0) - 7, 'x', 'nom-axe', 'end')
    texte(svg, px(0, X) + 8, PY0 + 2, 'y', 'nom-axe', 'start')
    texte(svg, px(0, X) - 5, py(0) + 16, '0', 'graduation', 'end')
    var gc = el('g', { 'clip-path': 'url(#cadre)' }, svg)
    // x¹⁶ + 80 (pointillé), point vide en (0 ; 80)
    function juste(sgn) {
      var d = ''
      for (var i = 0; i <= 160; i++) { var xv = sgn * X * i / 160; d += (i ? 'L' : 'M') + px(xv, X).toFixed(1) + ',' + py(Math.min(Math.pow(xv, 16) + 80, YMAX + 5)).toFixed(1) }
      return d
    }
    // courbe telle quelle
    var pts = this._echantillons(mach.n, X)
    ;[1, -1].forEach(function (sgn) {
      var d = '' // rien en x = 0 (division par 0)
      pts.forEach(function (p, i) { d += (i ? 'L' : 'M') + px(sgn * p[0], X).toFixed(1) + ',' + py(borner(p[1], YMIN - 5, YMAX + 5)).toFixed(1) })
      el('path', { d: d, class: 'courbe-machine' }, gc)
    })
    el('path', { d: juste(1), class: 'courbe-juste' }, gc)
    el('path', { d: juste(-1), class: 'courbe-juste' }, gc)
    el('circle', { cx: px(0, X).toFixed(1), cy: py(80).toFixed(1), r: 4.5, class: 'pt-vide' }, svg)
    // x choisi
    var calc = calculMachine(xs, mach.n), r = enNombre(calc[4]), ex = exacte(xs)
    var xk = k / 100
    if (xk <= X) {
      el('line', { x1: px(xk, X).toFixed(1), y1: py(102).toFixed(1), x2: px(xk, X).toFixed(1), y2: py(0), class: 'repere-x' }, svg)
      el('circle', { cx: px(xk, X).toFixed(1), cy: py(Math.min(enNombre(ex.f), YMAX)).toFixed(1), r: 4.5, class: 'pt-good' }, svg)
      el('circle', { cx: px(xk, X).toFixed(1), cy: py(borner(r, YMIN, YMAX)).toFixed(1), r: 4.5, class: 'pt-rose' }, svg)
    }
    // point vide : nom écrit en haut, relié au point (rien n'y est tracé, sauf la courbe qui remonte au bord)
    el('line', { x1: (px(0, X) + 4).toFixed(1), y1: (py(80) - 5).toFixed(1), x2: (px(0, X) + 22).toFixed(1), y2: (py(116) + 4).toFixed(1), class: 'repere-x', style: 'stroke:var(--good,#2f7a4f)' }, svg)
    texte(svg, px(0, X) + 24, py(116), 'point vide (0 ; 80)', 'et et-petit et-good', 'start')
    svg.setAttribute('aria-label', 'Courbe calculée par une machine qui garde ' + (mach.n ? mach.n + ' chiffres' : 'environ 16 chiffres') + ', et courbe de x puissance 16, plus 80. Pour x = ' + xs.replace('.', ',') + ', la machine donne ' + ecrire(calc[4], 10, 'txt'))

    // ---------- Pas à pas ----------
    var NB = ' ', N = mach.n
    var noms = ['x^{16}', '40+x^{16}', '(40+x^{16})^2', '(40+x^{16})^2-1600', '\\dfrac{(40+x^{16})^2-1600}{x^{16}}']
    var h = '<p class="titre-zone">Calcul pas à pas pour ' + tex('x=' + texNombre(xk, 2)) + '</p><div class="defile"><table class="tableau pas"><tr><th>Étape</th><th>La machine garde</th></tr>'
    calc.forEach(function (v, i) {
      var aff = N ? ecrire(v, 0, 'tex') : ecrire(arrondir(v, 16), 0, 'tex')
      h += '<tr' + (i === 4 ? ' class="actif"' : '') + '><td>' + tex(noms[i]) + '</td><td>' + tex(aff) + '</td></tr>'
    })
    h += '</table></div>'
    // chiffres justes après « − 1600 »
    var dEx = fois(plus(ex.a, QUATREVINGT), ex.a) // (40 + a)² − 1600 = a² + 80a, exact
    var dM = enNombre(calc[3]), dE = enNombre(dEx)
    var justes = dM === 0 ? 0 : Math.max(0, Math.min(N || 16, Math.floor(-Math.log10(Math.abs(dM - dE) / Math.abs(dE) + 1e-18))))
    var perdu = moins(plus(QUARANTE, ex.a), calc[1]).m !== 0n
    if (perdu) h += '<p class="ligne">À l’étape ' + tex('40+x^{16}') + ', le résultat a trop de chiffres' + NB + ': la machine coupe la fin de ' + tex('x^{16}') + '.</p>'
    if (dM === 0) h += '<p class="ligne"><span class="c-bad">' + tex('40+x^{16}') + ' est devenu 40.</span> Après « ' + tex('-1600') + ' », il reste 0' + NB + ': la machine affiche 0 au lieu de presque 80.</p>'
    else h += '<p class="ligne">Après « ' + tex('-1600') + ' », il ne reste que ' + justes + ' chiffre' + (justes > 1 ? 's' : '') + ' juste' + (justes > 1 ? 's' : '') + ' (sur ' + (N || 16) + '). La division garde ces erreurs' + NB + ': ' + tex('f(' + texNombre(xk, 2) + ')') + ' affiché ' + tex(ecrire(calc[4], 10, 'tex')) + ', au lieu de ' + tex(ecrire(ex.f, 10, 'tex')) + '.</p>'
    sh.getElementById('pas').innerHTML = h

    // ---------- Tableau du manuel ----------
    var tb = '<tr><th>' + 'x' + '</th><th>telle quelle</th><th>x¹⁶ + 80</th></tr>'
    TABLE.forEach(function (x) {
      var m = ecrire(calculMachine(x, N)[4], 10, 'txt'), j = ecrire(exacte(x).f, 10, 'txt')
      tb += '<tr' + (x === xs ? ' class="actif"' : '') + '><td>' + x.replace('.', ',') + '</td><td class="d">' + compare(m, j) + '</td><td class="d">' + j + '</td></tr>'
    })
    sh.getElementById('table').innerHTML = tb

    // ---------- Pourquoi, et que faire ----------
    var n0 = N || 16
    var inf = '<p class="titre-panneau">Pourquoi, et que faire' + NB + '?</p>'
    inf += '<p class="ligne">La machine garde ' + (N ? N + ' chiffres' : 'environ 16 chiffres') + '. Pour elle, ' + tex('10^{' + n0 + '}+1-10^{' + n0 + '}') + ' vaut 0 au lieu de 1. De même, ' + tex('40+x^{16}') + ' vaut 40 quand ' + tex('x^{16}') + ' est trop petit.</p>'
    inf += '<p class="ligne"><strong>Simplifie avant de calculer.</strong> ' + tex('(40+x^{16})^2-1600=x^{32}+80x^{16}=x^{16}(x^{16}+80)') + '. Donc ' + tex('f(x)=x^{16}+80') + ' pour ' + tex('x\\neq 0') + ', et ' + tex('\\lim\\limits_{x\\to 0}f(x)=80') + '.</p>'
    inf += '<p class="note">Une vraie calculatrice peut donner d’autres derniers chiffres' + NB + ': elle arrondit à sa façon. Le piège, lui, est le même.</p>'
    sh.getElementById('infos').innerHTML = inf
  }
}

if (!customElements.get('calculatrice-piege-widget')) customElements.define('calculatrice-piege-widget', CalculatricePiegeWidget)
