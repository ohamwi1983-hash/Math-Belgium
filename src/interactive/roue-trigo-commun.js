/* ================================================================
 * Outils partagés par trois ateliers du chapitre 5e (6h) « Fonctions
 * trigonométriques » (chantier G1) : `enroulement-reels-widget`,
 * `roue-velo-sinus-widget` et `ombre-rayon-cosinus-widget`.
 * - écritures des multiples de π (LaTeX « \dfrac{5\pi}{6} », texte
 *   « 5π⁄6 » avec la barre de fraction U+2044, jamais « 5π/6 ») ;
 * - valeurs exactes de cos et sin pour les multiples de 30° et de 45° ;
 * - `definirRoue(tag, mode)` : l'atelier « roue de vélo » (exploration 5
 *   du manuel, mode 'sin' : la hauteur de la pipette) et l'atelier
 *   « ombre du rayon » (exploration 6, mode 'cos' : la projection du
 *   rayon sur le diamètre horizontal). La pipette passe par P₀, P₁, …,
 *   P₁₂ (arcs égaux de π⁄6, rayon 1) ; chaque position est reportée
 *   POINT PAR POINT dans le repère en regard (ce n'est pas un tracé
 *   continu : `cercle-trigo-widget` s'en charge au point 6). Fenêtres
 *   FIXES, flèches d'axes, figure seule dans sa <svg> (épinglage et
 *   projection), cibles ≥ 44 px, clavier, doigt (glisser la pipette sur
 *   la roue ou le long de l'axe des x).
 * Les briques générales viennent des modules déjà partagés (KaTeX,
 * curseurs − / +, styles des tracés, insécables).
 * ================================================================ */
import { styleKatex, tex, CSS_BASE } from './katex-shadow.js'
import { curseurHTML, majCurseur, borner } from './variables-aleatoires-commun.js'
import { CSS_LIEUX, lecteur } from './lieux-geometriques-commun.js'
import { CSS_STAT, el, texte } from './statistique-deux-variables-commun.js'
import { CSS_RS, insecables, nb } from './nombres-reels-suites-commun.js'

/* ---------------- Multiples de π ---------------- */

function pgcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t } return a || 1 }

/** n·π⁄q réduit : { p, q } (q > 0). */
export function reduirePi(n, q) {
  var g = pgcd(n, q)
  return { p: n / g, q: q / g }
}

/** n·π⁄q en LaTeX : 0, \pi, -\pi, 2\pi, \dfrac{5\pi}{6}, -\dfrac{\pi}{2}. */
export function texPi(n, q) {
  if (n === 0) return '0'
  var r = reduirePi(n, q), s = r.p < 0 ? '-' : '', a = Math.abs(r.p)
  var num = (a === 1 ? '' : a) + '\\pi'
  return s + (r.q === 1 ? num : '\\dfrac{' + num + '}{' + r.q + '}')
}

/** n·π⁄q en texte courant (Unicode) : 0, π, −π, 2π, 5π⁄6, −π⁄2. */
export function txtPi(n, q) {
  if (n === 0) return '0'
  var r = reduirePi(n, q), s = r.p < 0 ? '−' : '', a = Math.abs(r.p)
  var num = (a === 1 ? '' : a) + 'π'
  return s + (r.q === 1 ? num : num + '⁄' + r.q)
}

/* ---------------- Valeurs exactes ---------------- */

var VAL = { 0: '1', 30: '\\dfrac{\\sqrt{3}}{2}', 45: '\\dfrac{\\sqrt{2}}{2}', 60: '\\dfrac{1}{2}', 90: '0' }

/** cos d'un angle en degrés (entier), en LaTeX exact s'il est remarquable, sinon null. */
export function cosTexDeg(deg) {
  var d = ((deg % 360) + 360) % 360, s = 1
  if (d > 180) d = 360 - d
  if (d > 90) { d = 180 - d; s = -1 }
  var v = VAL[d]
  if (v === undefined) return null
  if (v === '0') return '0'
  return (s < 0 ? '-' : '') + v
}
/** sin d'un angle en degrés (entier), en LaTeX exact s'il est remarquable, sinon null. */
export function sinTexDeg(deg) { return cosTexDeg(90 - deg) }

/* Sinus des multiples de π⁄6, codés par entier signé (0 ; ½ ; √3⁄2 ; 1 → 0, 1, 2, 3) : comparer deux
 * positions de la roue sans flottants. cos(kπ⁄6) = sin((k + 3)π⁄6). */
var CODE_SIN = [0, 1, 2, 3, 2, 1, 0, -1, -2, -3, -2, -1]
function codeSin(k) { return CODE_SIN[((k % 12) + 12) % 12] }
function codeCos(k) { return codeSin(k + 3) }
var TEX_CODE = ['0', '\\dfrac{1}{2}', '\\dfrac{\\sqrt{3}}{2}', '1']
var TEX_PETIT = ['0', '\\tfrac{1}{2}', '\\tfrac{\\sqrt{3}}{2}', '1']
function texCode(c, petit) { var t = (petit ? TEX_PETIT : TEX_CODE)[Math.abs(c)]; return c < 0 ? '-' + t : t }

/* ---------------- Atelier « roue » (sinus ou cosinus) ---------------- */

var IND = ['₀', '₁', '₂', '₃', '₄', '₅', '₆', '₇', '₈', '₉']
function nomP(k) { return 'P' + String(k).split('').map(function (c) { return IND[+c] }).join('') }

// Fenêtre FIXE : la roue à gauche, le repère à droite, à la même hauteur (une hauteur se reporte par
// une horizontale). Rayon 1 = R px ; l'axe des x va de 0 à 2π (XU px par unité).
var W = 472, H = 206, CX = 100, CY = 102, R = 66, GX0 = 206, XU = 37.4
var PI = Math.PI

function ptRoue(k) { var t = k * PI / 6; return [CX + R * Math.cos(t), CY - R * Math.sin(t)] }
function gx(x) { return GX0 + XU * x }
function gy(y) { return CY - R * y }

function cssRoue() {
  return '<style>' + CSS_BASE + CSS_LIEUX + CSS_STAT + CSS_RS +
    '.figure svg{max-width:560px;}' +
    '.graduation{font-size:12.5px;}' +
    '.nom-o{paint-order:stroke;stroke:var(--surface-2,#f7f9fb);stroke-width:3.5px;stroke-linejoin:round;}' +
    '.rayon-roue{stroke:var(--line,#ccd8e0);stroke-width:1.2;}' +
    '.jante{fill:none;stroke:var(--ink-soft,#51626f);stroke-width:2.4;}' +
    '.moyeu{fill:var(--ink-soft,#51626f);}' +
    '.repere-p{fill:var(--ink-soft,#51626f);}' +
    '.arc-parcouru{fill:none;stroke:var(--accent,#b65c1f);stroke-width:4.5;stroke-linecap:round;}' +
    '.axe-parcouru{stroke:var(--accent,#b65c1f);stroke-width:5;stroke-linecap:butt;opacity:0.75;}' +
    '.pipette{fill:var(--accent,#b65c1f);stroke:var(--surface,#fff);stroke-width:2;}' +
    '.mesure-sin{stroke:var(--good,#2f7a4f);stroke-width:3.6;stroke-linecap:round;}' +
    '.mesure-cos{stroke:var(--sky,#2f6fb0);stroke-width:4.4;stroke-linecap:round;}' +
    '.mesure-cos-copie{stroke:var(--sky,#2f6fb0);stroke-width:2.4;stroke-linecap:round;opacity:0.55;}' +
    '.pivot{fill:none;stroke:var(--sky,#2f6fb0);stroke-width:1.3;stroke-dasharray:3 3;}' +
    '.fleche-sky{fill:var(--sky,#2f6fb0);}' +
    '.pt-place-sin{fill:var(--good,#2f7a4f);}' +
    '.pt-place-cos{fill:var(--sky,#2f6fb0);}' +
    '.courbe{fill:none;stroke:var(--plan,#5b4ea3);stroke-width:2.2;}' +
    '.repere-1{stroke:var(--line,#ccd8e0);stroke-width:1;stroke-dasharray:4 4;}' +
    '.anneau{fill:none;stroke:var(--rose,#b23a7a);stroke-width:2.4;}' +
    '.lien-rose{stroke:var(--rose,#b23a7a);stroke-width:1.3;stroke-dasharray:4 3;}' +
    '.tableau td,.tableau th{min-width:42px;}' +
    '.tableau td.vide{color:var(--ink-soft,#51626f);}' +
    '.tableau .actif{background:var(--accent-soft,#f4e3d1);}' +
    '.tableau .partenaire{outline:2px solid var(--rose,#b23a7a);outline-offset:-2px;}' +
    '</style>'
}

/**
 * Définit l'élément `tag` : mode 'sin' (roue de vélo, hauteur de la pipette) ou 'cos' (ombre du rayon).
 */
export function definirRoue(tag, mode) {
  var SIN = mode === 'sin'
  var code = SIN ? codeSin : codeCos
  var f = SIN ? Math.sin : Math.cos
  var nomF = SIN ? '\\sin' : '\\cos'
  var cls = SIN ? 'sin' : 'cos'

  var TEMPLATE = document.createElement('template')
  TEMPLATE.innerHTML = cssRoue() +
    '<p class="consigne">' + (SIN
      ? 'La roue tourne dans le sens positif. Avance la pipette de P₀ à P₁₂ : sa hauteur se reporte dans le repère, point par point.'
      : 'La roue tourne dans le sens positif. Avance le rayon de P₀ à P₁₂ : son ombre sur le diamètre horizontal se reporte dans le repère, point par point.') +
    ' Tu peux aussi glisser la pipette avec le doigt.</p>' +
    '<div class="figure"><svg id="svg" class="glisser" viewBox="0 0 ' + W + ' ' + H + '" xmlns="http://www.w3.org/2000/svg" role="img"></svg></div>' +
    '<p class="verdict neutre" id="verdict" aria-live="polite"></p>' +
    '<div class="rangee">' +
    '<button class="btn" id="prec" aria-label="Position précédente">◀ Précédent</button>' +
    '<button class="btn" id="suiv" aria-label="Position suivante">Suivant ▶</button>' +
    '<button class="btn" id="lecture" aria-pressed="false">Faire tourner</button>' +
    '<button class="btn" id="tout">Tout placer</button>' +
    '<button class="btn" id="zero">Recommencer</button>' +
    '</div>' +
    '<div class="reglages">' + curseurHTML('k', 'Position de la pipette', 0, 12, 1) + '</div>' +
    '<div class="rangee" role="group" aria-label="Comparer">' +
    '<span class="etiquette">Comparer :</span>' +
    '<button class="btn" data-cmp="non" aria-pressed="true">Rien</button>' +
    '<button class="btn" data-cmp="meme">' + (SIN ? 'Même sinus' : 'Même cosinus') + '</button>' +
    '<button class="btn" data-cmp="oppose">' + (SIN ? 'Sinus opposé' : 'Cosinus opposé') + '</button>' +
    '<button class="btn" id="courbe" aria-pressed="false">Relier par la courbe</button>' +
    '</div>' +
    '<div class="panneau" id="infos" aria-live="polite"></div>' +
    '<div class="defile"><table class="tableau" id="tableau"></table></div>'

  class Roue extends HTMLElement {
    constructor() {
      super()
      var sh = this.attachShadow({ mode: 'open' })
      sh.appendChild(styleKatex())
      sh.appendChild(TEMPLATE.content.cloneNode(true))
      this._sh = sh
      this._k = 1
      this._cmp = 'non'
      this._courbe = false
    }

    connectedCallback() {
      if (this._monte) return
      this._monte = true
      var self = this, sh = this._sh, svg = sh.getElementById('svg')
      function aller(k) { self._k = borner(Math.round(k), 0, 12); self._rendre() }
      this._aller = aller
      var lect = lecteur(1.25, function () {
        if (self._k >= 12) return false
        aller(self._k + 1)
        return self._k < 12
      }, function (enCours) {
        var b = sh.getElementById('lecture')
        b.setAttribute('aria-pressed', String(enCours))
        b.textContent = enCours ? 'Arrêter' : 'Faire tourner'
      })
      this._lect = lect
      sh.getElementById('k').addEventListener('input', function (e) { lect.arreter(); aller(parseFloat(e.target.value)) })
      sh.getElementById('k-moins').addEventListener('click', function () { lect.arreter(); aller(self._k - 1) })
      sh.getElementById('k-plus').addEventListener('click', function () { lect.arreter(); aller(self._k + 1) })
      sh.getElementById('prec').addEventListener('click', function () { lect.arreter(); aller(self._k - 1) })
      sh.getElementById('suiv').addEventListener('click', function () { lect.arreter(); aller(self._k + 1) })
      sh.getElementById('tout').addEventListener('click', function () { lect.arreter(); aller(12) })
      sh.getElementById('zero').addEventListener('click', function () { lect.arreter(); aller(0) })
      sh.getElementById('lecture').addEventListener('click', function () {
        if (!lect.enCours() && self._k >= 12) aller(0)
        lect.basculer()
      })
      sh.getElementById('courbe').addEventListener('click', function () { self._courbe = !self._courbe; self._rendre() })
      sh.querySelectorAll('[data-cmp]').forEach(function (b) {
        b.addEventListener('click', function () { self._cmp = b.getAttribute('data-cmp'); self._rendre() })
      })

      // Glisser la pipette : sur la roue (angle, aimanté sur P₀…P₁₂) ou le long de l'axe des x.
      var prise = false
      function positionDepuis(e) {
        var ctm = svg.getScreenCTM()
        if (!ctm) return null
        var pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY
        var q = pt.matrixTransform(ctm.inverse())
        if (q.x < GX0 - 14) {
          var a = Math.atan2(CY - q.y, q.x - CX)
          if (a < 0) a += 2 * PI
          var k = Math.round(a / (PI / 6)) % 12
          // P₀ et P₁₂ sont au même endroit : on garde celui qui prolonge le mouvement.
          if (k === 0 && self._k >= 9) k = 12
          return k
        }
        return borner(Math.round((q.x - GX0) / XU / (PI / 6)), 0, 12)
      }
      svg.addEventListener('pointerdown', function (e) {
        var k = positionDepuis(e)
        if (k === null) return
        e.preventDefault()
        prise = true
        lect.arreter()
        try { svg.setPointerCapture(e.pointerId) } catch { /* rien */ }
        if (k !== self._k) aller(k)
      })
      svg.addEventListener('pointermove', function (e) {
        if (!prise) return
        e.preventDefault()
        var k = positionDepuis(e)
        if (k !== null && k !== self._k) aller(k)
      })
      function fin(e) { if (!prise) return; prise = false; try { svg.releasePointerCapture(e.pointerId) } catch { /* rien */ } }
      svg.addEventListener('pointerup', fin)
      svg.addEventListener('pointercancel', fin)
      this._rendre()
    }

    disconnectedCallback() { if (this._lect) this._lect.arreter() }

    /** Positions j ≠ k (0…12) de même valeur (`meme`) ou de valeur opposée (`oppose`). */
    _partenaires() {
      var k = this._k, c = code(k), r = []
      if (this._cmp === 'non') return r
      for (var j = 0; j <= 12; j++) {
        if (j === k || (j % 12 === k % 12)) continue
        if (this._cmp === 'meme' ? code(j) === c : code(j) === -c) r.push(j)
      }
      return r
    }

    _rendre() {
      this._dessiner()
      insecables(this._sh)
    }

    _dessiner() {
      var sh = this._sh, k = this._k, svg = sh.getElementById('svg')
      var part = this._partenaires()
      majCurseur(sh, 'k', k, 'P_{' + k + '}')
      sh.getElementById('prec').disabled = k <= 0
      sh.getElementById('suiv').disabled = k >= 12
      sh.getElementById('courbe').setAttribute('aria-pressed', String(this._courbe))
      var cmp = this._cmp
      sh.querySelectorAll('[data-cmp]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-cmp') === cmp)) })

      svg.innerHTML = ''
      var defs = el('defs', {}, svg)
      var mk = el('marker', { id: 'fleche', markerWidth: '8', markerHeight: '8', refX: '6', refY: '4', orient: 'auto' }, defs)
      el('path', { d: 'M0,0 L8,4 L0,8 Z', class: 'fleche-axe' }, mk)
      var mk2 = el('marker', { id: 'fleche-sky', markerWidth: '7', markerHeight: '7', refX: '5', refY: '3.5', orient: 'auto' }, defs)
      el('path', { d: 'M0,0 L7,3.5 L0,7 Z', class: 'fleche-sky' }, mk2)

      // ---------- Repère (à droite) ----------
      ;[1, -1].forEach(function (v) {
        el('line', { x1: GX0, y1: gy(v), x2: gx(2 * PI) + 6, y2: gy(v), class: 'repere-1' }, svg)
      })
      el('line', { x1: GX0 - 6, y1: CY, x2: gx(2 * PI) + 22, y2: CY, class: 'axe', 'marker-end': 'url(#fleche)' }, svg)
      el('line', { x1: GX0, y1: gy(-1) + 16, x2: GX0, y2: gy(1) - 20, class: 'axe', 'marker-end': 'url(#fleche)' }, svg)
      texte(svg, gx(2 * PI) + 18, CY - 9, 'x', 'axe-nom', 'middle')
      texte(svg, GX0 + 10, gy(1) - 14, 'y', 'axe-nom', 'start')
      texte(svg, GX0 - 6, gy(1) + 4, '1', 'graduation', 'end')
      texte(svg, GX0 - 6, gy(-1) + 4, '−1', 'graduation', 'end')
      for (var j = 1; j <= 12; j++) {
        var xj = gx(j * PI / 6), grand = j % 3 === 0
        el('line', { x1: xj, y1: CY - (grand ? 5 : 3), x2: xj, y2: CY + (grand ? 5 : 3), class: 'tick' }, svg)
      }
      ;[[1, 6], [3, 6], [6, 6], [9, 6], [12, 6]].forEach(function (g) {
        texte(svg, gx(g[0] * PI / g[1]), CY + 18, txtPi(g[0], g[1]), 'graduation', 'middle')
      })

      // ---------- Roue (à gauche) ----------
      for (var s = 0; s < 12; s++) {
        var p = ptRoue(s)
        el('line', { x1: CX, y1: CY, x2: p[0].toFixed(1), y2: p[1].toFixed(1), class: 'rayon-roue' }, svg)
      }
      // diamètre horizontal (le « sol » de l'ombre, la base des hauteurs)
      el('line', { x1: CX - R - 8, y1: CY, x2: CX + R + 8, y2: CY, class: 'trait-soft fin' }, svg)
      el('circle', { cx: CX, cy: CY, r: R, class: 'jante' }, svg)
      el('circle', { cx: CX, cy: CY, r: 3, class: 'moyeu' }, svg)
      texte(svg, CX - 9, CY + 16, 'O', 'axe-nom nom-o', 'middle')
      for (var i = 0; i < 12; i++) {
        var q = ptRoue(i), t = i * PI / 6
        el('circle', { cx: q[0].toFixed(1), cy: q[1].toFixed(1), r: 2.6, class: 'repere-p' }, svg)
        var nom = i === 0 ? 'P₀' : nomP(i)
        var lx = CX + (R + 14) * Math.cos(t), ly = CY - (R + 14) * Math.sin(t) + 4
        var anc = Math.cos(t) > 0.3 ? 'start' : Math.cos(t) < -0.3 ? 'end' : 'middle'
        if (i === 0) { lx = CX + R + 6; ly = CY - 6 }
        texte(svg, lx, ly, nom, 'et et-soft', anc)
      }
      if (k === 12) texte(svg, CX + R + 5, CY + 18, 'P₁₂', 'et et-soft', 'start')

      // arc parcouru P₀ → Pₖ et sa longueur reportée sur l'axe des x
      if (k > 0) {
        var dArc = 'M' + (CX + R) + ',' + CY
        for (var a = 1; a <= k * 8; a++) {
          var ta = a * PI / 48
          dArc += ' L' + (CX + R * Math.cos(ta)).toFixed(1) + ',' + (CY - R * Math.sin(ta)).toFixed(1)
        }
        el('path', { d: dArc, class: 'arc-parcouru' }, svg)
        el('line', { x1: GX0, y1: CY, x2: gx(k * PI / 6).toFixed(1), y2: CY, class: 'axe-parcouru' }, svg)
      }

      // courbe (sur demande)
      if (this._courbe) {
        var dC = ''
        for (var u = 0; u <= 120; u++) {
          var xu = u * 2 * PI / 120
          dC += (u ? ' L' : 'M') + gx(xu).toFixed(1) + ',' + gy(f(xu)).toFixed(1)
        }
        el('path', { d: dC, class: 'courbe' }, svg)
      }

      // points déjà placés (P₀ … Pₖ)
      for (var m = 0; m <= k; m++) {
        el('circle', { cx: gx(m * PI / 6).toFixed(1), cy: gy(f(m * PI / 6)).toFixed(1), r: m === k ? 5.2 : 3.6, class: 'pt-place-' + cls }, svg)
      }

      // partenaires (même valeur / valeur opposée)
      var pk = ptRoue(k)
      part.forEach(function (jj) {
        var pj = ptRoue(jj), xg = gx(jj * PI / 6), yg = gy(f(jj * PI / 6))
        el('circle', { cx: pj[0].toFixed(1), cy: pj[1].toFixed(1), r: 7, class: 'anneau' }, svg)
        el('circle', { cx: xg.toFixed(1), cy: yg.toFixed(1), r: 7, class: 'anneau' }, svg)
        if (SIN) el('line', { x1: pj[0].toFixed(1), y1: pj[1].toFixed(1), x2: xg.toFixed(1), y2: yg.toFixed(1), class: 'lien-rose' }, svg)
        else el('line', { x1: pj[0].toFixed(1), y1: pj[1].toFixed(1), x2: pj[0].toFixed(1), y2: CY, class: 'lien-rose' }, svg)
      })

      var xk = k * PI / 6, vk = f(xk), xgk = gx(xk), ygk = gy(vk)
      if (SIN) {
        // hauteur de la pipette au-dessus (ou en dessous) du diamètre horizontal, reportée par une horizontale
        if (Math.abs(vk) > 1e-9) {
          el('line', { x1: pk[0].toFixed(1), y1: CY, x2: pk[0].toFixed(1), y2: pk[1].toFixed(1), class: 'mesure-sin' }, svg)
          el('line', { x1: pk[0].toFixed(1), y1: pk[1].toFixed(1), x2: xgk.toFixed(1), y2: ygk.toFixed(1), class: 'trait-soft pointille fin' }, svg)
          el('line', { x1: xgk.toFixed(1), y1: CY, x2: xgk.toFixed(1), y2: ygk.toFixed(1), class: 'mesure-sin' }, svg)
        }
      } else {
        // ombre du rayon [OP] (projection sur le diamètre horizontal), pivotée d'un quart de tour, puis reportée
        var hx = CX + R * vk
        el('line', { x1: pk[0].toFixed(1), y1: pk[1].toFixed(1), x2: hx.toFixed(1), y2: CY, class: 'trait-soft pointille fin' }, svg)
        el('line', { x1: CX, y1: CY, x2: pk[0].toFixed(1), y2: pk[1].toFixed(1), class: 'trait' }, svg)
        if (Math.abs(vk) > 1e-9) {
          el('line', { x1: CX, y1: CY, x2: hx.toFixed(1), y2: CY, class: 'mesure-cos' }, svg)
          var yv = CY - R * vk
          el('line', { x1: CX, y1: CY, x2: CX, y2: yv.toFixed(1), class: 'mesure-cos-copie' }, svg)
          // quart de tour de H vers le diamètre vertical (sens positif), petite flèche au bout
          var rr = Math.abs(R * vk), dP = 'M' + hx.toFixed(1) + ',' + CY
          for (var b = 1; b <= 16; b++) {
            var tb = (vk > 0 ? 0 : PI) + b * (PI / 2) / 16
            dP += ' L' + (CX + rr * Math.cos(tb)).toFixed(1) + ',' + (CY - rr * Math.sin(tb)).toFixed(1)
          }
          if (rr > 14) el('path', { d: dP, class: 'pivot', 'marker-end': 'url(#fleche-sky)' }, svg)
          el('line', { x1: CX, y1: yv.toFixed(1), x2: xgk.toFixed(1), y2: ygk.toFixed(1), class: 'trait-soft pointille fin' }, svg)
          el('line', { x1: xgk.toFixed(1), y1: CY, x2: xgk.toFixed(1), y2: ygk.toFixed(1), class: 'mesure-cos' }, svg)
        }
      }
      el('circle', { cx: pk[0].toFixed(1), cy: pk[1].toFixed(1), r: 6.5, class: 'pipette' }, svg)
      el('circle', { cx: xgk.toFixed(1), cy: ygk.toFixed(1), r: 5.2, class: 'pt-place-' + cls }, svg)

      svg.setAttribute('aria-label', (SIN ? 'Roue de vélo de rayon 1 et repère : ' : 'Roue de rayon 1, ombre du rayon et repère : ') +
        'pipette en ' + nomP(k) + ', arc parcouru ' + txtPi(k, 6) + ', ' + (SIN ? 'hauteur ' : 'ombre ') + nb(vk, 2) + ' ; ' + (k + 1) + ' points placés.')

      // ---------- Verdict ----------
      var v = sh.getElementById('verdict')
      var xt = texPi(k, 6), val = texCode(code(k))
      v.className = 'verdict neutre'
      v.innerHTML = 'Pipette en ' + nomP(k) + ' : ' + tex('x=' + xt) + ', ' + tex(nomF + (k === 0 ? '0' : '\\left(' + xt + '\\right)') + '=' + val) +
        (k === 12 ? '. Un tour complet : la courbe recommence.' : '.')

      // ---------- Panneau ----------
      var h = '<p class="titre-panneau">' + (SIN ? 'La hauteur de la pipette' : 'L’ombre du rayon') + '</p>'
      h += '<p class="ligne">La pipette a parcouru ' + (k === 0 ? 'aucun arc' : k === 1 ? 'un arc de ' + tex('\\dfrac{\\pi}{6}') : k + ' arcs de ' + tex('\\dfrac{\\pi}{6}')) +
        '. Le rayon vaut 1 : la distance parcourue est ' + tex('x=' + xt) + '.</p>'
      var c = code(k)
      if (SIN) {
        h += '<p class="ligne">Sa hauteur par rapport au diamètre horizontal est ' + tex(nomF + ' ' + (k === 0 ? '0' : '\\left(' + xt + '\\right)') + '=' + val) +
          (Math.abs(c) === 2 ? ' (environ ' + nb(vk, 2) + ')' : '') + '.' +
          (c < 0 ? ' La pipette est sous le diamètre : la hauteur est négative.' : c === 0 ? ' La pipette est sur le diamètre : la hauteur est nulle.' : '') + '</p>'
      } else {
        h += '<p class="ligne">L’ombre du rayon sur le diamètre horizontal mesure ' + tex(nomF + ' ' + (k === 0 ? '0' : '\\left(' + xt + '\\right)') + '=' + val) +
          (Math.abs(c) === 2 ? ' (environ ' + nb(vk, 2) + ')' : '') + '.' +
          (c < 0 ? ' L’ombre est à gauche de O : elle compte en négatif.' : c === 0 ? ' Le rayon est vertical : son ombre est un seul point.' : '') + '</p>'
        if (c !== 0) h += '<p class="note">On fait pivoter l’ombre d’un quart de tour autour de O, puis on la reporte au-dessus de ' + tex('x') + (c < 0 ? ' (ici en dessous).' : '.') + '</p>'
      }
      h += '<p class="ligne">Point placé dans le repère : ' + tex('\\left(' + xt + '\\,;\\,' + val + '\\right)') + '.</p>'
      if (this._cmp !== 'non') {
        var nomVal = SIN ? 'sinus' : 'cosinus'
        if (!part.length) {
          var ou = SIN ? (c > 0 ? 'tout en haut' : 'tout en bas') : (c > 0 ? 'le plus à droite' : 'le plus à gauche')
          h += '<p class="ligne"><span class="c-rose">Aucune autre position du tour n’a ce ' + nomVal + '.</span> ' + nomP(k) + ' est ' + ou + ' de la roue.</p>'
        } else {
          var liste = part.map(function (jj) { return nomP(jj) + ' (' + tex('x=' + texPi(jj, 6)) + ')' })
          var phrase = liste.length === 1 ? liste[0] : liste.slice(0, -1).join(', ') + ' et ' + liste[liste.length - 1]
          h += '<p class="ligne"><span class="c-rose">' + (this._cmp === 'meme' ? 'Même ' + nomVal : nomVal.charAt(0).toUpperCase() + nomVal.slice(1) + ' opposé') + ' :</span> ' + phrase + '.</p>'
          var regle = ''
          if (this._cmp === 'meme' && c !== 0) regle = SIN ? 'Deux angles qui se complètent jusqu’à ' + tex('\\pi') + ' ont le même sinus : ' + tex('\\sin(\\pi-x)=\\sin x') + '.'
            : 'Deux angles opposés ont le même cosinus : ' + tex('\\cos(-x)=\\cos x') + '. Sur la roue, P et son partenaire sont symétriques par rapport au diamètre horizontal.'
          if (this._cmp === 'oppose' && c !== 0) regle = SIN ? 'Le symétrique par rapport à O a le sinus opposé : ' + tex('\\sin(\\pi+x)=-\\sin x') + '.'
            : 'Le symétrique par rapport à O a le cosinus opposé : ' + tex('\\cos(\\pi+x)=-\\cos x') + '.'
          if (c === 0) regle = 'Ici la valeur est 0, qui est son propre opposé.'
          if (regle) h += '<p class="note">' + regle + '</p>'
        }
      }
      sh.getElementById('infos').innerHTML = h

      // ---------- Tableau de valeurs ----------
      var th = '<tr><th scope="row">' + tex('x') + '</th>', tv = '<tr><th scope="row">' + tex(nomF + ' x') + '</th>'
      for (var n = 0; n <= 12; n++) {
        var c2 = (n === k ? ' class="actif"' : part.indexOf(n) >= 0 ? ' class="partenaire"' : '')
        th += '<td' + c2 + '>' + tex(texPi(n, 6).replace(/\\dfrac/g, '\\tfrac')) + '</td>'
        tv += '<td' + (n > k ? ' class="vide"' : c2) + '>' + (n <= k ? tex(texCode(code(n), true)) : '…') + '</td>'
      }
      sh.getElementById('tableau').innerHTML = '<caption class="note">' + (SIN ? 'Hauteurs reportées' : 'Ombres reportées') + ' (P₀ à P₁₂)</caption>' + th + '</tr>' + tv + '</tr>'
    }
  }

  if (!customElements.get(tag)) customElements.define(tag, Roue)
}
