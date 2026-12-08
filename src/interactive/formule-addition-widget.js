/* ================================================================
 * <formule-addition-widget> — atelier « Deux cordes égales, une formule »
 * (5e (6h), « Équations et inéquations trigonométriques », point 1
 * « Formules d'addition » ; manuel : exploration 2, fig. 1).
 * Cercle trigonométrique de rayon 1, angles a et b au curseur (pas de
 * π⁄36 = 5°, − / +, clavier) ou en glissant A et B sur le cercle.
 * Points A(cos a ; sin a), B(cos b ; sin b), C(cos(a − b) ; sin(a − b)),
 * P(1 ; 0) ; cordes [AB] (orange) et [CP] (vert), angle a − b marqué
 * deux fois. Panneau : AB² et CP² calculés par la distance entre deux
 * points, puis cos(a − b) et cos a cos b + sin a sin b, toujours égaux.
 * Fenêtre FIXE (rayon 1 = 125 px), figure seule dans sa <svg>, jetons
 * clair ⁄ sombre, cibles ≥ 44 px. Web Component (Shadow DOM).
 * ================================================================ */
import { styleKatex, tex, texEgalites, txtNombre, svgEl, defsFleche } from './katex-shadow.js'
import { CSS_LIMITES, texte, curseur } from './limites-commun.js'
import { CSS_FORMELLES } from './limites-formelles-commun.js'
import { texPi, txtPi } from './roue-trigo-commun.js'
import { insecables } from './nombres-reels-suites-commun.js'

var L = 360, H = 330, CX = 180, CY = 165, RP = 125
var N = 72 // un tour = 72 pas de π⁄36
var PAS = Math.PI / 36

var PRESETS = [
  { na: 12, nb: 9, html: 'a = π⁄3, b = π⁄4', aria: 'a égale pi sur 3, b égale pi sur 4' },
  { na: 42, nb: 26, html: 'a = 7π⁄6, b = 13π⁄18', aria: 'a égale 7 pi sur 6, b égale 13 pi sur 18' },
  { na: 18, nb: 18, html: 'a = b', aria: 'a égale b' },
]

function px(x) { return CX + x * RP }
function py(y) { return CY - y * RP }
function mod(n) { return ((n % N) + N) % N }
function texAngle(n) { return texPi(n, 36) }
function valTex(v) { return txtNombre(v, 4).replace('−', '-').replace(',', '{,}') }
/** Dernier membre d'une chaîne texEgalites : « = » ajouté par texEgalites, « ≈ » écrit ici. */
function membre(v) { return rel(v) === '=' ? valTex(v) : '\\approx ' + valTex(v) }
function rel(v) { return Math.abs(v * 1e4 - Math.round(v * 1e4)) < 1e-6 ? '=' : '\\approx ' }

/** Arc de cercle de centre O, de l'angle t0 à t1 (radians, sens positif), rayon r en px. */
function cheminArc(t0, t1, r) {
  var d = '', n = Math.max(2, Math.ceil(Math.abs(t1 - t0) / 0.05))
  for (var i = 0; i <= n; i++) {
    var t = t0 + ((t1 - t0) * i) / n
    d += (i ? 'L' : 'M') + (CX + r * Math.cos(t)).toFixed(1) + ',' + (CY - r * Math.sin(t)).toFixed(1)
  }
  return d
}

var T = document.createElement('template')
T.innerHTML =
  '<style>' + CSS_LIMITES + CSS_FORMELLES +
  '.katex{pointer-events:none;}' +
  '.cercle{fill:none;stroke:var(--ink-soft,#51626f);stroke-width:1.6;}' +
  '.rayon{stroke:var(--ink-faint,#8a97a1);stroke-width:1.2;stroke-dasharray:4 3;}' +
  '.corde-ab{stroke:var(--accent,#b65c1f);stroke-width:3.4;stroke-linecap:round;}' +
  '.corde-cp{stroke:var(--good,#2f7a4f);stroke-width:3.4;stroke-linecap:round;}' +
  '.arc-ab{fill:none;stroke:var(--accent,#b65c1f);stroke-width:2;}' +
  '.arc-cp{fill:none;stroke:var(--good,#2f7a4f);stroke-width:2;}' +
  '.pt-a{fill:var(--accent,#b65c1f);stroke:var(--surface,#fff);stroke-width:1.5;}' +
  '.pt-c{fill:var(--good,#2f7a4f);stroke:var(--surface,#fff);stroke-width:1.5;}' +
  '.pt-o{fill:var(--ink,#182430);}' +
  '.etiq-nom{font-size:14px;font-weight:700;font-family:var(--sans,sans-serif);paint-order:stroke;stroke:var(--surface-2,#f7f9fb);stroke-width:3.5px;}' +
  '.e-acc{fill:var(--accent-ink,#7a3c11);}.e-good{fill:var(--good,#2f7a4f);}.e-ink{fill:var(--ink,#182430);}' +
  '.legende i.lab{border-top:3px solid var(--accent,#b65c1f);}.legende i.lcp{border-top:3px solid var(--good,#2f7a4f);}' +
  '.figure svg{max-width:400px;touch-action:none;}' +
  '</style>' +
  '<p class="consigne">Règle a et b, ou fais glisser A et B sur le cercle : les deux cordes restent égales.</p>' +
  '<div class="figure"><svg id="svg" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Cercle trigonométrique avec les cordes AB et CP"></svg></div>' +
  '<div class="legende"><span><i class="lab"></i>corde [AB]</span><span><i class="lcp"></i>corde [CP]</span></div>' +
  '<div class="reglages" id="reglages"></div>' +
  '<p class="choix-titre">Exemples</p>' +
  '<div class="rangee" id="presets"></div>' +
  '<div class="panneau" id="pan" aria-live="polite"></div>'

class FormuleAdditionWidget extends HTMLElement {
  constructor() {
    super()
    var sh = this.attachShadow({ mode: 'open' })
    sh.appendChild(styleKatex())
    sh.appendChild(T.content.cloneNode(true))
    this._sh = sh
    this._na = 42 // a = 210°
    this._nb = 26 // b = 130°
  }

  connectedCallback() {
    if (this._monte) return
    this._monte = true
    var self = this, sh = this._sh, reg = sh.getElementById('reglages')
    this._ca = curseur(reg, {
      min: 0, max: N, pas: 1, valeur: this._na, aria: 'Angle a', largeurNom: '96px',
      nom: function (v) { return tex('a=' + texAngle(v)) },
      changer: function (v) { self._na = v; self._rendre() },
    })
    this._cb = curseur(reg, {
      min: 0, max: N, pas: 1, valeur: this._nb, aria: 'Angle b', largeurNom: '96px',
      nom: function (v) { return tex('b=' + texAngle(v)) },
      changer: function (v) { self._nb = v; self._rendre() },
    })
    var zone = sh.getElementById('presets')
    PRESETS.forEach(function (p) {
      var bt = document.createElement('button')
      bt.type = 'button'
      bt.className = 'btn'
      bt.textContent = p.html
      bt.setAttribute('aria-label', 'Exemple : ' + p.aria)
      bt.addEventListener('click', function () { self._na = p.na; self._nb = p.nb; self._rendre() })
      zone.appendChild(bt)
    })
    // Glisser A ou B (le plus proche du doigt) sur le cercle, au pas de 5°.
    var svg = sh.getElementById('svg'), prise = null
    function angleDepuis(e) {
      var r = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal
      if (!r.width) return null
      var x = vb.x + ((e.clientX - r.left) * vb.width) / r.width - CX
      var y = CY - (vb.y + ((e.clientY - r.top) * vb.height) / r.height)
      if (Math.hypot(x, y) < 25) return null
      return mod(Math.round(Math.atan2(y, x) / PAS))
    }
    function distance(n, m) { var d = Math.abs(mod(n) - mod(m)); return Math.min(d, N - d) }
    svg.addEventListener('pointerdown', function (e) {
      var n = angleDepuis(e)
      if (n === null) return
      e.preventDefault()
      prise = distance(n, self._na) <= distance(n, self._nb) ? 'a' : 'b'
      try { svg.setPointerCapture(e.pointerId) } catch (err) { /* rien */ }
      poser(n)
    })
    function poser(n) {
      if (n === null) return
      var ancien = prise === 'a' ? self._na : self._nb
      // garder 2π (72) si l'on tient le point à l'angle 0 en venant d'en dessous
      var v = n === 0 && ancien > 54 ? N : n
      if (prise === 'a') self._na = v; else self._nb = v
      self._rendre()
    }
    svg.addEventListener('pointermove', function (e) { if (!prise) return; e.preventDefault(); poser(angleDepuis(e)) })
    function fin(e) { if (!prise) return; prise = null; try { svg.releasePointerCapture(e.pointerId) } catch (err) { /* rien */ } }
    svg.addEventListener('pointerup', fin)
    svg.addEventListener('pointercancel', fin)
    this._rendre()
  }

  _rendre() {
    var sh = this._sh, na = this._na, nb = this._nb, nd = na - nb
    var a = na * PAS, b = nb * PAS, d = nd * PAS
    this._ca.fixer(na)
    this._cb.fixer(nb)
    this._ca.ligne.querySelector('input').setAttribute('aria-valuetext', 'a égale ' + txtPi(na, 36) + ', soit ' + na * 5 + ' degrés')
    this._cb.ligne.querySelector('input').setAttribute('aria-valuetext', 'b égale ' + txtPi(nb, 36) + ', soit ' + nb * 5 + ' degrés')

    // ---------- Figure (fenêtre fixe) ----------
    var svg = sh.getElementById('svg')
    svg.setAttribute('viewBox', '0 0 ' + L + ' ' + H)
    svg.innerHTML = ''
    defsFleche(svg)
    svg.appendChild(svgEl('line', { x1: px(-1.32), x2: px(1.32) + 7, y1: CY, y2: CY, class: 'axe', 'marker-end': 'url(#fleche)' }))
    svg.appendChild(svgEl('line', { x1: CX, x2: CX, y1: py(-1.25), y2: py(1.25) - 7, class: 'axe', 'marker-end': 'url(#fleche)' }))
    svg.appendChild(svgEl('circle', { cx: CX, cy: CY, r: RP, class: 'cercle' }))
    var A = { x: Math.cos(a), y: Math.sin(a) }, B = { x: Math.cos(b), y: Math.sin(b) }
    var C = { x: Math.cos(d), y: Math.sin(d) }, P = { x: 1, y: 0 }
    ;[A, B, C].forEach(function (Q) { svg.appendChild(svgEl('line', { x1: CX, y1: CY, x2: px(Q.x), y2: py(Q.y), class: 'rayon' })) })
    // angle a − b, de B à A et de P à C (sens positif si a > b, sinon dans l'autre sens)
    if (nd !== 0) {
      svg.appendChild(svgEl('path', { d: cheminArc(b, a, 30), class: 'arc-ab' }))
      svg.appendChild(svgEl('path', { d: cheminArc(0, d, 42), class: 'arc-cp' }))
    }
    svg.appendChild(svgEl('line', { x1: px(A.x), y1: py(A.y), x2: px(B.x), y2: py(B.y), class: 'corde-ab' }))
    svg.appendChild(svgEl('line', { x1: px(C.x), y1: py(C.y), x2: px(P.x), y2: py(P.y), class: 'corde-cp' }))
    svg.appendChild(svgEl('circle', { cx: CX, cy: CY, r: 3, class: 'pt-o' }))
    texte(svg, CX - 7, CY + 16, 'O', 'etiq-nom e-ink', 'end')
    // étiquettes radiales ; deux points confondus partagent une étiquette (« B = P »)
    var noms = [
      { n: 'A', t: a, Q: A, cls: 'e-acc', pt: 'pt-a' },
      { n: 'B', t: b, Q: B, cls: 'e-acc', pt: 'pt-a' },
      { n: 'C', t: d, Q: C, cls: 'e-good', pt: 'pt-c' },
      { n: 'P', t: 0, Q: P, cls: 'e-good', pt: 'pt-c' },
    ]
    var poses = []
    noms.forEach(function (E) {
      svg.appendChild(svgEl('circle', { cx: px(E.Q.x), cy: py(E.Q.y), r: 5.5, class: E.pt }))
      var deja = poses.filter(function (p) { return Math.hypot(p.Q.x - E.Q.x, p.Q.y - E.Q.y) < 1e-6 })[0]
      if (deja) { deja.txt += ' = ' + E.n; deja.el.textContent = deja.txt; return }
      var rr = RP + 17
      if (poses.some(function (p) { return Math.hypot(p.Q.x - E.Q.x, p.Q.y - E.Q.y) < 0.2 })) rr = RP + 34
      var x = CX + rr * Math.cos(E.t), y = CY - rr * Math.sin(E.t) + 5
      // un point posé sur l'axe horizontal : son nom passe sous l'axe (sinon l'axe le barre)
      if (Math.abs(Math.sin(E.t)) < 0.12) { x = CX + (RP + 6) * Math.cos(E.t); y = CY + 20 }
      var ancre = Math.cos(E.t) > 0.35 ? 'start' : Math.cos(E.t) < -0.35 ? 'end' : 'middle'
      var el = texte(svg, x, y, E.n, 'etiq-nom ' + E.cls, ancre)
      poses.push({ Q: E.Q, txt: E.n, el: el })
    })
    svg.setAttribute('aria-label', 'Cercle trigonométrique. a égale ' + txtPi(na, 36) + ', b égale ' + txtPi(nb, 36) +
      '. Les cordes A B et C P ont la même longueur.')

    // ---------- Panneau ----------
    var ab2 = (A.x - B.x) * (A.x - B.x) + (A.y - B.y) * (A.y - B.y)
    var cp2 = (C.x - 1) * (C.x - 1) + C.y * C.y
    var g = Math.cos(d), dr = Math.cos(a) * Math.cos(b) + Math.sin(a) * Math.sin(b)
    var p = '<p class="titre-panneau">Les deux cordes</p>'
    p += '<p>' + tex('a-b=' + texAngle(nd)) + ' (soit ' + nd * 5 + '°).</p>'
    p += '<p class="formule">' + texEgalites(['AB^2', '(\\cos a-\\cos b)^2+(\\sin a-\\sin b)^2', membre(ab2)]) + '</p>'
    p += '<p class="formule">' + texEgalites(['CP^2', '\\big(\\cos(a-b)-1\\big)^2+\\sin^2(a-b)', membre(cp2)]) + '</p>'
    p += '<p class="titre-panneau">La formule</p>'
    p += '<p class="formule">' + tex('\\cos(a-b)' + rel(g) + valTex(g)) + '</p>'
    p += '<p class="formule">' + tex('\\cos a\\cos b+\\sin a\\sin b' + rel(dr) + valTex(dr)) + '</p>'
    p += '<p class="verdict ok">Les deux nombres sont égaux : ' + texEgalites(['\\cos(a-b)', '\\cos a\\cos b+\\sin a\\sin b']) + '.</p>'
    if (nd === 0) p += '<p class="note">Ici ' + tex('a=b') + ' : A et B sont confondus, C et P aussi. Les deux cordes sont nulles et ' + tex('\\cos 0=1') + '.</p>'
    sh.getElementById('pan').innerHTML = p
    insecables(sh)
  }
}

if (!customElements.get('formule-addition-widget')) customElements.define('formule-addition-widget', FormuleAdditionWidget)
