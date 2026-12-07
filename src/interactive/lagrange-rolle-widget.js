/* ================================================================
 * <lagrange-rolle-widget> — atelier « Une tangente parallèle à la
 * sécante » (5e (6h), « Dérivées et applications », point 7 « Théorèmes
 * de Lagrange et de Rolle » ; manuel : exploration 12 (fig. 15–17),
 * synthèse 11 (fig. 30–31)).
 * On déplace a et b (curseurs au dixième, − / +, clavier, ou glisser A et
 * B sur la figure). La sécante (AB), sa pente (taux de variation moyen)
 * et TOUTES les tangentes parallèles en un réel c de ]a ; b[ sont
 * tracées ; les valeurs de c sont écrites (exactes pour la cubique quand
 * a et b sont des dixièmes, ≈ au millième sinon). Panneau « hypothèses » :
 * f continue sur [a ; b] ? dérivable sur ]a ; b[ ? Bouton « f(a) = f(b) »
 * (Rolle) : b est choisi pour que f(b) = f(a) — la tangente en c est
 * horizontale.
 * Courbes (fenêtres FIXES par courbe) :
 *  - cubique f(x) = (x³ − 6x² + 9x) ⁄ 2 + 1 (forme de la fig. 30 :
 *    maximum en 1, minimum en 3) ; f′(c) = m ⟺ c = 2 ± √((a² + ab + b² −
 *    6a − 6b + 12) ⁄ 3) ; sur [0 ; 4] : c = 2 ± 2√3 ⁄ 3 ;
 *  - sinus (radians) : cos c = m ;
 *  - pic g(x) = 3 − 1,5|x − 2| (fig. 16) : pas dérivable en 2 ; si 2 est
 *    entre a et b, la pente de (AB) est strictement entre −1,5 et 1,5 :
 *    aucune tangente parallèle ;
 *  - saut h(x) = 2 + x² ⁄ 4 sur [0 ; 2[, (x − 2)² ⁄ 4 − 1 ⁄ 2 sur [2 ; 4]
 *    (fig. 17) : h′ ≥ 0 partout, mais la pente de (AB) est négative si
 *    le saut est dans ]a ; b] : aucune tangente parallèle ; sans le
 *    saut, c = (a + b) ⁄ 2.
 * Web Component (Shadow DOM).
 * ================================================================ */
import { styleKatex, tex, txtNombre, svgEl } from './katex-shadow.js'
import { CSS_LIMITES, repere, courbe, texte, curseur, choix, texGrand, rel } from './limites-commun.js'
import { CSS_FORMELLES } from './limites-formelles-commun.js'
import { texRacine } from './lieux-geometriques-commun.js'
import { insecables } from './nombres-reels-suites-commun.js'

var L = 400, HT = 330, MB = 46 // marge du bas : graduations puis noms a, b, c
var PI = Math.PI

function dixieme(v) { return Math.abs(v * 10 - Math.round(v * 10)) < 1e-9 }
function propre(v) { return Math.round(v * 1e9) / 1e9 }
function texN(v, d) { return texGrand(propre(v), d === undefined ? 3 : d) }
/** « = 1,5 » ou « ≈ 1,571 » (LaTeX). */
function egalN(v, d) { var dd = d === undefined ? 3 : d; return rel(propre(v), dd) + texN(v, dd) }

var COURBES = [
  {
    id: 'cubique', bouton: 'Cubique', aria: 'f de x égale x cube moins 6 x carré plus 9 x, sur 2, plus 1',
    tex: 'f(x)=\\dfrac{x^3-6x^2+9x}{2}+1',
    f: function (x) { return (x * x * x - 6 * x * x + 9 * x) / 2 + 1 },
    d: function (x) { return 1.5 * (x - 1) * (x - 3) },
    min: -0.4, max: 4.4, a: 0, b: 4,
    fen: { x0: -0.8, x1: 4.8, y0: -2, y1: 6, gx: [1, 2, 3, 4], gy: [-1, 1, 2, 3, 4, 5] },
    continue: function () { return { ok: true } },
    derivable: function () { return { ok: true } },
  },
  {
    id: 'sinus', bouton: 'Sinus', aria: 'f de x égale sinus x',
    tex: 'f(x)=\\sin x', radians: true,
    f: Math.sin, d: Math.cos,
    min: 0, max: 6.2, a: 0.5, b: 5,
    fen: { x0: -0.6, x1: 6.9, y0: -1.6, y1: 1.6, gx: [PI / 2, PI, 3 * PI / 2, 2 * PI], gy: [-1, 1],
      fx: function (v) { return ['π⁄2', 'π', '3π⁄2', '2π'][Math.round(v / (PI / 2)) - 1] } },
    continue: function () { return { ok: true } },
    derivable: function () { return { ok: true } },
  },
  {
    id: 'pic', bouton: 'Pic', aria: 'g de x égale 3 moins 1,5 fois valeur absolue de x moins 2',
    tex: 'g(x)=3-1{,}5\\,|x-2|', nom: 'g',
    f: function (x) { return 3 - 1.5 * Math.abs(x - 2) },
    d: function (x) { return x < 2 ? 1.5 : -1.5 },
    min: -0.4, max: 4.4, a: 1, b: 3,
    fen: { x0: -0.8, x1: 4.8, y0: -1.6, y1: 3.9, gx: [1, 2, 3, 4], gy: [-1, 1, 2, 3] },
    continue: function () { return { ok: true } },
    derivable: function (a, b) { return a < 2 - 1e-9 && b > 2 + 1e-9 ? { ok: false, pourquoi: 'la courbe fait une pointe en 2' } : { ok: true } },
  },
  {
    id: 'saut', bouton: 'Saut', aria: 'h de x égale 2 plus x carré sur 4 avant 2, et x moins 2 au carré sur 4, moins un demi à partir de 2',
    tex: 'h(x)=\\begin{cases}2+\\frac{x^2}{4} & \\text{si } x<2\\\\[2pt] \\frac{(x-2)^2}{4}-\\frac{1}{2} & \\text{si } x\\geqslant 2\\end{cases}', nom: 'h',
    f: function (x) { return x < 2 ? 2 + x * x / 4 : (x - 2) * (x - 2) / 4 - 0.5 },
    d: function (x) { return x < 2 ? x / 2 : (x - 2) / 2 },
    min: 0, max: 4, a: 1, b: 3, saut: 2,
    fen: { x0: -0.8, x1: 4.8, y0: -1.6, y1: 3.9, gx: [1, 2, 3, 4], gy: [-1, 1, 2, 3] },
    continue: function (a, b) { return a < 2 - 1e-9 && b >= 2 - 1e-9 ? { ok: false, pourquoi: 'la courbe fait un saut en 2' } : { ok: true } },
    derivable: function (a, b) { return a < 2 - 1e-9 && b > 2 + 1e-9 ? { ok: false, pourquoi: 'en 2, elle n’est même pas continue' } : { ok: true } },
  },
]

/** Les réels c de ]a ; b[ où f′(c) = m. Renvoie { liste: [{ v, tex }], tous: bool }. */
function valeursC(C, a, b, m) {
  var dans = function (c) { return c > a + 1e-9 && c < b - 1e-9 }
  var res = []
  if (C.id === 'cubique') {
    // 1,5c² − 6c + 4,5 = m ⟺ c = 2 ± √(N ⁄ 3), N = a² + ab + b² − 6a − 6b + 12
    var Nn = a * a + a * b + b * b - 6 * a - 6 * b + 12
    var r = Math.sqrt(Math.max(0, Nn / 3))
    var exact = dixieme(a) && dixieme(b), K = Math.round(Nn * 100) // √(N ⁄ 3) = √(3K) ⁄ 30
    var rTex = exact ? texRacine(1, 3 * K, 30) : null
    if (!exact && Math.abs(m) < 1e-9) { r = 1; rTex = '1' } // Rolle : m = 0, c = 2 ± 1
    ;[-1, 1].forEach(function (s) {
      var c = 2 + s * r
      if (!dans(c)) return
      if (res.some(function (q) { return Math.abs(q.v - c) < 1e-9 })) return
      var t
      if (rTex === null) t = '\\approx ' + texN(c, 3)
      else if (rTex === '0') t = '=2'
      else if (/^\d+$/.test(rTex)) t = '=' + texN(c, 3)
      else t = '=2' + (s < 0 ? '-' : '+') + rTex + '\\approx ' + texN(c, 3)
      res.push({ v: c, tex: t })
    })
  } else if (C.id === 'sinus') {
    var al = Math.acos(Math.max(-1, Math.min(1, m)))
    var cands = []
    for (var k = -1; k <= 2; k++) { cands.push(al + 2 * k * PI); cands.push(-al + 2 * k * PI) }
    cands.sort(function (u, v) { return u - v })
    cands.forEach(function (c) {
      if (!dans(c) || res.some(function (q) { return Math.abs(q.v - c) < 1e-9 })) return
      var t = '\\approx ' + texN(c, 3)
      if (Math.abs(m) < 1e-9) { var q = Math.round(c / (PI / 2)); t = '=' + (q === 1 ? '\\dfrac{\\pi}{2}' : '\\dfrac{' + q + '\\pi}{2}') + '\\approx ' + texN(c, 3) }
      res.push({ v: c, tex: t })
    })
  } else if (C.id === 'pic') {
    if (C.derivable(a, b).ok) return { liste: [], tous: true }
  } else if (C.id === 'saut') {
    if (C.continue(a, b).ok && C.derivable(a, b).ok) { var c2 = (a + b) / 2; res.push({ v: c2, tex: egalN(c2, 3) }) }
  }
  return { liste: res, tous: false }
}

/** Plus petit b > a + 0,1 (dans la plage) tel que f(b) = f(a), ou null. */
function chercherB(C, a) {
  var fa = C.f(a), pas = 0.004, prec = null, xp = null
  for (var x = a + 0.1; x <= C.max + 1e-9; x += pas) {
    var g = C.f(x) - fa
    if (Math.abs(g) < 1e-12) return x
    if (prec !== null && g * prec < 0) {
      var u = xp, v = x
      for (var i = 0; i < 80; i++) { var mm = (u + v) / 2, gm = C.f(mm) - fa; if ((C.f(u) - fa) * gm <= 0) v = mm; else u = mm }
      var z = (u + v) / 2
      if (Math.abs(C.f(z) - fa) < 1e-8) return propre(z)
    }
    prec = g; xp = x
  }
  return null
}

var T = document.createElement('template')
T.innerHTML =
  '<style>' + CSS_LIMITES + CSS_FORMELLES +
  // les boîtes invisibles d'une fraction KaTeX débordent vers le haut : elles volaient l'appui sur les boutons au-dessus
  '.katex{pointer-events:none;}' +
  '.courbe-f{fill:none;stroke:var(--ink,#182430);stroke-width:2.4;stroke-linejoin:round;}' +
  '.secante{stroke:var(--accent,#b65c1f);stroke-width:1.8;fill:none;}' +
  '.corde{stroke:var(--accent,#b65c1f);stroke-width:4;stroke-linecap:round;}' +
  '.tangente{stroke:var(--good,#2f7a4f);stroke-width:2.4;fill:none;}' +
  '.rappel{stroke:var(--ink-soft,#51626f);stroke-width:1;stroke-dasharray:3 3;}' +
  '.rappel-c{stroke:var(--good,#2f7a4f);stroke-width:1.2;stroke-dasharray:4 3;}' +
  '.pt-ab{fill:var(--accent,#b65c1f);stroke:var(--surface,#fff);stroke-width:1.5;}' +
  '.pt-c{fill:var(--good,#2f7a4f);stroke:var(--surface,#fff);stroke-width:1.5;}' +
  '.pt-vide{fill:var(--surface-2,#f7f9fb);stroke:var(--ink,#182430);stroke-width:2;}' +
  '.pt-plein{fill:var(--ink,#182430);}' +
  '.legende i.lsec{border-top-color:var(--accent,#b65c1f);}' +
  '.legende i.ltan{border-top-color:var(--good,#2f7a4f);}' +
  '.legende i.lf{border-top:3px solid var(--ink,#182430);}' +
  '.hyp{list-style:none;margin:0 0 6px;padding:0;}' +
  '.hyp li{margin:0 0 4px;}' +
  '.liste-c{line-height:2;}' +
  '</style>' +
  '<p class="consigne">Déplace a et b. La sécante (AB) est orange. Les tangentes vertes lui sont parallèles, en un réel c entre a et b.</p>' +
  '<p class="choix-titre">Choisis la courbe</p>' +
  '<div id="choix-c"></div>' +
  '<p class="formule" id="expr"></p>' +
  '<div class="figure"><svg id="svg" class="glisser" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Sécante et tangentes parallèles"></svg></div>' +
  '<div class="legende"><span><i class="lf"></i>courbe</span><span><i class="lsec"></i>sécante (AB)</span><span><i class="ltan"></i>tangente parallèle à (AB)</span></div>' +
  '<div class="reglages" id="reglages"></div>' +
  '<div class="rangee">' +
  '<button class="btn" type="button" id="rolle">Rolle : f(a) = f(b)</button>' +
  '<button class="btn" type="button" id="reset">Réinitialiser</button>' +
  '</div>' +
  '<p class="formule" id="taux" aria-live="polite"></p>' +
  '<div class="panneau" id="pan"></div>'

class LagrangeRolleWidget extends HTMLElement {
  constructor() {
    super()
    var sh = this.attachShadow({ mode: 'open' })
    sh.appendChild(styleKatex())
    sh.appendChild(T.content.cloneNode(true))
    this._sh = sh
    this._k = 0
    this._a = COURBES[0].a
    this._b = COURBES[0].b
    this._message = ''
  }

  connectedCallback() {
    if (this._monte) return
    this._monte = true
    var self = this, sh = this._sh
    this._choixC = choix(sh.getElementById('choix-c'), COURBES.map(function (C, i) { return { id: String(i), html: C.bouton, aria: 'Courbe : ' + C.aria } }), '0', function (id) {
      self._choisir(+id)
    }, 'Courbe')
    var reg = sh.getElementById('reglages')
    this._ca = curseur(reg, {
      min: COURBES[0].min, max: COURBES[0].max, pas: 0.1, valeur: this._a, aria: 'Valeur de a', largeurNom: '84px',
      nom: function () { return tex('a' + egalN(self._a, 3)) },
      changer: function (v) { self._fixer('a', v) },
    })
    this._cb = curseur(reg, {
      min: COURBES[0].min, max: COURBES[0].max, pas: 0.1, valeur: this._b, aria: 'Valeur de b', largeurNom: '84px',
      nom: function () { return tex('b' + egalN(self._b, 3)) },
      changer: function (v) { self._fixer('b', v) },
    })
    this._ca.ligne.querySelector('input').id = 'a'
    this._cb.ligne.querySelector('input').id = 'b'
    sh.getElementById('rolle').addEventListener('click', function () { self._rolle() })
    sh.getElementById('reset').addEventListener('click', function () { self._choixC.choisir('0'); self._choisir(0) })
    // Glisser A ou B (le plus proche) sur la figure.
    var svg = sh.getElementById('svg'), prise = null
    function xDepuis(e) {
      var R = self._R
      if (!R) return null
      var r = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal
      if (!r.width) return null
      var xs = vb.x + (e.clientX - r.left) * vb.width / r.width
      return R.x0 + (xs - R.px(R.x0)) / (R.px(R.x1) - R.px(R.x0)) * (R.x1 - R.x0)
    }
    svg.addEventListener('pointerdown', function (e) {
      var x = xDepuis(e)
      if (x === null) return
      e.preventDefault()
      prise = Math.abs(x - self._a) <= Math.abs(x - self._b) ? 'a' : 'b'
      try { svg.setPointerCapture(e.pointerId) } catch (err) { /* rien */ }
      self._fixer(prise, Math.round(x * 10) / 10)
    })
    svg.addEventListener('pointermove', function (e) {
      if (!prise) return
      e.preventDefault()
      var x = xDepuis(e)
      if (x !== null) self._fixer(prise, Math.round(x * 10) / 10)
    })
    function fin(e) { if (!prise) return; prise = null; try { svg.releasePointerCapture(e.pointerId) } catch (err) { /* rien */ } }
    svg.addEventListener('pointerup', fin)
    svg.addEventListener('pointercancel', fin)
    this._choisir(0)
  }

  _choisir(k) {
    var C = COURBES[k]
    this._k = k
    this._a = C.a
    this._b = C.b
    this._message = ''
    this._ca = this._recreer(this._ca, 'a', C)
    this._cb = this._recreer(this._cb, 'b', C)
    this._rendre()
  }

  /** Recrée un curseur avec les bornes de la courbe choisie (le module commun fixe min ⁄ max à la création). */
  _recreer(ancien, nom, C) {
    var self = this, reg = this._sh.getElementById('reglages')
    var nouveau = curseur(reg, {
      min: C.min, max: C.max, pas: 0.1, valeur: nom === 'a' ? this._a : this._b, aria: 'Valeur de ' + nom, largeurNom: '84px',
      nom: function () { return tex(nom + egalN(nom === 'a' ? self._a : self._b, 3)) },
      changer: function (v) { self._fixer(nom, v) },
    })
    nouveau.ligne.querySelector('input').id = nom
    reg.replaceChild(nouveau.ligne, ancien.ligne)
    return nouveau
  }

  _fixer(nom, v) {
    var C = COURBES[this._k]
    v = Math.max(C.min, Math.min(C.max, propre(v)))
    if (nom === 'a') this._a = Math.min(v, propre(this._b - 0.2))
    else this._b = Math.max(v, propre(this._a + 0.2))
    if (this._a < C.min) { this._a = C.min; this._b = Math.max(this._b, C.min + 0.2) }
    if (this._b > C.max) { this._b = C.max; this._a = Math.min(this._a, C.max - 0.2) }
    this._message = ''
    this._rendre()
  }

  _rolle() {
    var C = COURBES[this._k]
    var b = chercherB(C, this._a)
    if (b !== null) { this._b = b; this._message = ''; this._rendre(); return }
    // sinon : garder b et chercher le plus grand a < b − 0,1 tel que f(a) = f(b)
    var fb = C.f(this._b), prec = null, xp = null
    for (var x = this._b - 0.1; x >= C.min - 1e-9; x -= 0.004) {
      var g = C.f(x) - fb
      if (prec !== null && g * prec <= 0) {
        var u = x, v = xp
        for (var i = 0; i < 80; i++) { var mm = (u + v) / 2; if ((C.f(u) - fb) * (C.f(mm) - fb) <= 0) v = mm; else u = mm }
        var z = (u + v) / 2
        if (Math.abs(C.f(z) - fb) < 1e-8) { this._a = propre(z); this._message = ''; this._rendre(); return }
      }
      prec = g; xp = x
    }
    this._message = C.id === 'saut'
      ? 'Impossible ici : de chaque côté du saut, h monte. Deux réels différents n’ont jamais la même image.'
      : 'Aucun b de la fenêtre ne donne f(b) = f(a). Déplace a.'
    this._rendre()
  }

  _rendre() {
    var sh = this._sh, C = COURBES[this._k], a = this._a, b = this._b, nom = C.nom || 'f'
    var fa = C.f(a), fb = C.f(b), m = (fb - fa) / (b - a)
    this._ca.fixer(Math.round(a * 10) / 10)
    this._cb.fixer(Math.round(b * 10) / 10)
    this._ca.nom.innerHTML = tex('a' + egalN(a, 3))
    this._cb.nom.innerHTML = tex('b' + egalN(b, 3))
    this._ca.ligne.querySelector('input').setAttribute('aria-valuetext', 'a égale ' + txtNombre(a, 3))
    this._cb.ligne.querySelector('input').setAttribute('aria-valuetext', 'b égale ' + txtNombre(b, 3))
    sh.getElementById('expr').innerHTML = tex(C.tex) + (C.radians ? ' (en radians)' : '')
    var cont = C.continue(a, b), der = C.derivable(a, b), hyp = cont.ok && der.ok
    var V = valeursC(C, a, b, m)

    // ---------- Figure (fenêtre FIXE de la courbe) ----------
    var W = C.fen
    var R = repere(sh.getElementById('svg'), { x0: W.x0, x1: W.x1, y0: W.y0, y1: W.y1, L: L, H: HT, mb: MB, gx: W.gx, gy: W.gy, fx: W.fx })
    this._R = R
    courbe(R, C.f, W.x0, W.x1, 'courbe-f', C.saut ? [C.saut] : [])
    if (C.saut) {
      R.zone.appendChild(svgEl('circle', { cx: R.px(C.saut), cy: R.py(2 + C.saut * C.saut / 4), r: 4.5, class: 'pt-vide' }))
      R.zone.appendChild(svgEl('circle', { cx: R.px(C.saut), cy: R.py(C.f(C.saut)), r: 4, class: 'pt-plein' }))
    }
    var lg = 4 * (W.x1 - W.x0 + W.y1 - W.y0)
    function droitePente(x, y, p, cls) {
      var n = Math.sqrt(1 + p * p), ux = 1 / n, uy = p / n
      R.zone.appendChild(svgEl('line', { x1: R.px(x - lg * ux), y1: R.py(y - lg * uy), x2: R.px(x + lg * ux), y2: R.py(y + lg * uy), class: cls }))
    }
    var basZone = R.py(W.y0)
    // rappels verticaux de a, b (et de c)
    ;[a, b].forEach(function (x) { R.zone.appendChild(svgEl('line', { x1: R.px(x), x2: R.px(x), y1: R.py(C.f(x)), y2: basZone, class: 'rappel' })) })
    droitePente(a, fa, m, 'secante')
    R.zone.appendChild(svgEl('line', { x1: R.px(a), y1: R.py(fa), x2: R.px(b), y2: R.py(fb), class: 'corde' }))
    V.liste.forEach(function (q) {
      var y = C.f(q.v)
      droitePente(q.v, y, C.d(q.v), 'tangente')
      R.zone.appendChild(svgEl('line', { x1: R.px(q.v), x2: R.px(q.v), y1: R.py(y), y2: basZone, class: 'rappel-c' }))
      R.zone.appendChild(svgEl('circle', { cx: R.px(q.v), cy: R.py(y), r: 5, class: 'pt-c' }))
    })
    R.zone.appendChild(svgEl('circle', { cx: R.px(a), cy: R.py(fa), r: 5.5, class: 'pt-ab' }))
    R.zone.appendChild(svgEl('circle', { cx: R.px(b), cy: R.py(fb), r: 5.5, class: 'pt-ab' }))
    texte(R.svg, R.px(a) - 8, R.py(fa) - 12, 'A', 'etiq etiq-gras etiq-acc', 'end')
    texte(R.svg, R.px(b) + 8, R.py(fb) - 12, 'B', 'etiq etiq-gras etiq-acc', 'start')
    // noms a, b, c dans la marge du bas (deux rangées, jamais l'un sur l'autre)
    var noms = [{ x: R.px(a), t: 'a', cls: 'etiq etiq-gras etiq-acc' }, { x: R.px(b), t: 'b', cls: 'etiq etiq-gras etiq-acc' }]
    V.liste.forEach(function (q, i) { noms.push({ x: R.px(q.v), t: V.liste.length > 1 ? 'c' + '₁₂₃₄'.charAt(i) : 'c', cls: 'etiq etiq-gras etiq-ok' }) })
    var rangees = [[], []]
    noms.forEach(function (n) {
      for (var r = 0; r < 2; r++) {
        if (rangees[r].every(function (x) { return Math.abs(x - n.x) > 20 })) {
          rangees[r].push(n.x)
          texte(R.svg, n.x, HT - MB + 26 + 14 * r, n.t, n.cls, 'middle')
          return
        }
      }
    })
    R.svg.setAttribute('aria-label', 'Courbe de ' + C.aria + '. A d’abscisse ' + txtNombre(a, 3) + ', B d’abscisse ' + txtNombre(b, 3) + '. ' +
      (V.tous ? 'La courbe est un segment entre A et B.' : V.liste.length === 0 ? 'Aucune tangente parallèle à la sécante.' : V.liste.length + ' tangente' + (V.liste.length > 1 ? 's' : '') + ' parallèle' + (V.liste.length > 1 ? 's' : '') + ' à la sécante.'))

    // ---------- Pente de la sécante ----------
    sh.getElementById('taux').innerHTML = 'Pente de ' + tex('(AB)') + ' : ' +
      tex('\\dfrac{' + nom + '(b)-' + nom + '(a)}{b-a}=\\dfrac{' + texN(fb, 3) + (fa < 0 ? '+' + texN(-fa, 3) : '-' + texN(fa, 3)) + '}{' + texN(b - a, 3) + '}' + egalN(m, 3))

    // ---------- Hypothèses et valeurs de c ----------
    var p = '<p class="titre-panneau">Les hypothèses du théorème de Lagrange</p><ul class="hyp">'
    p += '<li>' + (cont.ok ? '<span class="c-good">✓</span> ' + tex(nom) + ' est continue sur ' : '<span class="c-bad">✗</span> ' + tex(nom) + ' n’est pas continue sur ') + tex('[a\\,;b]') + (cont.ok ? '.' : ' : ' + cont.pourquoi + '.') + '</li>'
    p += '<li>' + (der.ok ? '<span class="c-good">✓</span> ' + tex(nom) + ' est dérivable sur ' : '<span class="c-bad">✗</span> ' + tex(nom) + ' n’est pas dérivable sur ') + tex('\\mathopen{]}a\\,;b\\mathclose{[}') + (der.ok ? '.' : ' : ' + der.pourquoi + '.') + '</li></ul>'
    var rolle = Math.abs(fb - fa) < 1e-9
    if (hyp) {
      p += '<p class="verdict ok">Le théorème s’applique : il existe au moins un réel ' + tex('c') + ' de ' + tex('\\mathopen{]}a\\,;b\\mathclose{[}') + ' tel que ' + tex(nom + '\'(c)=' + texN(m, 3)) + '.</p>'
      if (V.tous) p += '<p>Entre ' + tex('a') + ' et ' + tex('b') + ', la courbe est un segment de la droite ' + tex('(AB)') + '. Chaque réel ' + tex('c') + ' de ' + tex('\\mathopen{]}a\\,;b\\mathclose{[}') + ' convient : la tangente est la droite ' + tex('(AB)') + ' elle-même.</p>'
      else {
        p += '<p>On résout ' + tex(nom + '\'(c)=' + texN(m, 3)) + (C.id === 'sinus' ? ', c’est-à-dire ' + tex('\\cos c' + egalN(m, 3)) : '') + ' :</p>'
        p += '<p class="liste-c">' + V.liste.map(function (q, i) { return tex((V.liste.length > 1 ? 'c_' + (i + 1) : 'c') + q.tex) }).join(' ; ') + '</p>'
        if (V.liste.length > 1) p += '<p class="note">Il y a ici ' + V.liste.length + ' réels qui conviennent : le théorème dit « au moins un ».</p>'
      }
      if (rolle) p += '<p class="verdict neutre">' + tex(nom + '(a)=' + nom + '(b)') + ' : c’est le théorème de Rolle. La sécante est horizontale, donc la tangente en ' + tex('c') + ' aussi : ' + tex(nom + '\'(c)=0') + '.</p>'
    } else {
      p += '<p class="verdict ko">Le théorème ne s’applique pas. Ici, aucune tangente n’est parallèle à ' + tex('(AB)') + '.</p>'
      if (C.id === 'pic') p += '<p>À gauche de 2, la pente vaut ' + tex('1{,}5') + ' ; à droite, ' + tex('-1{,}5') + '. La pente de ' + tex('(AB)') + ' est entre les deux : aucune tangente ne l’a.</p>'
      else p += '<p>Les tangentes ont toutes une pente positive ou nulle. Mais ' + tex('(AB)') + ' descend, à cause du saut : sa pente est négative.</p>'
      if (rolle) p += '<p class="note">Ici, ' + tex(nom + '(a)=' + nom + '(b)') + ', et pourtant aucune tangente n’est horizontale : sans les hypothèses, Rolle ne dit rien.</p>'
    }
    if (this._message) p += '<p class="verdict neutre">' + this._message + '</p>'
    sh.getElementById('pan').innerHTML = p
    insecables(sh)
  }
}

if (!customElements.get('lagrange-rolle-widget')) customElements.define('lagrange-rolle-widget', LagrangeRolleWidget)
