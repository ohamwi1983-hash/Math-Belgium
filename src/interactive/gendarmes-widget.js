/* ================================================================
 * <gendarmes-widget> — atelier « Les deux gendarmes »
 * (5e (6h), « Limites et asymptotes », point 6 ; manuel : synthèse 13,
 * th. 4.20, exploration 13, exercice 17 série 6).
 * Trois courbes g ≤ f ≤ h. Les « gendarmes » g et h ont la même limite L ;
 * f oscille entre eux. On fait approcher x de a (curseur, ou en touchant la
 * figure) : g(x), f(x) et h(x) se resserrent vers L. La bande ε du point 5
 * est montrée : la distance δ (ou le seuil r) où g et h entrent dans la
 * marge est calculée, et f, coincée entre eux, y entre aussi. Loupe ×1,
 * ×4, ×16 : trois fenêtres FIXES par exemple (choisies, jamais recalculées
 * depuis un curseur). Exemples : x² sin(1⁄x) en 0, x sin(1⁄x) en 0 (avec le
 * piège « −x ≤ x sin(1⁄x) ≤ x », faux pour x < 0), la fonction du point 5
 * en 1, sin x ⁄ x en +∞. Web Component (Shadow DOM).
 * ================================================================ */
import { styleKatex, tex, texNombre, svgEl, txtNombre } from './katex-shadow.js'
import { CSS_LIMITES, repere, courbe, texte, curseur, choix, texPetit } from './limites-commun.js'
import { CSS_FORMELLES, cheminOscillant, surligner } from './limites-formelles-commun.js'
import { pasJoli } from './variables-aleatoires-commun.js'
import { insecables } from './nombres-reels-suites-commun.js'

var EPS = [1, 0.5, 0.2, 0.1, 0.05, 0.02, 0.01, 0.005, 0.002]
var LOUPES = [1, 4, 16]

var EXEMPLES = [
  {
    id: 'x2', bouton: 'x^2\\sin\\frac{1}{x}', a: 0, L: 0,
    f: function (x) { return x * x * Math.sin(1 / x) },
    g: function (x) { return -x * x }, h: function (x) { return x * x },
    texF: 'x^2\\sin\\dfrac{1}{x}', texG: '-x^2', texH: 'x^2',
    fen: { x0: -1, x1: 1, y0: -1, y1: 1 }, oscille: true,
    delta: function (e) { return Math.sqrt(e) }, texDelta: '\\delta=\\sqrt{\\varepsilon}',
    pourquoi: 'Un sinus reste entre ' + tex('-1') + ' et ' + tex('1') + ', et ' + tex('x^2\\ge 0') + '. Donc ' + tex('-x^2\\le x^2\\sin\\dfrac{1}{x}\\le x^2') + ' pour tout ' + tex('x\\ne 0') + '.',
  },
  {
    id: 'x1', bouton: 'x\\sin\\frac{1}{x}', a: 0, L: 0,
    f: function (x) { return x * Math.sin(1 / x) },
    g: function (x) { return -Math.abs(x) }, h: function (x) { return Math.abs(x) },
    texF: 'x\\sin\\dfrac{1}{x}', texG: '-|x|', texH: '|x|',
    fen: { x0: -1, x1: 1, y0: -1, y1: 1 }, oscille: true, piege: true,
    delta: function (e) { return e }, texDelta: '\\delta=\\varepsilon',
    pourquoi: tex('\\left|x\\sin\\dfrac{1}{x}\\right|\\le|x|') + ', donc ' + tex('-|x|\\le x\\sin\\dfrac{1}{x}\\le|x|') + '. Avec ' + tex('x') + ' à la place de ' + tex('|x|') + ', l’encadrement serait faux pour ' + tex('x<0') + '.',
  },
  {
    id: 'fil', bouton: '3+2(x-1)\\sin\\frac{1}{x-1}', a: 1, L: 3,
    f: function (x) { var u = x - 1; return 3 + 2 * u * Math.sin(1 / u) },
    g: function (x) { return 3 - 2 * Math.abs(x - 1) }, h: function (x) { return 3 + 2 * Math.abs(x - 1) },
    texF: '3+2(x-1)\\sin\\dfrac{1}{x-1}', texG: '3-2|x-1|', texH: '3+2|x-1|',
    fen: { x0: 0, x1: 2, y0: 1, y1: 5 }, oscille: true,
    delta: function (e) { return e / 2 }, texDelta: '\\delta=\\dfrac{\\varepsilon}{2}',
    pourquoi: 'C’est la fonction du point 5. Pour ' + tex('x>1') + ' : ' + tex('5-2x\\le f(x)\\le 1+2x') + ' ; pour ' + tex('x<1') + ' : ' + tex('1+2x\\le f(x)\\le 5-2x') + '. Les deux gendarmes valent ' + tex('3') + ' en ' + tex('1') + ' : sans ε ni δ, ' + tex('\\displaystyle\\lim_{x\\to 1}f(x)=3') + '.',
  },
  {
    id: 'sinx', bouton: '\\frac{\\sin x}{x}\\ \\text{en } {+\\infty}', a: Infinity, L: 0,
    f: function (x) { return Math.sin(x) / x },
    g: function (x) { return -1 / x }, h: function (x) { return 1 / x },
    texF: '\\dfrac{\\sin x}{x}', texG: '-\\dfrac{1}{x}', texH: '\\dfrac{1}{x}',
    fen: { x0: 0, x1: 30, y0: -1.2, y1: 1.2 },
    delta: function (e) { return 1 / e }, texDelta: 'r=\\dfrac{1}{\\varepsilon}',
    pourquoi: 'Pour ' + tex('x>0') + ' : ' + tex('-1\\le\\sin x\\le 1') + ', donc ' + tex('-\\dfrac{1}{x}\\le\\dfrac{\\sin x}{x}\\le\\dfrac{1}{x}') + '. Les deux gendarmes tendent vers ' + tex('0') + ' en ' + tex('+\\infty') + '.',
  },
]

/** Fenêtre de l'exemple E sous la loupe k (FIXE pour chaque couple (E, k)). */
function fenetre(E, k) {
  var F = E.fen
  if (E.a === Infinity) return { x0: 0, x1: F.x1 * k, y0: F.y0 / k, y1: F.y1 / k }
  return { x0: E.a + (F.x0 - E.a) / k, x1: E.a + (F.x1 - E.a) / k, y0: E.L + (F.y0 - E.L) / k, y1: E.L + (F.y1 - E.L) / k }
}
/** Graduations « jolies » de [lo ; hi] (sans 0 ni les bords). */
function graduations(lo, hi) {
  var p = pasJoli(hi - lo, 4), t = [], v = Math.ceil(lo / p - 1e-9) * p
  for (; v <= hi + 1e-12; v += p) { var w = Math.round(v / p) * p; if (Math.abs(w) > p / 2 && w > lo + p / 6 && w < hi - p / 6) t.push(w) }
  return t
}
/** Nombre en LaTeX, 3 chiffres significatifs (notation 10ⁿ sous 10⁻³). */
function texSig(v) {
  var a = Math.abs(v)
  if (a < 1e-12) return '0'
  if (a < 1e-3) return texPetit(v)
  var d = Math.max(0, 2 - Math.floor(Math.log10(a)))
  return texNombre(v, Math.min(d, 6))
}

var T = document.createElement('template')
T.innerHTML =
  '<style>' + CSS_LIMITES + CSS_FORMELLES +
  '.courbe-g{fill:none;stroke:var(--plan,#6b4fa0);stroke-width:2.2;}' +
  '.courbe-g.piege{stroke-dasharray:7 4;}' +
  '.pt-g{fill:var(--plan,#6b4fa0);stroke:var(--surface,#fff);stroke-width:1.5;}' +
  '.verticale-x{stroke:var(--ink,#182430);stroke-width:1.2;stroke-dasharray:2 3;}' +
  '.prise{fill:transparent;cursor:ew-resize;}' +
  '.valeurs{font-size:1rem;}' +
  '</style>' +
  '<p class="choix-titre">Choisis la fonction f</p>' +
  '<div id="choix-f"></div>' +
  '<p class="formule" id="expr"></p>' +
  '<div class="rangee" id="zone-piege"><button class="btn" type="button" id="piege" aria-pressed="false"></button></div>' +
  '<div class="figure"><svg id="svg" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Les deux gendarmes et la fonction f"></svg></div>' +
  '<div class="legende" id="legende"></div>' +
  '<p class="formule valeurs" id="valeurs" aria-live="polite"></p>' +
  '<div class="reglages" id="reg"></div>' +
  '<p class="choix-titre">Loupe</p>' +
  '<div id="choix-loupe"></div>' +
  '<div class="panneau" id="pan" aria-live="polite"></div>'

class GendarmesWidget extends HTMLElement {
  constructor() {
    super()
    var sh = this.attachShadow({ mode: 'open' })
    sh.appendChild(styleKatex())
    sh.appendChild(T.content.cloneNode(true))
    this._sh = sh
    this._i = 0
    this._k = 1
    this._e = 3 // indice dans EPS : ε = 0,1
    this._piege = false
    this._t = 0.6 // position de x dans la fenêtre (0 = bord gauche, 1 = bord droit)
  }

  connectedCallback() {
    if (this._monte) return
    this._monte = true
    var self = this, sh = this._sh
    choix(sh.getElementById('choix-f'), EXEMPLES.map(function (E, i) { return { id: String(i), html: tex(E.bouton) } }), '0', function (id) {
      self._i = +id
      self._piege = false
      self._t = EXEMPLES[self._i].a === Infinity ? 0.25 : 0.6
      self._cX.fixer(Math.round(self._t * 200))
      self._rendre()
    }, 'Fonction f')
    this._loupes = choix(sh.getElementById('choix-loupe'), LOUPES.map(function (k) { return { id: String(k), html: '×' + k, aria: 'Loupe fois ' + k } }), '1', function (id) {
      self._k = +id
      self._rendre()
    }, 'Loupe')
    var reg = sh.getElementById('reg')
    this._cX = curseur(reg, { min: 0, max: 200, pas: 1, valeur: Math.round(this._t * 200), aria: 'Position de x', largeurNom: '96px',
      nom: function () { return tex('x') + ' bouge' }, changer: function (v) { self._t = v / 200; self._rendre() } })
    this._cE = curseur(reg, { min: 0, max: EPS.length - 1, pas: 1, valeur: this._e, aria: 'Marge epsilon', largeurNom: '96px',
      nom: function (v) { return tex('\\varepsilon=' + texNombre(EPS[v], 3)) }, changer: function (v) { self._e = v; self._rendre() } })
    sh.getElementById('piege').addEventListener('click', function () { self._piege = !self._piege; self._rendre() })

    // Toucher ou glisser sur la figure : x suit le doigt (rectangle affiché + viewBox, juste sous un `zoom` CSS).
    var svg = sh.getElementById('svg'), prise = false
    function regler(e) {
      var r = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal
      if (!r.width) return
      var X = vb.x + ((e.clientX - r.left) * vb.width) / r.width
      var t = (X - self._R.px(self._R.x0)) / (self._R.px(self._R.x1) - self._R.px(self._R.x0))
      self._t = Math.max(0, Math.min(1, Math.round(t * 200) / 200))
      self._cX.fixer(Math.round(self._t * 200))
      self._rendre()
    }
    svg.addEventListener('pointerdown', function (e) { prise = true; e.preventDefault(); try { svg.setPointerCapture(e.pointerId) } catch (er) { /* rien */ } regler(e) })
    svg.addEventListener('pointermove', function (e) { if (prise) { e.preventDefault(); regler(e) } })
    function fin(e) { prise = false; try { svg.releasePointerCapture(e.pointerId) } catch (er) { /* rien */ } }
    svg.addEventListener('pointerup', fin)
    svg.addEventListener('pointercancel', fin)
    this._rendre()
  }

  _rendre() {
    var sh = this._sh, E = EXEMPLES[this._i], k = this._k, eps = EPS[this._e], piege = this._piege && E.piege
    var g = piege ? function (x) { return -x } : E.g, h = piege ? function (x) { return x } : E.h
    var texG = piege ? '-x' : E.texG, texH = piege ? 'x' : E.texH
    var infini = E.a === Infinity, L = E.L

    // en trois morceaux : la ligne peut se couper entre eux sur téléphone
    sh.getElementById('expr').innerHTML = tex(texG) + ' ' + tex('\\le ' + E.texF) + ' ' + tex('\\le ' + texH) + (piege ? ' <span class="c-bad">?</span>' : '')
    var zp = sh.getElementById('zone-piege'), bp = sh.getElementById('piege')
    zp.hidden = !E.piege
    bp.setAttribute('aria-pressed', String(piege))
    bp.innerHTML = piege ? 'Revenir à ' + tex('-|x|') + ' et ' + tex('|x|') : 'Essayer ' + tex('-x') + ' et ' + tex('x') + ' (piège)'
    this._cE.ligne.querySelector('input').setAttribute('aria-valuetext', 'epsilon égale ' + txtNombre(EPS[this._e], 3))

    // ---------- Figure ----------
    var W = fenetre(E, k)
    var gx = graduations(W.x0, W.x1), gy = graduations(W.y0, W.y1)
    if (L !== 0 && gy.indexOf(L) < 0) gy.push(L)
    var dec = function (v) { return txtNombre(v, 4) }
    var R = repere(sh.getElementById('svg'), { L: 420, H: 300, x0: W.x0, x1: W.x1, y0: W.y0, y1: W.y1, gx: gx, gy: gy, fx: dec, fy: dec, mg: 44 })
    this._R = R
    var z = R.zone, larg = R.px(R.x1) - R.px(R.x0), haut = R.py(R.y0) - R.py(R.y1)
    // bande ε (marge autour de L) et bande δ (ou demi-plan x > r) où les gendarmes sont dans la marge
    var d = E.delta(eps)
    var xg = infini ? d : E.a - d, xd = infini ? R.x1 + 1 : E.a + d
    z.appendChild(svgEl('rect', { x: R.px(R.x0), y: R.py(L + eps), width: larg, height: Math.max(0, R.py(L - eps) - R.py(L + eps)), class: 'bande-eps' }))
    var X0 = Math.max(xg, R.x0), X1 = Math.min(xd, R.x1)
    if (X1 > X0) z.appendChild(svgEl('rect', { x: R.px(X0), y: R.py(R.y1), width: R.px(X1) - R.px(X0), height: haut, class: 'bande-delta' }))
    ;[L - eps, L + eps].forEach(function (y) { if (y > R.y0 && y < R.y1) z.appendChild(svgEl('line', { x1: R.px(R.x0), x2: R.px(R.x1), y1: R.py(y), y2: R.py(y), class: 'bord-eps' })) })
    ;[xg, xd].forEach(function (x) { if (x > R.x0 && x < R.x1) z.appendChild(svgEl('line', { x1: R.px(x), x2: R.px(x), y1: R.py(R.y0), y2: R.py(R.y1), class: 'bord-delta' })) })
    // gendarmes, puis f
    var coupe = infini ? [] : [E.a]
    courbe(R, g, R.x0, R.x1, 'courbe-g' + (piege ? ' piege' : ''), [])
    courbe(R, h, R.x0, R.x1, 'courbe-g' + (piege ? ' piege' : ''), [])
    var rmin = (R.x1 - R.x0) * 2e-4
    if (E.oscille) z.appendChild(svgEl('path', { d: cheminOscillant(R, E.f, R.x0, R.x1, E.a, rmin), class: 'courbe', style: 'stroke-width:1.7' }))
    else courbe(R, E.f, Math.max(R.x0, 1e-6), R.x1, 'courbe', coupe)
    // f surlignée : dans la bande δ, verte (dans la marge) ; avec le piège, rouge là où f n'est pas entre g et h
    if (piege) {
      surligner(R, E.f, R.x0, -rmin, function (x, y) { return g(x) <= y && y <= h(x) }, 1600)
      surligner(R, E.f, rmin, R.x1, function (x, y) { return g(x) <= y && y <= h(x) }, 1600)
    } else if (X1 > X0) {
      var dedans = function (x, y) { return Math.abs(y - L) < eps }
      if (!infini && X0 < E.a && X1 > E.a) { surligner(R, E.f, X0, E.a - rmin, dedans, 1600); surligner(R, E.f, E.a + rmin, X1, dedans, 1600) }
      else surligner(R, E.f, X0, X1, dedans, 1600)
    }
    // x courant et ses trois images
    var x = R.x0 + this._t * (R.x1 - R.x0)
    if (!infini && Math.abs(x - E.a) < 1e-12) x = E.a + (R.x1 - R.x0) / 400
    if (infini && x < 1e-9) x = (R.x1 - R.x0) / 400
    var yf = E.f(x), yg = g(x), yh = h(x)
    R.svg.appendChild(svgEl('line', { x1: R.px(x), x2: R.px(x), y1: R.py(R.y0), y2: R.py(R.y1), class: 'verticale-x' }))
    ;[[yg, 'pt-g'], [yh, 'pt-g'], [yf, 'pt']].forEach(function (q) {
      if (q[0] >= R.y0 && q[0] <= R.y1) R.svg.appendChild(svgEl('circle', { cx: R.px(x), cy: R.py(q[0]), r: 5, class: q[1] }))
    })
    // noms des courbes (placés là où ils ne se gênent pas)
    var xn = infini ? R.x0 + 0.12 * (R.x1 - R.x0) : R.x0 + 0.1 * (R.x1 - R.x0)
    ;[[h, 'h', -6], [g, 'g', 14]].forEach(function (q) {
      var y = q[0](xn)
      if (y > R.y0 && y < R.y1) texte(R.svg, R.px(xn), R.py(y) + q[2], q[1], 'etiq etiq-plan etiq-gras', 'middle')
    })
    var nomF = null
    for (var s = 0.2; s <= 0.95 && !nomF; s += 0.05) {
      var xf = R.x0 + s * (R.x1 - R.x0), vf = E.f(xf)
      if (vf > R.y0 && vf < R.y1 && Math.abs(R.py(vf) - R.py(g(xf))) > 16 && Math.abs(R.py(vf) - R.py(h(xf))) > 16) nomF = [xf, vf]
    }
    if (nomF) texte(R.svg, R.px(nomF[0]) + 6, R.py(nomF[1]) - 6, 'f', 'etiq etiq-acc etiq-gras', 'start')
    R.svg.setAttribute('aria-label', 'Les gendarmes g et h, la fonction f entre eux, loupe fois ' + k)

    var leg = '<span><i></i>fonction f</span><span><i class="lplan"></i>gendarmes g et h</span>'
    leg += '<span><i class="leps"></i>marge ε autour de L = ' + txtNombre(L, 2) + '</span><span><i class="ldelta"></i>' + (infini ? 'x plus grand que r' : 'à moins de δ de a') + '</span>'
    sh.getElementById('legende').innerHTML = leg

    // ---------- Valeurs en x ----------
    var entre = yg <= yf + 1e-15 && yf <= yh + 1e-15
    function eg(v) { var t = texSig(v); return (Math.abs(v) >= 1e-3 && Math.abs(Number(t.replace('{,}', '.')) - v) < 1e-9) || Math.abs(v) < 1e-12 ? '=' + t : '\\approx ' + t }
    sh.getElementById('valeurs').innerHTML = tex('x' + eg(x)) + ' : ' + tex('g(x)' + eg(yg)) + ' ' + tex(yg <= yf ? '\\le' : '>') + ' ' +
      tex('f(x)' + eg(yf)) + ' ' + tex(yf <= yh ? '\\le' : '>') + ' ' + tex('h(x)' + eg(yh))

    // ---------- Panneau ----------
    var p = ''
    if (piege) {
      p += '<p class="verdict ko">Pour ' + tex('x<0') + ', on a ' + tex('x<-x') + ' : « ' + tex('h') + ' » passe sous « ' + tex('g') + ' ». En rouge, f n’est pas entre les deux. L’encadrement ' + tex('-x\\le x\\sin\\dfrac{1}{x}\\le x') + ' est faux.</p>'
      p += '<p>Il faut ' + tex('-|x|\\le x\\sin\\dfrac{1}{x}\\le|x|') + ' : c’est vrai des deux côtés de 0.</p>'
    } else {
      var lim = infini ? '\\displaystyle\\lim_{x\\to+\\infty}' : '\\displaystyle\\lim_{x\\to ' + texSig(E.a) + '}'
      p += '<p>' + E.pourquoi + '</p>'
      p += '<p>' + tex(lim + 'g(x)=' + lim + 'h(x)=' + texSig(L)) + '. Coincée entre les deux, ' + tex('f(x)') + ' tend aussi vers ' + tex(texSig(L)) + ' : ' + tex(lim + 'f(x)=' + texSig(L)) + '.</p>'
      p += '<p class="verdict ok">Marge ' + tex('\\varepsilon=' + texNombre(eps, 3)) + ' : ' +
        (infini ? 'dès que ' + tex('x>r') + ', avec ' + tex(E.texDelta + '=' + texSig(d)) : 'dès que ' + tex((E.a === 0 ? '|x|' : '|x-' + texSig(E.a) + '|') + '<\\delta') + ', avec ' + tex(E.texDelta + (Math.abs(d * 1000 - Math.round(d * 1000)) < 1e-9 ? '=' : '\\approx ') + texSig(d))) +
        ', les deux gendarmes sont dans la marge. f, coincée entre eux, y est aussi.</p>'
      if (!entre) p += '<p class="ko">Attention : ici f n’est pas entre g et h.</p>'
      if (infini ? x > d : Math.abs(x - E.a) < d) p += '<p class="note">Ton x est dans la bande verticale : ses trois images sont dans la marge.</p>'
      else p += '<p class="note">Fais entrer x dans la bande verticale : ses trois images entrent dans la marge.</p>'
      if (infini && d > R.x1) p += '<p class="note">Ici r est plus loin que le bord du cadre : prends une loupe plus forte pour voir plus loin.</p>'
      if (k === 1) p += '<p class="note">Utilise la loupe pour voir de plus près : les gendarmes écrasent f.</p>'
    }
    sh.getElementById('pan').innerHTML = p
    insecables(sh)
  }
}

if (!customElements.get('gendarmes-widget')) customElements.define('gendarmes-widget', GendarmesWidget)
