/* ================================================================
 * <suites-approchent-widget> — atelier « Approcher a par des suites »
 * (5e (6h), « Limites et asymptotes », point 3 ; manuel : explorations 4,
 * 6, 7 et 10, synthèse 6).
 * On choisit une fonction et le réel a vers lequel x tend. Les termes
 * a − 1⁄10ⁿ (à gauche) et a + 1⁄10ⁿ (à droite), n = 1 à 4, se placent sur
 * l'axe des x ; leurs images se placent sur la courbe (flèche au bord quand
 * elles sortent du cadre) et dans un tableau. Une deuxième suite,
 * a ∓ 3⁄10ⁿ, peut être ajoutée : pour x + cos(π⁄x) en 0, elle donne un
 * autre résultat (1 et −0,5) — deux suites, deux résultats, pas de limite.
 * Fenêtre FIXE pour chaque fonction (jamais recalculée depuis un curseur).
 * Web Component (Shadow DOM).
 * ================================================================ */
import { styleKatex, tex, svgEl } from './katex-shadow.js'
import { CSS_LIMITES, repere, courbe, point, texte, curseur, choix, verticale } from './limites-commun.js'
import { CSS_FORMELLES, valeurTableau, cheminOscillant, flecheHorsCadre } from './limites-formelles-commun.js'
import { nb, insecables } from './nombres-reels-suites-commun.js'

var NMAX = 4
var INF = Infinity

/* Fonctions proposées. `fh(h)` = f(a + h) écrite en h : les images du tableau sont calculées sans la soustraction
 * x − a (qui ferait perdre des chiffres et passer −3 266,67 pour exact). `lim` : limite à gauche (g) et à droite (d) quand x suit la suite u (1⁄10ⁿ) ou v
 * (3⁄10ⁿ) ; ±Infinity pour ±∞. Fenêtres fixes. */
var FONCTIONS = [
  {
    id: 'pole', bouton: '\\frac{2x-5}{(x-1)^2}', expr: 'f(x)=\\dfrac{2x-5}{(x-1)^2}', a: 1,
    f: function (x) { return (2 * x - 5) / ((x - 1) * (x - 1)) },
    fh: function (h) { return (2 * h - 3) / (h * h) },
    fen: { x0: -1.5, x1: 3.5, y0: -12, y1: 3, gx: [-1, 2, 3], gy: [-10, -8, -6, -2, 2] },
    asym: [1], lim: { u: { g: -INF, d: -INF }, v: { g: -INF, d: -INF } },
  },
  {
    id: 'cube', bouton: '\\frac{1}{x^3}', expr: 'f(x)=\\dfrac{1}{x^3}', a: 0,
    f: function (x) { return 1 / (x * x * x) },
    fh: function (h) { return 1 / (h * h * h) },
    fen: { x0: -2, x1: 2, y0: -6, y1: 6, gx: [-2, -1, 1, 2], gy: [-4, -2, 2, 4] },
    asym: [0], lim: { u: { g: -INF, d: INF }, v: { g: -INF, d: INF } },
  },
  {
    id: 'vide', bouton: '\\frac{x^2-9}{x+3}', expr: 'f(x)=\\dfrac{x^2-9}{x+3}', a: -3,
    f: function (x) { return Math.abs(x + 3) < 1e-14 ? NaN : (x * x - 9) / (x + 3) },
    fh: function (h) { return h - 6 },
    fen: { x0: -6, x1: 1, y0: -10, y1: 2, gx: [-5, -4, -2, -1], gy: [-8, -6, -4, -2] },
    trou: [-3, -6], lim: { u: { g: -6, d: -6 }, v: { g: -6, d: -6 } },
  },
  {
    id: 'saut', boutonTxt: 'Saut en 2', expr: 'f(x)=\\begin{cases}x+3 & \\text{si } x\\le 2\\\\ x-3 & \\text{si } x>2\\end{cases}', a: 2,
    f: function (x) { return x <= 2 ? x + 3 : x - 3 },
    fh: function (h) { return h <= 0 ? 5 + h : h - 1 },
    fen: { x0: -1, x1: 5, y0: -3, y1: 7, gx: [-1, 1, 3, 4, 5], gy: [-2, 2, 4, 6] },
    coupure: 2, plein: [2, 5], creux: [2, -1], lim: { u: { g: 5, d: -1 }, v: { g: 5, d: -1 } },
  },
  {
    id: 'cos', bouton: 'x+\\cos\\frac{\\pi}{x}', expr: 'f(x)=x+\\cos\\dfrac{\\pi}{x}', a: 0,
    f: function (x) { return x + Math.cos(Math.PI / x) },
    // cos(π⁄h) avec h = ±k⁄10ⁿ : π·10ⁿ⁄k ≡ π·(10ⁿ mod 2k)⁄k (mod 2π) — argument réduit exactement
    fh: function (h, k, n) { return h + Math.cos((Math.PI * (Math.pow(10, n) % (2 * k))) / k) },
    fen: { x0: -0.5, x1: 0.5, y0: -1.6, y1: 1.6, gx: [-0.4, -0.2, 0.2, 0.4], gy: [-1, -0.5, 0.5, 1] },
    oscille: true, lim: { u: { g: 1, d: 1 }, v: { g: -0.5, d: -0.5 } },
  },
]

/** a en LaTeX et en texte. */
function texA(a) { return nb(a, 2).replace('−', '-').replace(',', '{,}') }
/** Limite en LaTeX. */
function texLim(L) { return L === INF ? '+\\infty' : L === -INF ? '-\\infty' : nb(L, 2).replace('−', '-').replace(',', '{,}') }
/** Terme de la suite : a ∓ k⁄10ⁿ. */
function terme(a, k, n, cote) { return a + (cote === 'g' ? -1 : 1) * k * Math.pow(10, -n) }

var T = document.createElement('template')
T.innerHTML =
  '<style>' + CSS_LIMITES + CSS_FORMELLES +
  '.tab-zone{overflow-x:auto;}' +
  'table.tab td.f{text-align:right;}' +
  'table.tab th,table.tab td{padding:5px 6px;}' +
  'table.tab td.x{color:var(--ink-soft,#51626f);}' +
  'table.tab tr.nouveau td{background:var(--accent-soft,#f4e3d1);}' +
  'table.tab tr.vers td{font-weight:700;}' +
  'table.tab caption{caption-side:top;font-size:0.86rem;font-weight:600;padding:0 0 4px;color:var(--ink,#182430);}' +
  '.tab-v caption{color:var(--plan-ink,#443a80);}' +
  '</style>' +
  '<p class="choix-titre">Choisis une fonction</p>' +
  '<div id="choix-f"></div>' +
  '<p class="formule" id="expr"></p>' +
  '<div class="figure"><svg id="svg" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Courbe et termes des suites"></svg></div>' +
  '<div class="legende" id="legende"></div>' +
  '<div class="reglages" id="reg"></div>' +
  '<p class="choix-titre">Suite des valeurs de x</p>' +
  '<div id="choix-s"></div>' +
  '<div class="tab-zone" id="tabs"></div>' +
  '<div class="panneau" id="pan" aria-live="polite"></div>'

class SuitesApprochentWidget extends HTMLElement {
  constructor() {
    super()
    var sh = this.attachShadow({ mode: 'open' })
    sh.appendChild(styleKatex())
    sh.appendChild(T.content.cloneNode(true))
    this._sh = sh
    this._i = 0
    this._n = 1
    this._suites = 'u'
  }

  connectedCallback() {
    if (this._monte) return
    this._monte = true
    var self = this, sh = this._sh
    choix(sh.getElementById('choix-f'), FONCTIONS.map(function (F, i) {
      return { id: String(i), html: F.boutonTxt || tex(F.bouton), aria: F.boutonTxt || undefined }
    }), '0', function (id) { self._i = +id; self._rendre() }, 'Fonction étudiée')
    this._cN = curseur(sh.getElementById('reg'), {
      min: 1, max: NMAX, pas: 1, valeur: 1, aria: 'Nombre de termes de la suite', largeurNom: '92px',
      nom: function (v) { return v + (v > 1 ? ' termes' : ' terme') },
      changer: function (v) { self._n = v; self._rendre() },
    })
    choix(sh.getElementById('choix-s'), [
      { id: 'u', html: tex('a\\mp\\frac{1}{10^n}') },
      { id: 'v', html: tex('a\\mp\\frac{3}{10^n}') },
      { id: 'uv', html: 'Les deux' },
    ], 'u', function (id) { self._suites = id; self._rendre() }, 'Suite des valeurs de x')
    this._rendre()
  }

  _rendre() {
    var sh = this._sh, F = FONCTIONS[this._i], N = this._n, S = this._suites
    var suites = S === 'uv' ? ['u', 'v'] : [S]
    var a = F.a

    sh.getElementById('expr').innerHTML = tex(F.expr) + '<span>, quand ' + tex('x\\to ' + texA(a)) + '</span>'

    // ---------- Figure ----------
    var o = {}
    for (var k in F.fen) o[k] = F.fen[k]
    var R = repere(sh.getElementById('svg'), Object.assign(o, { L: 420, H: 300 }))
    ;(F.asym || []).forEach(function (c) { verticale(R, c, 'asym') })
    if (!F.asym) R.zone.appendChild(svgEl('line', { x1: R.px(a), x2: R.px(a), y1: R.py(R.y0), y2: R.py(R.y1), class: 'guide' }))
    if (F.oscille) {
      // bande où la courbe oscille trop vite pour être dessinée (|x| < 0,006) : entre y = x − 1 et y = x + 1
      var r0 = 0.006
      R.zone.appendChild(svgEl('path', {
        d: 'M' + R.px(-r0) + ',' + R.py(-r0 - 1) + 'L' + R.px(r0) + ',' + R.py(r0 - 1) + 'L' + R.px(r0) + ',' + R.py(r0 + 1) + 'L' + R.px(-r0) + ',' + R.py(-r0 + 1) + 'Z',
        class: 'bande-osc',
      }))
      R.zone.appendChild(svgEl('path', { d: cheminOscillant(R, F.f, R.x0, R.x1, 0, r0), class: 'courbe', style: 'stroke-width:1.4' }))
    } else {
      courbe(R, F.f, R.x0, R.x1, 'courbe', (F.asym || []).concat(F.coupure !== undefined ? [F.coupure] : []))
    }
    if (F.trou) point(R, F.trou[0], F.trou[1], 'pt-creux', 5)
    if (F.plein) point(R, F.plein[0], F.plein[1], 'pt', 5)
    if (F.creux) point(R, F.creux[0], F.creux[1], 'pt-creux', 5)
    // sur l'axe des y (a = 0), à gauche de l'axe : son nom « y » est à droite
    texte(R.svg, R.px(a) + (a === 0 ? -6 : 5), R.py(R.y1) + 13, 'a = ' + nb(a, 2), 'etiq etiq-gras', a === 0 ? 'end' : 'start')

    // limites devinées (à partir de 3 termes) : droites horizontales pointillées, de chaque côté
    var guides = 0
    if (N >= 3) {
      suites.forEach(function (s) {
        ;['g', 'd'].forEach(function (c) {
          var L = F.lim[s][c]
          if (!isFinite(L) || L < R.y0 || L > R.y1) return
          var xa = c === 'g' ? R.x0 : a, xb = c === 'g' ? a : R.x1
          R.zone.appendChild(svgEl('line', { x1: R.px(xa), x2: R.px(xb), y1: R.py(L), y2: R.py(L), class: 'guide-ok' }))
          guides++
        })
      })
    }

    // termes et images
    var yAxe = R.y0 <= 0 && R.y1 >= 0 ? 0 : R.y0
    suites.forEach(function (s) {
      var kk = s === 'u' ? 1 : 3, deux = s === 'v'
      for (var n = 1; n <= N; n++) {
        ;['g', 'd'].forEach(function (c) {
          var x = terme(a, kk, n, c)
          if (x < R.x0 || x > R.x1) return
          var y = F.f(x), dernier = n === N
          var dedans = y >= R.y0 && y <= R.y1
          var yFin = dedans ? y : (y > R.y1 ? R.y1 : R.y0)
          R.svg.appendChild(svgEl('line', { x1: R.px(x), x2: R.px(x), y1: R.py(yAxe), y2: R.py(yFin), class: deux ? 'proj-2' : 'proj' }))
          R.svg.appendChild(svgEl('circle', { cx: R.px(x), cy: R.py(yAxe), r: dernier ? 4 : 3, class: deux ? 'pt-axe-2' : 'pt-axe' }))
          if (dedans) R.svg.appendChild(svgEl('circle', { cx: R.px(x), cy: R.py(y), r: dernier ? 5.5 : 4, class: deux ? 'pt-2' : 'pt-u' }))
          else flecheHorsCadre(R, x, y > R.y1 ? 1 : -1, deux ? 'fleche-hors-2' : 'fleche-hors')
        })
      }
    })
    R.svg.setAttribute('aria-label', 'Courbe de f et ' + N + ' terme' + (N > 1 ? 's' : '') + ' de chaque côté de a = ' + nb(a, 2))

    var leg = '<span><i></i>courbe de f</span>'
    leg += suites.indexOf('u') >= 0 ? '<span><i class="lsky"></i>termes a ∓ 1⁄10ⁿ</span>' : ''
    leg += suites.indexOf('v') >= 0 ? '<span><i class="lplan"></i>termes a ∓ 3⁄10ⁿ</span>' : ''
    if (guides) leg += '<span><i class="lok"></i>valeur devinée</span>'
    sh.getElementById('legende').innerHTML = leg

    // ---------- Tableaux ----------
    var html = ''
    suites.forEach(function (s) {
      var kk = s === 'u' ? 1 : 3
      html += '<table class="tab' + (s === 'v' ? ' tab-v' : '') + '"><caption>' + tex('x=' + texA(a) + '\\mp\\frac{' + kk + '}{10^n}') + '</caption>'
      html += '<thead><tr><th>' + tex('n') + '</th><th>' + tex('x\\to ' + texA(a) + '^-') + '</th><th>' + tex('f(x)') + '</th>' +
        '<th>' + tex('x\\to ' + texA(a) + '^+') + '</th><th>' + tex('f(x)') + '</th></tr></thead><tbody>'
      for (var n = 1; n <= N; n++) {
        html += '<tr' + (n === N ? ' class="nouveau"' : '') + '><td>' + n + '</td>'
        ;['g', 'd'].forEach(function (c) {
          var x = terme(a, kk, n, c), v = valeurTableau(F.fh((c === 'g' ? -1 : 1) * kk * Math.pow(10, -n), kk, n))
          html += '<td class="x">' + nb(x, n) + '</td><td class="f">' + (v.exact ? '' : '≈ ') + v.txt + '</td>'
        })
        html += '</tr>'
      }
      var lg = F.lim[s].g, ld = F.lim[s].d
      html += '<tr class="vers"><td></td><td>' + tex(texA(a) + '^-') + '</td><td>' + (N >= 3 ? tex('\\to ' + texLim(lg)) : '?') + '</td>' +
        '<td>' + tex(texA(a) + '^+') + '</td><td>' + (N >= 3 ? tex('\\to ' + texLim(ld)) : '?') + '</td></tr>'
      html += '</tbody></table>'
    })
    sh.getElementById('tabs').innerHTML = html

    // ---------- Panneau ----------
    var A = texA(a), p = '<p class="titre-panneau">Ce que montrent les tableaux</p>'
    if (N < 3) {
      p += '<p>Les termes se rapprochent de ' + tex('a=' + A) + ', d’un côté et de l’autre. Ajoute des termes : que deviennent les images ' + tex('f(x)') + '&nbsp;?</p>'
    } else {
      suites.forEach(function (s) {
        var kk = s === 'u' ? 1 : 3, L = F.lim[s]
        var nom = '<span class="' + (s === 'u' ? 'c-sky' : 'c-plan') + '">Avec ' + tex('x=' + A + '\\mp\\frac{' + kk + '}{10^n}') + '</span>'
        if (L.g === L.d) p += '<p>' + nom + ', ' + tex('f(x)') + ' semble tendre vers ' + tex(texLim(L.g)) + ' des deux côtés.</p>'
        else p += '<p>' + nom + ', ' + tex('f(x)') + ' semble tendre vers ' + tex(texLim(L.g)) + ' à gauche et vers ' + tex(texLim(L.d)) + ' à droite.</p>'
      })
      var Lu = F.lim.u, Lv = F.lim.v
      var memeSuites = Lu.g === Lv.g && Lu.d === Lv.d
      if (suites.length === 2 && !memeSuites) {
        p += '<p class="verdict ko">Deux suites qui tendent vers ' + tex(A) + ' donnent deux résultats différents. La limite de ' + tex('f(x)') + ' en ' + tex(A) + ' n’existe pas.</p>'
        p += '<p class="note">Une seule suite ne suffit donc pas pour conclure. Il faut une définition précise : c’est le travail du point 5.</p>'
      } else if (Lu.g !== Lu.d) {
        p += '<p class="verdict ko">' + tex('\\displaystyle\\lim_{x\\to ' + A + '^-}f(x)=' + texLim(Lu.g)) + ' et ' + tex('\\displaystyle\\lim_{x\\to ' + A + '^+}f(x)=' + texLim(Lu.d)) + ' : ces deux limites sont différentes. La limite en ' + tex(A) + ' n’existe pas.</p>'
      } else {
        var Ls = F.lim[suites[0]]
        if (suites.length === 1 && !memeSuites) {
          p += '<p class="verdict neutre">Cette suite fait deviner ' + tex(texLim(Ls.g)) + '. Mais une seule suite ne suffit pas pour conclure : essaie l’autre suite.</p>'
        } else p += '<p class="verdict ok">On devine : ' + tex('\\displaystyle\\lim_{x\\to ' + A + '}f(x)=' + texLim(Lu.g)) + '.</p>'
        if (suites.length === 1 && !memeSuites) { /* déjà dit */ } else if (suites.length === 1) p += '<p class="note">Un tableau donne une idée, pas une preuve. Essaie aussi l’autre suite.</p>'
      }
      if (F.trou) p += '<p class="note">' + tex('f(' + A + ')') + ' n’existe pas (point vide), et pourtant la limite existe.</p>'
      if (F.plein) p += '<p class="note">' + tex('f(2)=5') + ' existe, mais cela ne suffit pas : à droite, les images s’approchent de ' + tex('-1') + '.</p>'
      if (N === NMAX) p += '<p class="note">Sur la figure, les derniers termes se confondent avec ' + tex('a') + ' : le tableau, lui, les distingue encore.</p>'
    }
    sh.getElementById('pan').innerHTML = p
    insecables(sh)
  }
}

if (!customElements.get('suites-approchent-widget')) customElements.define('suites-approchent-widget', SuitesApprochentWidget)
