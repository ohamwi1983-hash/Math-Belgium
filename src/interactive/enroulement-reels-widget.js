/* ================================================================
 * <enroulement-reels-widget> — atelier « La droite des réels s'enroule
 * autour du cercle » (5e (6h), fonctions trigonométriques, point « Le
 * cercle trigonométrique et le radian » ; manuel : synthèses 3 et 4,
 * fig. 17 et 18). La droite des réels, verticale et tangente au cercle
 * trigonométrique en A(1 ; 0), s'enroule autour du cercle (curseur
 * « Enroulement » ou bouton « Enrouler ») : le morceau de droite de 0 à x
 * se pose sur le cercle, le reste de la droite reste tangent au cercle.
 * Le réel x arrive au point M, son point image. Boutons « − 2π » et
 * « + 2π » : x et x + 2kπ arrivent au même point M ; la mesure
 * principale (dans ]−π ; π]) et le nombre de tours s'affichent. Deux
 * écritures de x : multiples de π⁄12 (valeurs exactes) ou décimaux.
 * Fenêtre FIXE (rayon 1 = 56 px), flèche au bout de la droite, figure
 * seule dans sa <svg>. Chaque nouveau tour est dessiné un peu plus à
 * l'extérieur (sinon les tours se cacheraient l'un l'autre) ; le point M
 * reste sur le cercle, relié au réel x par un pointillé.
 * Web Component (Shadow DOM).
 * ================================================================ */
import { styleKatex, tex, texIntervalle, CSS_BASE } from './katex-shadow.js'
import { curseurHTML, majCurseur, borner } from './variables-aleatoires-commun.js'
import { CSS_LIEUX, lecteur } from './lieux-geometriques-commun.js'
import { CSS_STAT, el, texte } from './statistique-deux-variables-commun.js'
import { CSS_RS, insecables, nb, texNb } from './nombres-reels-suites-commun.js'
import { texPi, txtPi, cosTexDeg, sinTexDeg } from './roue-trigo-commun.js'

var PI = Math.PI, DEUX_PI = 2 * PI
var W = 440, H = 420, OX = 168, OY = 210, U = 56
var ECART_TOUR = 0.11 // écart (en unités) entre deux tours enroulés
var RAMPE = 0.35 // longueur (en radians) du passage d'un tour au suivant
var M_MAX = 48 // x de −4π à 4π en mode « fractions de π » (pas π⁄12)
var D_MAX = 62 // partie décimale de −6,2 à 6,2 en mode « décimal »

function px(X, Y) { return [OX + U * X, OY - U * Y] }
function lisse(t) { t = borner(t, 0, 1); return t * t * (3 - 2 * t) }
/** Rayon (en unités) du point de la droite de valeur u, une fois enroulé : 1 au premier tour, puis un peu plus. */
function rayon(u) {
  var a = Math.abs(u) / DEUX_PI, base = Math.floor(a), frac = a - base
  var seuil = 1 - RAMPE / DEUX_PI
  return 1 + ECART_TOUR * (base + lisse((frac - seuil) / (1 - seuil)))
}

var TEMPLATE = document.createElement('template')
TEMPLATE.innerHTML =
  '<style>' + CSS_BASE + CSS_LIEUX + CSS_STAT + CSS_RS +
  '.figure svg{max-width:460px;}' +
  '.cercle-unite{fill:none;stroke:var(--ink-soft,#51626f);stroke-width:1.6;}' +
  '.ruban{fill:none;stroke:var(--sky,#2f6fb0);stroke-width:3;stroke-linecap:round;stroke-linejoin:round;}' +
  '.ruban-tick{stroke:var(--sky-ink,#1f4e7d);stroke-width:1.4;}' +
  '.et-ruban{font-size:12px;font-weight:700;font-family:var(--sans,sans-serif);fill:var(--sky-ink,#1f4e7d);' +
  'paint-order:stroke;stroke:var(--surface-2,#f7f9fb);stroke-width:3.5px;stroke-linejoin:round;}' +
  '.pt-x{fill:var(--accent,#b65c1f);stroke:var(--surface,#fff);stroke-width:2;}' +
  '.pt-m{fill:var(--ink,#182430);}' +
  '.arc-principal{fill:none;stroke:var(--good,#2f7a4f);stroke-width:2.4;}' +
  '.fleche-good{fill:var(--good,#2f7a4f);}' +
  '.indic{fill:var(--accent,#b65c1f);}' +
  '.mode .btn{font-size:0.88rem;}' +
  '.liste-reels{line-height:2.1;}' +
  '</style>' +
  '<p class="consigne">Choisis un réel x, puis enroule la droite des réels autour du cercle : x arrive sur son point image M. Ajoute ou retire des tours de 2π.</p>' +
  '<div class="rangee mode" role="group" aria-label="Écriture de x">' +
  '<button class="btn" data-mode="pi">x en fractions de π</button>' +
  '<button class="btn" data-mode="dec">x décimal</button></div>' +
  '<div class="figure"><svg id="svg" viewBox="0 0 ' + W + ' ' + H + '" xmlns="http://www.w3.org/2000/svg" role="img"></svg></div>' +
  '<p class="verdict neutre" id="verdict" aria-live="polite"></p>' +
  '<div class="rangee">' +
  '<button class="btn" id="moins2pi" aria-label="Retirer un tour : x moins 2π">− 2π</button>' +
  '<button class="btn" id="enrouler" aria-pressed="false">Enrouler</button>' +
  '<button class="btn" id="plus2pi" aria-label="Ajouter un tour : x plus 2π">+ 2π</button>' +
  '</div>' +
  '<div class="reglages">' + curseurHTML('x', 'Réel x', -M_MAX, M_MAX, 1) + curseurHTML('p', 'Enroulement', 0, 100, 1) + '</div>' +
  '<div class="panneau" id="infos" aria-live="polite"></div>'

class EnroulementReelsWidget extends HTMLElement {
  constructor() {
    super()
    var sh = this.attachShadow({ mode: 'open' })
    sh.appendChild(styleKatex())
    sh.appendChild(TEMPLATE.content.cloneNode(true))
    this._sh = sh
    this._mode = 'pi'
    this._m = 10 // x = 5π⁄6
    this._dd = 0 // partie décimale × 10 (mode « décimal »)
    this._p = 0 // enroulement, de 0 à 1
    this._cible = 1
  }

  connectedCallback() {
    if (this._monte) return
    this._monte = true
    var self = this, sh = this._sh
    var lect = lecteur(60, function () {
      var p = self._p + (self._cible > self._p ? 1 : -1) / 75
      self._p = borner(p, 0, 1)
      self._rendre()
      return !(self._p === 0 || self._p === 1)
    }, function () { self._rendre() })
    this._lect = lect
    sh.querySelectorAll('[data-mode]').forEach(function (b) {
      b.addEventListener('click', function () {
        var mo = b.getAttribute('data-mode')
        if (mo === self._mode) return
        self._mode = mo
        if (mo === 'pi') { self._m = 10; self._dd = 0 } else { self._m = 0; self._dd = 20 }
        var inp = sh.getElementById('x')
        inp.min = String(mo === 'pi' ? -M_MAX : -D_MAX)
        inp.max = String(mo === 'pi' ? M_MAX : D_MAX)
        self._rendre()
      })
    })
    function reglerCurseur(v) {
      v = Math.round(v)
      if (self._mode === 'pi') self._m = borner(v, -M_MAX, M_MAX)
      else self._dd = borner(v, -D_MAX, D_MAX)
      self._rendre()
    }
    sh.getElementById('x').addEventListener('input', function (e) { reglerCurseur(parseFloat(e.target.value)) })
    sh.getElementById('x-moins').addEventListener('click', function () { reglerCurseur((self._mode === 'pi' ? self._m : self._dd) - 1) })
    sh.getElementById('x-plus').addEventListener('click', function () { reglerCurseur((self._mode === 'pi' ? self._m : self._dd) + 1) })
    function tour(s) {
      var lim = self._mode === 'pi' ? M_MAX : 24
      var m = self._m + 24 * s
      if (Math.abs(m) <= lim) { self._m = m; self._rendre() }
    }
    sh.getElementById('moins2pi').addEventListener('click', function () { tour(-1) })
    sh.getElementById('plus2pi').addEventListener('click', function () { tour(1) })
    function reglerP(v) { lect.arreter(); self._p = borner(Math.round(v) / 100, 0, 1); self._rendre() }
    sh.getElementById('p').addEventListener('input', function (e) { reglerP(parseFloat(e.target.value)) })
    sh.getElementById('p-moins').addEventListener('click', function () { reglerP(Math.round(self._p * 100) - 5) })
    sh.getElementById('p-plus').addEventListener('click', function () { reglerP(Math.round(self._p * 100) + 5) })
    sh.getElementById('enrouler').addEventListener('click', function () {
      if (lect.enCours()) { lect.arreter(); return }
      self._cible = self._p >= 1 ? 0 : 1
      lect.lancer()
    })
    this._rendre()
  }

  disconnectedCallback() { if (this._lect) this._lect.arreter() }

  _valeur() { return this._dd / 10 + this._m * PI / 12 }

  /** x en LaTeX. */
  _texX() {
    if (this._mode === 'pi') return texPi(this._m, 12)
    var d = this._dd / 10, k = this._m / 24
    if (k === 0) return texNb(d, 1)
    var tk = (Math.abs(k) === 1 ? '' : Math.abs(k)) + '2\\pi'
    if (d === 0) return (k < 0 ? '-' : '') + tk
    return texNb(d, 1) + (k > 0 ? '+' : '-') + tk
  }

  /** Mesure principale α (dans ]−π ; π]) et nombre de tours k : x = α + 2kπ. */
  _principale() {
    if (this._mode === 'pi') {
      var n = ((this._m % 24) + 24) % 24
      if (n > 12) n -= 24
      return { n: n, alpha: n * PI / 12, k: (this._m - n) / 24, exact: true }
    }
    var v = this._valeur(), j = Math.ceil((v - PI) / DEUX_PI - 1e-12)
    return { alpha: v - DEUX_PI * j, k: j, exact: false }
  }

  _rendre() {
    this._dessiner()
    insecables(this._sh)
  }

  _dessiner() {
    var sh = this._sh, svg = sh.getElementById('svg'), self = this
    var x = this._valeur(), p = this._p, w = p * x, sg = x >= 0 ? 1 : -1, fini = p >= 1 - 1e-9
    var piMode = this._mode === 'pi', X = this._texX(), P = this._principale()

    // ---------- Contrôles ----------
    sh.querySelectorAll('[data-mode]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-mode') === self._mode)) })
    majCurseur(sh, 'x', piMode ? this._m : this._dd, 'x=' + (piMode ? X : texNb(this._dd / 10, 1)))
    majCurseur(sh, 'p', Math.round(p * 100), '0')
    sh.getElementById('nom-p').textContent = Math.round(p * 100) + ' %'
    sh.getElementById('nom-x').setAttribute('title', piMode ? 'réel x' : 'partie décimale de x')
    var lim = piMode ? M_MAX : 24
    sh.getElementById('moins2pi').disabled = this._m - 24 < -lim
    sh.getElementById('plus2pi').disabled = this._m + 24 > lim
    var bE = sh.getElementById('enrouler'), enCours = this._lect && this._lect.enCours()
    bE.textContent = enCours ? 'Arrêter' : fini ? 'Dérouler' : 'Enrouler'
    bE.setAttribute('aria-pressed', String(!!enCours))

    // ---------- Figure ----------
    svg.innerHTML = ''
    var defs = el('defs', {}, svg)
    var mk = el('marker', { id: 'fleche', markerWidth: '8', markerHeight: '8', refX: '6', refY: '4', orient: 'auto' }, defs)
    el('path', { d: 'M0,0 L8,4 L0,8 Z', class: 'fleche-axe' }, mk)
    var mkb = el('marker', { id: 'fleche-ruban', markerWidth: '13', markerHeight: '12', refX: '10', refY: '6', orient: 'auto', markerUnits: 'userSpaceOnUse' }, defs)
    el('path', { d: 'M0,0 L13,6 L0,12 Z', style: 'fill:var(--sky,#2f6fb0)' }, mkb)
    var mkg = el('marker', { id: 'fleche-good', markerWidth: '10', markerHeight: '10', refX: '7', refY: '5', orient: 'auto', markerUnits: 'userSpaceOnUse' }, defs)
    el('path', { d: 'M0,0 L10,5 L0,10 Z', class: 'fleche-good' }, mkg)

    // axes du repère (en fond), cercle trigonométrique
    el('line', { x1: OX - U * 1.75, y1: OY, x2: OX + U * 1.55, y2: OY, class: 'grille' }, svg)
    el('line', { x1: OX, y1: OY + U * 1.6, x2: OX, y2: OY - U * 1.6, class: 'grille' }, svg)
    el('circle', { cx: OX, cy: OY, r: U, class: 'cercle-unite' }, svg)
    el('circle', { cx: OX, cy: OY, r: 2.6, class: 'pt-m' }, svg)
    texte(svg, OX - 8, OY + 15, 'O', 'axe-nom', 'middle')

    // position et normale (vers l'extérieur) du point de valeur u de la droite
    function pos(u) {
      if (x !== 0 && sg * u >= 0 && sg * u <= sg * w) { var r = rayon(u); return [r * Math.cos(u), r * Math.sin(u), Math.cos(u), Math.sin(u), 'cercle'] }
      if (x !== 0 && sg * u > sg * w) {
        var rw = rayon(w), lx = rw * Math.cos(w), ly = rw * Math.sin(w)
        return [lx - (u - w) * Math.sin(w), ly + (u - w) * Math.cos(w), Math.cos(w), Math.sin(w), 'tangente']
      }
      return [1, u, 1, 0, 'droite']
    }
    function dedans(q, marge) { return q[0] >= marge && q[0] <= W - marge && q[1] >= marge && q[1] <= H - marge }

    // le ruban (la droite des réels)
    var LOIN = 22
    if (x === 0) {
      el('line', { x1: px(1, -LOIN)[0], y1: px(1, -LOIN)[1], x2: px(1, LOIN)[0], y2: px(1, LOIN)[1], class: 'ruban' }, svg)
    } else {
      var a0 = px(1, 0), a1 = px(1, -sg * LOIN)
      el('line', { x1: a0[0], y1: a0[1], x2: a1[0].toFixed(1), y2: a1[1].toFixed(1), class: 'ruban' }, svg)
      var dR = ''
      var nPas = Math.max(1, Math.ceil(Math.abs(w) / 0.02))
      for (var i = 0; i <= nPas; i++) {
        var u = w * i / nPas, q = pos(u), s = px(q[0], q[1])
        dR += (i ? ' L' : 'M') + s[0].toFixed(1) + ',' + s[1].toFixed(1)
      }
      el('path', { d: dR, class: 'ruban' }, svg)
      var l0 = pos(w), l1 = pos(w + sg * LOIN), s0 = px(l0[0], l0[1]), s1 = px(l1[0], l1[1])
      el('line', { x1: s0[0].toFixed(1), y1: s0[1].toFixed(1), x2: s1[0].toFixed(1), y2: s1[1].toFixed(1), class: 'ruban' }, svg)
    }
    // flèche au bout « positif » de la droite, sur le bord du cadre
    ;(function () {
      var debut = null, fin = null
      for (var u = (x === 0 ? 0 : Math.max(0, sg > 0 ? w : 0)); u < 26; u += 0.05) {
        var q = pos(u), s = px(q[0], q[1])
        if (dedans(s, 10)) { debut = fin; fin = s } else if (fin) break
      }
      if (debut && fin) el('line', { x1: debut[0].toFixed(1), y1: debut[1].toFixed(1), x2: fin[0].toFixed(1), y2: fin[1].toFixed(1), class: 'ruban', 'marker-end': 'url(#fleche-ruban)', style: 'stroke-width:3' }, svg)
    })()

    // graduations du ruban
    var pas = piMode ? PI / 12 : 0.5
    var nMax = Math.ceil(26 / pas)
    for (var t = -nMax; t <= nMax; t++) {
      var uu = t * pas, q2 = pos(uu), s2 = px(q2[0], q2[1])
      if (!dedans(s2, 2)) continue
      var ecrit = piMode ? t % 6 === 0 : t % 2 === 0
      var lg = ecrit ? 5 : 3
      el('line', { x1: (s2[0] - lg * q2[2]).toFixed(1), y1: (s2[1] + lg * q2[3]).toFixed(1), x2: (s2[0] + lg * q2[2]).toFixed(1), y2: (s2[1] - lg * q2[3]).toFixed(1), class: 'ruban-tick' }, svg)
      if (!ecrit) continue
      // sur le cercle : étiquettes du premier tour seulement (les tours suivants se superposeraient)
      if (q2[4] === 'cercle' && Math.abs(uu) > DEUX_PI - RAMPE) continue
      // x arrivé sur le cercle : le reste de la droite garde ses graduations, sans nombres (on regarde M)
      if (q2[4] === 'tangente' && fini) continue
      var lab = uu === 0 ? '0' : piMode ? txtPi(t / 6, 2) : nb(uu, 0)
      var ex = s2[0] + 15 * q2[2], ey = s2[1] - 15 * q2[3] + 4
      if (ex < 12 || ex > W - 12 || ey < 14 || ey > H - 6) continue
      texte(svg, ex, ey, lab, 'et-ruban', q2[2] > 0.4 ? 'start' : q2[2] < -0.4 ? 'end' : 'middle')
    }
    texte(svg, px(1, 0)[0] - 12, px(1, 0)[1] - 6, 'A', 'et et-soft', 'end')

    // point image M, angle orienté de la mesure principale
    if (fini) {
      var M = px(Math.cos(x), Math.sin(x)), A = px(1, 0)
      el('line', { x1: OX, y1: OY, x2: A[0], y2: A[1], class: 'trait-soft' }, svg)
      el('line', { x1: OX, y1: OY, x2: M[0].toFixed(1), y2: M[1].toFixed(1), class: 'trait-soft' }, svg)
      var al = P.alpha
      if (Math.abs(al) > 1e-9) {
        var ra = 0.3, dA = ''
        var nA = Math.max(4, Math.ceil(Math.abs(al) / 0.05))
        for (var j = 0; j <= nA; j++) {
          var ta = al * j / nA, sa = px(ra * Math.cos(ta), ra * Math.sin(ta))
          dA += (j ? ' L' : 'M') + sa[0].toFixed(1) + ',' + sa[1].toFixed(1)
        }
        el('path', { d: dA, class: 'arc-principal', 'marker-end': 'url(#fleche-good)' }, svg)
        var sl = px(0.48 * Math.cos(al / 2), 0.48 * Math.sin(al / 2))
        texte(svg, sl[0], sl[1] + 4, 'α', 'et et-good', 'middle')
      }
      var rx = rayon(x)
      if (rx > 1.001) {
        var Rx = px(rx * Math.cos(x), rx * Math.sin(x))
        el('line', { x1: M[0].toFixed(1), y1: M[1].toFixed(1), x2: Rx[0].toFixed(1), y2: Rx[1].toFixed(1), class: 'trait-soft pointille fin' }, svg)
      }
      el('circle', { cx: M[0].toFixed(1), cy: M[1].toFixed(1), r: 5, class: 'pt-m' }, svg)
      var rl = 1 + ECART_TOUR * 2 + 0.34
      var sm = px(rl * Math.cos(x), rl * Math.sin(x))
      texte(svg, sm[0], sm[1] + 5, 'M', 'et', 'middle')
    }

    // le réel x sur le ruban
    var qx = pos(x), sx = px(qx[0], qx[1])
    if (dedans(sx, 6)) {
      el('circle', { cx: sx[0].toFixed(1), cy: sx[1].toFixed(1), r: 6.5, class: 'pt-x' }, svg)
      var lx = sx[0] - 14 * qx[2], ly = sx[1] + 14 * qx[3] + 4
      if (!fini) texte(svg, lx, ly, 'x', 'et et-acc', qx[2] > 0.4 ? 'end' : qx[2] < -0.4 ? 'start' : 'middle')
    } else {
      // hors du cadre : petit triangle sur le bord, dans la direction de x
      var cx = borner(sx[0], 14, W - 14), cy = borner(sx[1], 14, H - 14)
      var ang = Math.atan2(sx[1] - cy, sx[0] - cx)
      var tri = [[10, 0], [-6, -7], [-6, 7]].map(function (v) {
        return (cx + v[0] * Math.cos(ang) - v[1] * Math.sin(ang)).toFixed(1) + ',' + (cy + v[0] * Math.sin(ang) + v[1] * Math.cos(ang)).toFixed(1)
      }).join(' ')
      el('polygon', { points: tri, class: 'indic' }, svg)
      texte(svg, cx - 16 * Math.cos(ang), cy - 16 * Math.sin(ang) + 4, 'x', 'et et-acc', 'middle')
    }
    svg.setAttribute('aria-label', 'Cercle trigonométrique et droite des réels tangente en A, enroulée à ' + Math.round(p * 100) + ' % ; réel x = ' +
      (piMode ? txtPi(this._m, 12) : nb(x, 3)) + (fini ? ', arrivé au point M' : ''))

    // ---------- Verdict ----------
    var v = sh.getElementById('verdict')
    if (fini) {
      v.className = 'verdict ok'
      v.textContent = 'Le réel x est arrivé sur le cercle, au point M.' +
        (P.k === 0 ? '' : ' Il a fait ' + Math.abs(P.k) + ' tour' + (Math.abs(P.k) > 1 ? 's' : '') + ' complet' + (Math.abs(P.k) > 1 ? 's' : '') + ' avant.')
    } else {
      v.className = 'verdict neutre'
      v.textContent = 'Droite enroulée à ' + Math.round(p * 100) + ' %. ' + (x === 0 ? 'Le réel 0 est déjà en A.' : 'Appuie sur « Enrouler » ou fais glisser le curseur.')
    }

    // ---------- Panneau ----------
    var tk = function (k) { return k === 0 ? '' : (k > 0 ? '+' : '-') + (Math.abs(k) === 1 ? '' : Math.abs(k)) + '2\\pi' }
    var h = '<p class="titre-panneau">Le réel x et son point image</p>'
    var approx = piMode ? (this._m % 12 === 0 ? '' : ' (environ ' + nb(x, 2) + ')') : (this._m === 0 ? '' : ' (environ ' + nb(x, 3) + ')')
    var arcTex = piMode ? texPi(Math.abs(this._m), 12) : this._m === 0 ? texNb(Math.abs(x), 1) : '\\approx ' + texNb(Math.abs(x), 3)
    h += '<p class="ligne">' + tex('x=' + X) + approx + '. ' +
      (x === 0 ? 'Le réel 0 correspond au point A.' : 'Son arc depuis A mesure ' + tex(arcTex) +
        ', dans le sens ' + (x > 0 ? 'positif (contraire des aiguilles d’une montre).' : 'négatif (celui des aiguilles d’une montre).')) + '</p>'
    var texA, egal = '='
    if (P.exact) texA = texPi(P.n, 12)
    else {
      // mode décimal : x = d + 2Kπ, donc α = d + 2(K − k)π exactement
      var nT = this._m / 24 - P.k, dd = this._dd / 10
      texA = nT === 0 ? texNb(dd, 1)
        : (dd === 0 ? (nT < 0 ? '-' : '') : texNb(dd, 1) + (nT > 0 ? '+' : '-')) + (Math.abs(nT) === 1 ? '' : Math.abs(nT)) + '2\\pi' + '\\approx ' + texNb(P.alpha, 3)
    }
    var decomp = !P.exact ? '\\alpha' + tk(P.k) : (Math.abs(P.alpha) < 1e-12 && P.k !== 0) ? tk(P.k).replace(/^\+/, '') : texA + tk(P.k)
    h += '<p class="ligne"><strong>Mesure principale :</strong> ' + tex('\\alpha' + egal + texA) + '. C’est l’unique mesure de l’angle dans ' +
      tex(texIntervalle('-\\pi', '\\pi', true, false)) + '.</p>'
    if (P.k === 0) h += '<p class="ligne">' + tex('x') + ' est déjà dans cet intervalle : c’est sa propre mesure principale.</p>'
    else h += '<p class="ligne">' + tex('x' + egal + decomp) + ' : ' + Math.abs(P.k) + ' tour' + (Math.abs(P.k) > 1 ? 's' : '') + ' complet' + (Math.abs(P.k) > 1 ? 's' : '') +
      ' dans le sens ' + (P.k > 0 ? 'positif' : 'négatif') + ', puis encore ' + tex('\\alpha') + '.</p>'
    var cT = piMode ? cosTexDeg(15 * this._m) : null, sT = piMode ? sinTexDeg(15 * this._m) : null
    var coord = cT !== null ? '=\\left(' + cT + '\\,;\\,' + sT + '\\right)' : '\\approx\\left(' + texNb(Math.cos(x), 2) + '\\,;\\,' + texNb(Math.sin(x), 2) + '\\right)'
    h += '<p class="ligne">Coordonnées de M : ' + tex('\\left(\\cos x\\,;\\,\\sin x\\right)' + coord) + '.</p>'
    // les réels x + 2kπ (même point image)
    var items = []
    for (var kk = -2; kk <= 2; kk++) {
      var t2 = piMode ? texPi(this._m + 24 * kk, 12) : (kk === 0 ? X : (function () {
        var mm = self._m + 24 * kk, d = self._dd / 10, kt = mm / 24
        if (kt === 0) return texNb(d, 1)
        var tt = (Math.abs(kt) === 1 ? '' : Math.abs(kt)) + '2\\pi'
        return d === 0 ? (kt < 0 ? '-' : '') + tt : texNb(d, 1) + (kt > 0 ? '+' : '-') + tt
      })())
      items.push(kk === 0 ? '<span class="c-acc">' + tex(t2) + '</span>' : tex(t2))
    }
    h += '<p class="ligne liste-reels">Ces réels ont tous le même point image M : … ; ' + items.join(' ; ') + ' ; …</p>'
    h += '<p class="note">Ils diffèrent d’un multiple de ' + tex('2\\pi') + ', la longueur du cercle : ce sont les réels ' + tex('x+2k\\pi') + ', avec ' + tex('k\\in\\mathbb{Z}') + '.</p>'
    sh.getElementById('infos').innerHTML = h
  }
}

if (!customElements.get('enroulement-reels-widget')) customElements.define('enroulement-reels-widget', EnroulementReelsWidget)
