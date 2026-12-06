/* ================================================================
 * <partie-entiere-widget> — atelier « La partie entière »
 * (5e (6h), « Continuité », point 4 ; manuel : synthèse 4, f6 de
 * l'exploration 2, exercice 4 f).
 * Graphique en escalier de E(x) = plus grand entier ≤ x (ronds pleins au
 * début de chaque marche, ronds vides à la fin) et/ou de la scie
 * D(x) = x − E(x). x bouge au curseur (pas 0,01), aux boutons − / +, au
 * clavier ou en touchant la figure ; boutons « juste avant n », « n »,
 * « juste après n » pour l'entier le plus proche. Panneau : n ≤ x < n + 1,
 * E(x), D(x), et en un entier les limites à gauche et à droite (saut).
 * Fenêtre FIXE x ∈ [−3,5 ; 4,5]. Web Component (Shadow DOM).
 * ================================================================ */
import { styleKatex, tex, texNombre, svgEl } from './katex-shadow.js'
import { CSS_LIMITES, repere, texte, curseur, choix } from './limites-commun.js'
import { CSS_FORMELLES } from './limites-formelles-commun.js'
import { insecables } from './nombres-reels-suites-commun.js'

var XMIN = -3.5, XMAX = 4.5
var VUES = [
  { id: 'E', html: tex('E(x)'), aria: 'Partie entière E' },
  { id: 'D', html: tex('D(x)=x-E(x)'), aria: 'Fonction D' },
  { id: 'ED', html: 'Les deux', aria: 'Les deux fonctions' },
]

/** Arrondi au centième, sans −0. */
function c(x) { var r = Math.round(x * 100) / 100; return r === 0 ? 0 : r }
function E(x) { return Math.floor(c(x) + 1e-9) }

var T = document.createElement('template')
T.innerHTML =
  '<style>' + CSS_LIMITES + CSS_FORMELLES +
  '.marche{stroke:var(--accent,#b65c1f);stroke-width:3;stroke-linecap:round;}' +
  '.scie{stroke:var(--sky,#2f6fb0);stroke-width:2.6;stroke-linecap:round;}' +
  '.pt-vide{fill:var(--surface-2,#f7f9fb);stroke:var(--accent,#b65c1f);stroke-width:2.2;}' +
  '.pt-vide-2{fill:var(--surface-2,#f7f9fb);stroke:var(--sky,#2f6fb0);stroke-width:2.2;}' +
  '.pt-2{fill:var(--sky,#2f6fb0);}' +
  '.curseur-x{stroke:var(--plan,#6b4fa0);stroke-width:1.6;stroke-dasharray:4 3;}' +
  '.pt-x{fill:var(--plan,#6b4fa0);stroke:var(--surface,#fff);stroke-width:1.5;}' +
  '.prise{fill:transparent;cursor:ew-resize;}' +
  '.legende i.lE{border-top-color:var(--accent,#b65c1f);}' +
  '.legende i.lD{border-top-color:var(--sky,#2f6fb0);}' +
  '</style>' +
  '<p class="choix-titre">Que veux-tu voir ?</p>' +
  '<div id="choix-vue"></div>' +
  '<div class="figure"><svg id="svg" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Partie entière en escalier"></svg></div>' +
  '<div class="legende" id="legende"></div>' +
  '<p class="formule" id="valeurs" aria-live="polite"></p>' +
  '<div id="reg"></div>' +
  '<div class="rangee" id="approche" role="group" aria-label="Approcher un entier"></div>' +
  '<div class="panneau" id="pan" aria-live="polite"></div>'

class PartieEntiereWidget extends HTMLElement {
  constructor() {
    super()
    var sh = this.attachShadow({ mode: 'open' })
    sh.appendChild(styleKatex())
    sh.appendChild(T.content.cloneNode(true))
    this._sh = sh
    this._x = 2.7
    this._vue = 'E'
  }

  connectedCallback() {
    if (this._monte) return
    this._monte = true
    var self = this, sh = this._sh
    choix(sh.getElementById('choix-vue'), VUES, 'E', function (id) { self._vue = id; self._rendre() }, 'Fonctions affichées')
    this._cX = curseur(sh.getElementById('reg'), {
      min: -3, max: XMAX - 0.2, pas: 0.01, valeur: this._x, aria: 'Valeur de x', largeurNom: '96px',
      nom: function (v) { return tex('x=' + texNombre(v, 2)) },
      changer: function (v) { self._x = c(v); self._rendre() },
    })
    sh.getElementById('approche').addEventListener('click', function (e) {
      var b = e.target.closest('button[data-x]')
      if (!b) return
      self._fixer(parseFloat(b.getAttribute('data-x')))
    })
    var svg = sh.getElementById('svg')
    var glisse = false
    function depuis(e) {
      if (!self._R) return
      var r = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal
      var px = ((e.clientX - r.left) / r.width) * vb.width
      var x = self._R.x0 + ((px - 34) / (vb.width - 34 - 18)) * (self._R.x1 - self._R.x0)
      self._fixer(Math.max(-3, Math.min(XMAX - 0.2, x)))
    }
    svg.addEventListener('pointerdown', function (e) { glisse = true; svg.setPointerCapture(e.pointerId); depuis(e) })
    svg.addEventListener('pointermove', function (e) { if (glisse) depuis(e) })
    svg.addEventListener('pointerup', function () { glisse = false })
    svg.addEventListener('pointercancel', function () { glisse = false })
    this._rendre()
  }

  _fixer(x) {
    this._x = c(x)
    this._cX.fixer(this._x)
    this._rendre()
  }

  _rendre() {
    var sh = this._sh, x = this._x, vue = this._vue
    var voirE = vue !== 'D', voirD = vue !== 'E'
    var R = repere(sh.getElementById('svg'), {
      x0: XMIN, x1: XMAX, y0: voirE ? -3.6 : -0.6, y1: voirE ? 4.4 : 1.6, L: 420, H: voirE ? 330 : 220,
      gx: [-3, -2, -1, 1, 2, 3, 4], gy: voirE ? [-3, -2, -1, 1, 2, 3, 4] : [1],
    })
    this._R = R
    for (var n = -4; n <= 4; n++) {
      var u = Math.max(XMIN, n), v = Math.min(XMAX, n + 1)
      if (v <= u) continue
      if (voirE) {
        R.zone.appendChild(svgEl('line', { x1: R.px(u), x2: R.px(v), y1: R.py(n), y2: R.py(n), class: 'marche' }))
        if (n >= XMIN) R.zone.appendChild(svgEl('circle', { cx: R.px(n), cy: R.py(n), r: 4.5, class: 'pt' }))
        if (n + 1 <= XMAX) R.zone.appendChild(svgEl('circle', { cx: R.px(n + 1), cy: R.py(n), r: 4.5, class: 'pt-vide' }))
      }
      if (voirD) {
        R.zone.appendChild(svgEl('line', { x1: R.px(u), x2: R.px(v), y1: R.py(u - n), y2: R.py(v - n), class: 'scie' }))
        if (n >= XMIN) R.zone.appendChild(svgEl('circle', { cx: R.px(n), cy: R.py(0), r: 4.5, class: 'pt-2' }))
        if (n + 1 <= XMAX) R.zone.appendChild(svgEl('circle', { cx: R.px(n + 1), cy: R.py(1), r: 4.5, class: 'pt-vide-2' }))
      }
    }
    var e = E(x), d = c(x - e)
    R.svg.appendChild(svgEl('line', { x1: R.px(x), x2: R.px(x), y1: R.py(R.y0), y2: R.py(R.y1), class: 'curseur-x' }))
    if (voirE) R.svg.appendChild(svgEl('circle', { cx: R.px(x), cy: R.py(e), r: 6.5, class: 'pt-x' }))
    if (voirD) R.svg.appendChild(svgEl('circle', { cx: R.px(x), cy: R.py(d), r: 6.5, class: 'pt-x' }))
    texte(R.svg, R.px(x) + (x > 3 ? -6 : 6), R.py(R.y1) + 12, 'x', 'etiq etiq-plan etiq-gras', x > 3 ? 'end' : 'start')
    R.svg.appendChild(svgEl('rect', { x: R.px(R.x0), y: R.py(R.y1), width: R.px(R.x1) - R.px(R.x0), height: R.py(R.y0) - R.py(R.y1), class: 'prise' }))
    R.svg.setAttribute('aria-label', 'Escalier de la partie entière, x = ' + texNombre(x, 2).replace('{,}', ',') + ', E(x) = ' + e)

    var leg = ''
    if (voirE) leg += '<span><i class="lE"></i>E(x)</span>'
    if (voirD) leg += '<span><i class="lD"></i>D(x) = x − E(x)</span>'
    sh.getElementById('legende').innerHTML = leg + '<span>rond plein : valeur prise · rond vide : jamais atteinte</span>'

    var vals = []
    if (voirE) vals.push(tex('E(' + texNombre(x, 2) + ')=' + e))
    if (voirD) vals.push(tex('D(' + texNombre(x, 2) + ')=' + texNombre(d, 2)))
    sh.getElementById('valeurs').innerHTML = vals.join(' ; ')

    // Boutons d'approche de l'entier le plus proche
    var k = Math.round(x)
    if (k < XMIN + 0.3) k = Math.ceil(XMIN + 0.3)
    if (k > XMAX - 0.3) k = Math.floor(XMAX - 0.3)
    sh.getElementById('approche').innerHTML =
      '<button class="btn" type="button" data-x="' + (k - 0.01) + '">Juste avant ' + tex(String(k)) + '</button>' +
      '<button class="btn" type="button" data-x="' + k + '">' + tex('x=' + k) + '</button>' +
      '<button class="btn" type="button" data-x="' + (k + 0.01) + '">Juste après ' + tex(String(k)) + '</button>'

    var p = ''
    var entier = Math.abs(x - Math.round(x)) < 1e-9
    p += '<p>' + tex(e + '\\leq ' + texNombre(x, 2) + '<' + (e + 1)) + ', donc ' + tex('E(' + texNombre(x, 2) + ')=' + e) + '.' +
      (x < 0 && !entier ? ' Pour un nombre négatif, ce n’est pas l’entier devant la virgule.' : '') + '</p>'
    if (entier) {
      var nn = Math.round(x)
      if (voirE) p += '<p class="verdict ko">En ' + tex('x=' + nn) + ' : ' + tex('\\lim\\limits_{x\\to ' + nn + '^-}E(x)=' + (nn - 1)) + ' et ' + tex('\\lim\\limits_{x\\to ' + nn + '^+}E(x)=' + nn + '=E(' + nn + ')') + '. La courbe saute : E n’est pas continue en ' + tex(String(nn)) + '.</p>'
      if (voirD) p += '<p class="verdict ko">' + tex('D(' + nn + ')=0') + ', mais ' + tex('\\lim\\limits_{x\\to ' + nn + '^-}D(x)=1') + ' : D n’est pas continue en ' + tex(String(nn)) + '.</p>'
    } else {
      p += '<p class="verdict ok">Entre ' + tex(String(e)) + ' et ' + tex(String(e + 1)) + ', E vaut toujours ' + tex(String(e)) + ' : pas de saut, ' + (voirE && voirD ? 'E et D sont continues' : voirE ? 'E est continue' : 'D est continue') + ' en ' + tex(texNombre(x, 2)) + '.</p>'
    }
    p += '<p class="note">Approche un entier par la gauche, puis par la droite, avec les trois boutons.</p>'
    sh.getElementById('pan').innerHTML = p
    insecables(sh)
  }
}

if (!customElements.get('partie-entiere-widget')) customElements.define('partie-entiere-widget', PartieEntiereWidget)
