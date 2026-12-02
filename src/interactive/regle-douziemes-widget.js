/* ================================================================
 * <regle-douziemes-widget> — atelier « La règle des douzièmes »
 * (5e (6h), « Fonctions trigonométriques », point « Le son, le courant
 * alternatif et les marées » ; manuel : ex. 16).
 * Marée montante : de la basse mer (heure, hauteur) à la pleine mer, la
 * durée est partagée en 6 heures-marée. Pendant chacune, la mer monte de
 * 1, 2, 3, 3, 2 puis 1 douzième du marnage (ligne brisée colorée, une
 * couleur par heure-marée, et colonne des 12 douzièmes à droite). On la
 * compare au modèle sinusoïdal h(t) = (hB + hP)⁄2 − (marnage⁄2)·cos(πt⁄D)
 * (t en minutes depuis la basse mer, D = durée de la marée) : la règle est
 * exacte aux 2e, 3e et 4e heures-marée, un peu fausse aux 1re et 5e.
 * Aucune question « à quelle heure… » (équation : hors du chapitre).
 * Exemple du manuel par défaut : basse mer 5 h 53 (2,25 m), pleine mer
 * 11 h 16 (11,30 m). Le manuel arrondit l'heure-marée à 54 min et finit
 * son tableau à 11 h 16 alors que 5 h 53 + 6 × 54 min = 11 h 17 : ici,
 * l'heure-marée exacte (323⁄6 min) est gardée, et l'écart est signalé.
 * Fenêtre FIXE : 0 à 6 heures-marée, hauteur de 0 à 14 m.
 * Web Component (Shadow DOM).
 * ================================================================ */
import { styleKatex, tex, texNombre, CSS_BASE } from './katex-shadow.js'
import { curseurHTML, majCurseur, borner } from './variables-aleatoires-commun.js'
import { CSS_LIEUX } from './lieux-geometriques-commun.js'
import { CSS_STAT, el, texte, arr } from './statistique-deux-variables-commun.js'
import { CSS_RS, insecables, nb, nbFixe } from './nombres-reels-suites-commun.js'

var CUMUL = [0, 1, 3, 6, 9, 11, 12]
var PAR_HEURE = [0, 1, 2, 3, 3, 2, 1]
var COULEURS = ['acc', 'sky', 'good', 'plan', 'rose', 'attn']
var VAR_COUL = { acc: '--accent', sky: '--sky', good: '--good', plan: '--plan', rose: '--rose', attn: '--attn' }
var L = 470, X0 = 46, UXH = 54, X1 = X0 + 6 * UXH // 0 à 6 heures-marée
var COLX = X1 + 34, COLW = 26 // colonne des douzièmes
var YH = 22, UY = 17, HMAX = 14
var YB = YH + HMAX * UY
var H = YB + 52
var EXEMPLE = { bm: 353, d: 323, hb: 2.25, hp: 11.3, k: 3 }

function horloge(min) {
  var m = Math.round(min)
  var hh = Math.floor(m / 60) % 24, mm = ((m % 60) + 60) % 60
  return hh + ' h ' + (mm < 10 ? '0' : '') + mm
}
function duree(min) {
  var m = Math.round(min), hh = Math.floor(m / 60), mm = m % 60
  return (hh ? hh + ' h' : '') + (mm ? (hh ? ' ' : '') + (mm < 10 && hh ? '0' : '') + mm + ' min' : '')
}
/** Hauteur en LaTeX, toujours au centimètre : 11{,}30. */
function texF(x) { return nbFixe(x, 2).replace(',', '{,}') }
function px(k) { return X0 + k * UXH }
function py(h) { return YB - h * UY }

var TEMPLATE = document.createElement('template')
TEMPLATE.innerHTML =
  '<style>' + CSS_BASE + CSS_LIEUX + CSS_STAT + CSS_RS +
  '.figure svg{max-width:560px;}' +
  '.modele{fill:none;stroke:var(--ink-soft,#51626f);stroke-width:2;stroke-dasharray:6 4;}' +
  '.niveau{stroke:var(--ink-faint,#9aa7b1);stroke-width:1.2;stroke-dasharray:3 4;}' +
  '.marque-k{stroke:var(--ink,#182430);stroke-width:1.2;stroke-dasharray:2 3;}' +
  '.case{stroke:var(--surface,#fff);stroke-width:1;}' +
  '.case-vide{fill:var(--surface,#fff);stroke:var(--line,#ccd8e0);stroke-width:1;}' +
  '.ecart{stroke:var(--bad,#b23a3a);stroke-width:2.4;}' +
  COULEURS.map(function (c) {
    return '.s-' + c + '{stroke:var(' + VAR_COUL[c] + ');stroke-width:3.4;fill:none;stroke-linecap:round;}' +
      '.f-' + c + '{fill:var(' + VAR_COUL[c] + ');}'
  }).join('') +
  '.pt-regle{fill:var(--ink,#182430);stroke:var(--surface,#fff);stroke-width:1.4;}' +
  '.pt-modele{fill:var(--surface,#fff);stroke:var(--ink-soft,#51626f);stroke-width:2;}' +
  '.verdict{line-height:2.1;}.curseur .nom{min-width:96px;line-height:1.25;}.mini{display:block;font-size:0.74rem;color:var(--ink-soft,#51626f);font-weight:600;}' +
  '.boutons{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:0 0 10px;}' +
  '.tableau th,.tableau td{white-space:nowrap;}.tableau th{white-space:normal;}' +
  '.tableau td.choisie,.tableau tr.actif td{font-weight:700;}' +
  '.pastille{display:inline-block;width:0.8em;height:0.8em;border-radius:2px;vertical-align:-0.05em;margin-right:4px;}' +
  '.legende{display:flex;flex-wrap:wrap;gap:4px 14px;justify-content:center;font-size:0.84rem;color:var(--ink-soft,#51626f);margin:0 0 8px;}' +
  '.legende span{display:inline-flex;align-items:center;gap:6px;}' +
  '.legende svg{width:30px;height:10px;}' +
  '</style>' +
  '<p class="consigne">Règle la basse mer, la pleine mer et la durée. Avance heure-marée par heure-marée : la mer monte de 1, 2, 3, 3, 2 puis 1 douzième du marnage.</p>' +
  '<p class="formule" id="formule"></p>' +
  '<div class="figure"><svg id="svg" viewBox="0 0 ' + L + ' ' + H + '" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Hauteur de la mer pendant la marée montante"></svg></div>' +
  '<div class="legende" aria-hidden="true"><span><svg viewBox="0 0 30 10"><line x1="0" y1="5" x2="30" y2="5" class="s-acc"/></svg>règle des douzièmes</span>' +
  '<span><svg viewBox="0 0 30 10"><line x1="0" y1="5" x2="30" y2="5" class="modele"/></svg>modèle sinusoïdal</span></div>' +
  '<div class="reglages">' + curseurHTML('k', 'Heures-marée écoulées', 0, 6, 1) +
  curseurHTML('bm', 'Heure de la basse mer', 0, 1439, 1) + curseurHTML('d', 'Durée de la marée', 240, 420, 1) +
  curseurHTML('hb', 'Hauteur à basse mer', 0, 5, 0.05) + curseurHTML('hp', 'Hauteur à pleine mer', 5.5, 14, 0.05) + '</div>' +
  '<div class="boutons"><button class="btn" id="exemple">Exemple du cours (5 h 53 → 11 h 16)</button></div>' +
  // verdict SOUS les réglages : sa hauteur change avec k, il ne doit pas déplacer les curseurs sous le doigt
  '<p class="verdict neutre" id="verdict" aria-live="polite"></p>' +
  '<div class="panneau" id="infos" aria-live="polite"></div>'

class RegleDouziemesWidget extends HTMLElement {
  constructor() {
    super()
    var sh = this.attachShadow({ mode: 'open' })
    sh.appendChild(styleKatex())
    sh.appendChild(TEMPLATE.content.cloneNode(true))
    this._sh = sh
    this._e = Object.assign({}, EXEMPLE)
  }

  connectedCallback() {
    if (this._monte) return
    this._monte = true
    var self = this, sh = this._sh, e = this._e
    function lier(id, min, max, pas, dec) {
      function regler(v) { e[id] = borner(arr(Math.round(v / pas) * pas, dec), min, max); self._rendre() }
      sh.getElementById(id).addEventListener('input', function (ev) { regler(parseFloat(ev.target.value)) })
      sh.getElementById(id + '-moins').addEventListener('click', function () { regler(e[id] - pas) })
      sh.getElementById(id + '-plus').addEventListener('click', function () { regler(e[id] + pas) })
    }
    lier('k', 0, 6, 1, 0)
    lier('bm', 0, 1439, 1, 0)
    lier('d', 240, 420, 1, 0)
    lier('hb', 0, 5, 0.05, 2)
    lier('hp', 5.5, 14, 0.05, 2)
    sh.getElementById('exemple').addEventListener('click', function () { Object.assign(e, EXEMPLE); self._rendre() })
    this._rendre()
  }

  _rendre() {
    this._dessiner()
    insecables(this._sh)
  }

  _dessiner() {
    var sh = this._sh, e = this._e
    var m = e.hp - e.hb, hm = e.d / 6, mid = (e.hb + e.hp) / 2
    function regle(k) { return e.hb + m * CUMUL[k] / 12 }
    function modele(tk) { return mid - (m / 2) * Math.cos(tk * Math.PI / 6) } // tk en heures-marée
    majCurseur(sh, 'k', e.k, 'k=' + e.k)
    majCurseur(sh, 'bm', e.bm, '\\text{basse mer à }' + Math.floor(e.bm / 60) + '\\text{ h }' + (e.bm % 60 < 10 ? '0' : '') + (e.bm % 60))
    majCurseur(sh, 'd', e.d, 'D=' + e.d + '\\text{ min}')
    majCurseur(sh, 'hb', e.hb, 'h_B=' + texF(e.hb) + '\\text{ m}')
    majCurseur(sh, 'hp', e.hp, 'h_P=' + texF(e.hp) + '\\text{ m}')
    function nom(id, mot, t) { sh.getElementById('nom-' + id).innerHTML = '<span class="mini">' + mot + '</span>' + tex(t) }
    nom('k', 'écoulées', 'k=' + e.k)
    nom('bm', 'basse mer', Math.floor(e.bm / 60) + '\\text{ h }' + (e.bm % 60 < 10 ? '0' : '') + (e.bm % 60))
    nom('d', 'durée', e.d + '\\text{ min}')
    nom('hb', 'basse mer', 'h_B=' + texF(e.hb) + '\\text{ m}')
    nom('hp', 'pleine mer', 'h_P=' + texF(e.hp) + '\\text{ m}')
    sh.getElementById('k').setAttribute('aria-valuetext', e.k + ' heures-marée')
    sh.getElementById('bm').setAttribute('aria-valuetext', 'basse mer à ' + horloge(e.bm))
    sh.getElementById('d').setAttribute('aria-valuetext', e.d + ' minutes')
    sh.getElementById('hb').setAttribute('aria-valuetext', nb(e.hb, 2) + ' mètre')
    sh.getElementById('hp').setAttribute('aria-valuetext', nb(e.hp, 2) + ' mètres')
    var texMid = texNombre(arr(mid, 4), 4), texDemi = texNombre(arr(m / 2, 4), 4)
    sh.getElementById('formule').innerHTML = 'Modèle' + ' : ' + tex('h(t)=' + texMid + '-' + texDemi + '\\cos\\left(\\dfrac{\\pi t}{' + e.d + '}\\right)') + '<br><span class="note">' + tex('t') + '\u00a0: minutes écoulées depuis la basse mer</span>'

    // ---------- Figure ----------
    var svg = sh.getElementById('svg')
    svg.innerHTML = ''
    var defs = el('defs', {}, svg)
    var mk = el('marker', { id: 'fleche', markerWidth: '8', markerHeight: '8', refX: '6', refY: '4', orient: 'auto' }, defs)
    el('path', { d: 'M0,0 L8,4 L0,8 Z', class: 'fleche-axe' }, mk)
    var v
    for (v = 2; v <= HMAX; v += 2) {
      el('line', { x1: X0, y1: py(v), x2: X1, y2: py(v), class: 'grille' }, svg)
      el('line', { x1: X0 - 3, y1: py(v), x2: X0, y2: py(v), class: 'tick' }, svg)
      texte(svg, X0 - 6, py(v) + 4, nb(v, 0), 'graduation', 'end')
    }
    for (var k = 0; k <= 6; k++) {
      if (k) el('line', { x1: px(k), y1: YH, x2: px(k), y2: YB, class: 'grille' }, svg)
      el('line', { x1: px(k), y1: YB, x2: px(k), y2: YB + 4, class: 'tick' }, svg)
      texte(svg, px(k), YB + 15, String(k), 'graduation', 'middle')
      texte(svg, px(k), YB + 29, horloge(e.bm + k * hm), 'et et-petit et-soft', 'middle')
    }
    el('line', { x1: X0, y1: YB, x2: X1 + 16, y2: YB, class: 'axe', 'marker-end': 'url(#fleche)' }, svg)
    el('line', { x1: X0, y1: YB, x2: X0, y2: YH - 12, class: 'axe', 'marker-end': 'url(#fleche)' }, svg)
    texte(svg, X0 + 6, YH - 6, 'hauteur (m)', 'nom-axe', 'start')
    texte(svg, X1 + 18, YB + 44, 'heures-marée', 'nom-axe', 'end')
    // niveaux de basse et pleine mer
    el('line', { x1: X0, y1: py(e.hb).toFixed(1), x2: COLX + COLW, y2: py(e.hb).toFixed(1), class: 'niveau' }, svg)
    el('line', { x1: X0, y1: py(e.hp).toFixed(1), x2: COLX + COLW, y2: py(e.hp).toFixed(1), class: 'niveau' }, svg)
    texte(svg, X0 + 6, py(e.hp) - 6, 'pleine mer ' + nbFixe(e.hp, 2) + ' m', 'et et-petit et-soft', 'start')
    texte(svg, px(6) - 4, py(e.hb) + 14, 'basse mer ' + nbFixe(e.hb, 2) + ' m', 'et et-petit et-soft', 'end')
    // modèle sinusoïdal
    var d = ''
    for (var i = 0; i <= 120; i++) { var tk = 6 * i / 120; d += (i ? 'L' : 'M') + px(tk).toFixed(1) + ',' + py(modele(tk)).toFixed(1) }
    el('path', { d: d, class: 'modele' }, svg)
    // ligne brisée des douzièmes, une couleur par heure-marée (jusqu'à k en plein, ensuite pâle)
    for (k = 1; k <= 6; k++) {
      var seg = el('line', { x1: px(k - 1), y1: py(regle(k - 1)).toFixed(1), x2: px(k), y2: py(regle(k)).toFixed(1), class: 's-' + COULEURS[k - 1] }, svg)
      if (k > e.k) seg.setAttribute('stroke-opacity', '0.25')
    }
    for (k = 0; k <= 6; k++) {
      el('circle', { cx: px(k), cy: py(modele(k)).toFixed(1), r: 3.4, class: 'pt-modele' }, svg)
      el('circle', { cx: px(k), cy: py(regle(k)).toFixed(1), r: k === e.k ? 5.5 : 3.6, class: 'pt-regle', 'fill-opacity': k <= e.k ? 1 : 0.3 }, svg)
    }
    // repère de l'heure-marée choisie
    el('line', { x1: px(e.k), y1: YH, x2: px(e.k), y2: YB, class: 'marque-k' }, svg)
    var ecart = regle(e.k) - modele(e.k)
    if (Math.abs(ecart) * UY > 2.5) el('line', { x1: px(e.k) + 7, y1: py(regle(e.k)).toFixed(1), x2: px(e.k) + 7, y2: py(modele(e.k)).toFixed(1), class: 'ecart' }, svg)
    // colonne des douzièmes
    texte(svg, COLX + COLW / 2, YH - 6, '12 douzièmes', 'et et-petit et-soft', 'middle')
    for (var c = 0; c < 12; c++) {
      var heure = 0
      while (CUMUL[heure + 1] <= c) heure++
      var y1 = py(e.hb + m * (c + 1) / 12), y2 = py(e.hb + m * c / 12)
      var rempli = heure + 1 <= e.k
      el('rect', { x: COLX, y: y1.toFixed(1), width: COLW, height: Math.max(0.5, y2 - y1).toFixed(1), class: rempli ? 'case f-' + COULEURS[heure] : 'case-vide' }, svg)
    }
    svg.setAttribute('aria-label', 'Marée montante de ' + horloge(e.bm) + ' à ' + horloge(e.bm + e.d) + ', de ' + nb(e.hb, 2) + ' m à ' + nb(e.hp, 2) + ' m ; après ' + e.k + ' heures-marée, règle ' + nb(regle(e.k), 2) + ' m, modèle ' + nb(modele(e.k), 2) + ' m')

    // ---------- Verdict ----------
    var NB = ' '
    var vd = sh.getElementById('verdict')
    if (e.k === 0) vd.innerHTML = 'Basse mer à ' + horloge(e.bm) + NB + ': la mer est à ' + nbFixe(e.hb, 2) + ' m. Avance d’une heure-marée.'
    else vd.innerHTML = 'Après ' + e.k + ' heure' + (e.k > 1 ? 's' : '') + '-marée (' + horloge(e.bm + e.k * hm) + ')' + NB + ': la mer a monté de ' + tex('\\tfrac{' + CUMUL[e.k] + '}{12}') + ' du marnage. ' +
      tex('h=' + texF(e.hb) + '+\\tfrac{' + CUMUL[e.k] + '}{12}\\times ' + texF(m) + '\\approx ' + nbFixe(regle(e.k), 2).replace(',', '{,}')) + NB + 'm. Le modèle donne ' + nbFixe(modele(e.k), 2) + NB + 'm.'

    // ---------- Panneau ----------
    var h = '<p class="titre-panneau">Les calculs</p>'
    h += '<p class="ligne">Marée de ' + horloge(e.bm) + ' à ' + horloge(e.bm + e.d) + NB + ': ' + duree(e.d) + ' = ' + e.d + ' min. Heure-marée' + NB + ': ' +
      tex('\\dfrac{' + e.d + '}{6}' + (e.d % 6 === 0 ? '=' : '\\approx ') + texNombre(arr(hm, 1), 1) + '\\text{ min}') + (e.d % 6 === 0 ? '' : ' (' + Math.floor(hm) + NB + 'min ' + Math.round((hm - Math.floor(hm)) * 60) + NB + 's)') + '.</p>'
    h += '<p class="ligne">Marnage' + NB + ': ' + tex(texF(e.hp) + '-' + texF(e.hb) + '=' + texF(m) + '\\text{ m}') + '. Un douzième' + NB + ': ' + tex('\\dfrac{' + texF(m) + '}{12}\\approx ' + texNombre(arr(m / 12, 3), 3) + '\\text{ m}') + '.</p>'
    h += '<div class="defile"><table class="tableau"><thead><tr><th>k</th><th>Heure</th><th>Montée</th><th>Total</th><th>Règle (m)</th><th>Modèle (m)</th></tr></thead><tbody>'
    for (k = 0; k <= 6; k++) {
      h += '<tr' + (k === e.k ? ' class="actif"' : '') + '><td>' + k + '</td><td>' + horloge(e.bm + k * hm) + '</td><td>' +
        (k === 0 ? '—' : '<span class="pastille f-' + COULEURS[k - 1] + '"></span>' + tex('+\\tfrac{' + PAR_HEURE[k] + '}{12}')) + '</td><td>' +
        (k === 0 ? '0' : tex('\\tfrac{' + CUMUL[k] + '}{12}')) + '</td><td>' + nbFixe(regle(k), 2) + '</td><td>' + nbFixe(modele(k), 2) + '</td></tr>'
    }
    h += '</tbody></table></div>'
    h += '<p class="note">La règle colle au modèle aux 2e, 3e et 4e heures-marée. Aux 1re et 5e, elle s’en écarte un peu (' +
      nb(Math.abs(regle(1) - modele(1)) * 100, 0) + ' cm ici). La mer monte lentement au début, vite au milieu, lentement à la fin.</p>'
    var r = Math.round(hm)
    if (Math.abs(6 * r - e.d) > 0) h += '<p class="note">Attention à l’arrondi' + NB + ': avec une heure-marée arrondie à ' + r + ' min, 6 × ' + r + ' = ' + 6 * r + ' min. La 6e heure tomberait à ' + horloge(e.bm + 6 * r) + ' au lieu de ' + horloge(e.bm + e.d) + '.</p>'
    h += '<p class="note">La marée descendante suit la même règle, dans l’autre sens.</p>'
    sh.getElementById('infos').innerHTML = h
  }
}

if (!customElements.get('regle-douziemes-widget')) customElements.define('regle-douziemes-widget', RegleDouziemesWidget)
