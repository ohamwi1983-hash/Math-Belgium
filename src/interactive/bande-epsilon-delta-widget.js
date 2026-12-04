/* ================================================================
 * <bande-epsilon-delta-widget> — atelier « La bande ε ⁄ δ »
 * (5e (6h), « Limites et asymptotes », point 5 ; manuel : synthèse 10,
 * déf. 4.11 à 4.15, fig. 38 à 43, exploration 11, exercice 6).
 * Cinq onglets, un par définition : b en a, +∞ en a, −∞ en a, b en +∞,
 * b en −∞. On règle la marge (ε, ou le seuil s) : bande horizontale ; puis
 * la distance (δ, ou le seuil r) : bande verticale. Les points de la courbe
 * dans la bande verticale sont verts s'ils respectent la marge, rouges
 * sinon. Le verdict est CALCULÉ (pas lu sur les seuls points dessinés).
 * « δ conseillé » pour la fonction affine 2x + 1 (δ = ε ⁄ 2), pour la
 * fonction de l'exploration 11 (δ = ε ⁄ 2 suffit), pour 1 ⁄ (x − 1)²
 * (δ = 1 ⁄ √s) et pour 2 + 1 ⁄ x (r = 1 ⁄ ε). Contre-exemples : le saut
 * (aucun δ quand ε ≤ 3), 1 ⁄ (x − 1) en 1, sin x en ±∞ (aucun r quand ε ≤ 1).
 * Distinct de `aussi-pres-que-tu-veux-widget` (point 3, idée intuitive) :
 * ici les cinq définitions formelles. Fenêtres FIXES (une par fonction).
 * Web Component (Shadow DOM).
 * ================================================================ */
import { styleKatex, tex, texNombre, svgEl } from './katex-shadow.js'
import { CSS_LIMITES, repere, courbe, point, texte, curseur, choix, verticale } from './limites-commun.js'
import { CSS_FORMELLES, cheminOscillant, surligner } from './limites-formelles-commun.js'
import { insecables } from './nombres-reels-suites-commun.js'

function fil(x) { var h = x - 1; return 3 + 2 * h * Math.sin(1 / h) }
/** Plus grande valeur (approchée par le haut) de 2|h sin(1⁄h)| pour 0 < |h| < δ. */
function supFil(delta) {
  var m = 0, i, h
  for (i = 1; i <= 4000; i++) { h = (delta * i) / 4000; if (i === 4000) h = delta * (1 - 1e-9); m = Math.max(m, 2 * h * Math.abs(Math.sin(1 / h))) }
  // sommets des arches : |sin(1⁄h)| = 1 en h = 1 ⁄ (π⁄2 + kπ)
  for (var k = 0; k < 100000; k++) { h = 1 / (Math.PI / 2 + k * Math.PI); if (h < delta) { m = Math.max(m, 2 * h); break } }
  return m
}
/** Plus grande valeur d'un curseur (pas `pas`, minimum `min`) inférieure ou égale à v. */
function versLeBas(v, min, pas) { return Math.max(min, Math.round((min + Math.floor((v - min) / pas + 1e-9) * pas) * 1e9) / 1e9) }

/* type : 'ba' (b en a), 'pinf' (+∞ en a), 'minf' (−∞ en a), 'bpinf' (b en +∞), 'bminf' (b en −∞). */
var ONGLETS = [
  { id: 'ba', txt: 'b en a' },
  { id: 'pinf', txt: '+∞ en a' },
  { id: 'minf', txt: '−∞ en a' },
  { id: 'bpinf', txt: 'b en +∞' },
  { id: 'bminf', txt: 'b en −∞' },
]

var EXEMPLES = {
  ba: [
    {
      id: 'affine', bouton: '2x+1', expr: 'f(x)=2x+1', a: 1, b: 3, f: function (x) { return 2 * x + 1 },
      fen: { x0: -0.5, x1: 2.5, y0: -1, y1: 6, gx: [0.5, 1.5, 2], gy: [1, 2, 4, 5] },
      teste: function (e, d) { return 2 * d <= e + 1e-9 },
      existe: function () { return true },
      conseil: function (e) { return e / 2 },
      conseilTex: '\\delta=\\dfrac{\\varepsilon}{2}',
      pourquoi: 'Ici ' + tex('|f(x)-3|=|2x-2|=2|x-1|') + '. Si ' + tex('|x-1|<\\delta') + ', alors ' + tex('|f(x)-3|<2\\delta') + '. Il suffit que ' + tex('2\\delta\\le\\varepsilon') + ' : le plus grand δ qui marche est ' + tex('\\delta=\\dfrac{\\varepsilon}{2}') + '. Tout δ plus petit marche aussi.',
    },
    {
      id: 'fil', bouton: '3+2(x-1)\\sin\\frac{1}{x-1}', expr: 'f(x)=3+2(x-1)\\sin\\dfrac{1}{x-1}', a: 1, b: 3, f: fil, oscille: 1,
      fen: { x0: -0.5, x1: 2.5, y0: 0, y1: 6, gx: [0.5, 1.5, 2], gy: [1, 2, 4, 5] },
      teste: function (e, d) { return supFil(d) < e },
      existe: function () { return true },
      conseil: function (e) { return e / 2 },
      conseilTex: '\\delta=\\dfrac{\\varepsilon}{2}',
      pourquoi: 'Un sinus reste entre ' + tex('-1') + ' et ' + tex('1') + ', donc ' + tex('|f(x)-3|\\le 2|x-1|') + '. Avec ' + tex('\\delta=\\dfrac{\\varepsilon}{2}') + ', on a ' + tex('|f(x)-3|<2\\delta=\\varepsilon') + ' : ce δ suffit toujours. Pour ' + tex('\\varepsilon=0{,}01') + ', ' + tex('\\delta=0{,}005') + ' convient.',
    },
    {
      id: 'saut', boutonTxt: 'Saut en 2', expr: 'f(x)=\\begin{cases}x+3 & \\text{si } x\\le 2\\\\ x-3 & \\text{si } x>2\\end{cases}', a: 2, bVariable: true,
      f: function (x) { return x <= 2 ? x + 3 : x - 3 },
      fen: { x0: -1, x1: 5, y0: -3, y1: 7, gx: [-1, 1, 3, 4, 5], gy: [-2, 2, 4, 6] },
      coupure: 2, plein: [2, 5], creux: [2, -1],
      // x dans ]2 − δ ; 2] : f(x) dans ]5 − δ ; 5] ; x dans ]2 ; 2 + δ[ : f(x) dans ]−1 ; −1 + δ[
      teste: function (e, d, b) { return 5 < b + e - 1e-9 && 5 - d >= b - e - 1e-9 && -1 >= b - e - 1e-9 && -1 + d <= b + e + 1e-9 },
      existe: function (e, b) { return 5 < b + e - 1e-9 && 5 > b - e + 1e-9 && -1 >= b - e - 1e-9 && -1 < b + e - 1e-9 },
    },
  ],
  pinf: [
    {
      id: 'carre', bouton: '\\frac{1}{(x-1)^2}', expr: 'f(x)=\\dfrac{1}{(x-1)^2}', a: 1, f: function (x) { return 1 / ((x - 1) * (x - 1)) },
      fen: { x0: -1, x1: 3, y0: -1, y1: 10, gx: [-1, 2, 3], gy: [2, 4, 6, 8] }, asym: [1],
      teste: function (s, d) { return d <= 1 / Math.sqrt(s) + 1e-9 },
      existe: function () { return true },
      conseil: function (s) { return 1 / Math.sqrt(s) },
      conseilTex: '\\delta=\\dfrac{1}{\\sqrt{s}}',
      pourquoi: 'Si ' + tex('0<|x-1|<\\delta') + ', alors ' + tex('f(x)=\\dfrac{1}{(x-1)^2}>\\dfrac{1}{\\delta^2}') + '. Il suffit que ' + tex('\\dfrac{1}{\\delta^2}\\ge s') + ', c’est-à-dire ' + tex('\\delta\\le\\dfrac{1}{\\sqrt{s}}') + '. Plus s est grand, plus δ doit être petit.',
    },
    {
      id: 'inv', bouton: '\\frac{1}{x-1}', expr: 'f(x)=\\dfrac{1}{x-1}', a: 1, f: function (x) { return 1 / (x - 1) },
      fen: { x0: -1, x1: 3, y0: -6, y1: 10, gx: [-1, 2, 3], gy: [-4, -2, 2, 4, 6, 8] }, asym: [1],
      teste: function () { return false }, existe: function () { return false },
    },
  ],
  minf: [
    {
      id: 'mcarre', bouton: '\\frac{-1}{(x-1)^2}', expr: 'f(x)=\\dfrac{-1}{(x-1)^2}', a: 1, f: function (x) { return -1 / ((x - 1) * (x - 1)) },
      fen: { x0: -1, x1: 3, y0: -10, y1: 1, gx: [-1, 2, 3], gy: [-8, -6, -4, -2] }, asym: [1],
      teste: function (s, d) { return d <= 1 / Math.sqrt(-s) + 1e-9 },
      existe: function () { return true },
      conseil: function (s) { return 1 / Math.sqrt(-s) },
      conseilTex: '\\delta=\\dfrac{1}{\\sqrt{-s}}',
      pourquoi: 'Si ' + tex('0<|x-1|<\\delta') + ', alors ' + tex('f(x)<-\\dfrac{1}{\\delta^2}') + '. Il suffit que ' + tex('-\\dfrac{1}{\\delta^2}\\le s') + ', c’est-à-dire ' + tex('\\delta\\le\\dfrac{1}{\\sqrt{-s}}') + '. Plus s est loin sous 0, plus δ doit être petit.',
    },
    {
      id: 'inv', bouton: '\\frac{1}{x-1}', expr: 'f(x)=\\dfrac{1}{x-1}', a: 1, f: function (x) { return 1 / (x - 1) },
      fen: { x0: -1, x1: 3, y0: -10, y1: 6, gx: [-1, 2, 3], gy: [-8, -6, -4, -2, 2, 4] }, asym: [1],
      teste: function () { return false }, existe: function () { return false },
    },
  ],
  bpinf: [
    {
      id: 'hyp', bouton: '2+\\frac{1}{x}', expr: 'f(x)=2+\\dfrac{1}{x}', b: 2, f: function (x) { return 2 + 1 / x },
      fen: { x0: 0, x1: 20, y0: 0, y1: 5, gx: [5, 10, 15, 20], gy: [1, 2, 3, 4] }, asym: [],
      teste: function (e, r) { return r >= 1 / e - 1e-9 },
      existe: function () { return true },
      conseil: function (e) { return 1 / e },
      conseilTex: 'r=\\dfrac{1}{\\varepsilon}',
      pourquoi: 'Pour ' + tex('x>r>0') + ', ' + tex('|f(x)-2|=\\dfrac{1}{x}<\\dfrac{1}{r}') + '. Il suffit que ' + tex('\\dfrac{1}{r}\\le\\varepsilon') + ', c’est-à-dire ' + tex('r\\ge\\dfrac{1}{\\varepsilon}') + '. Tout r plus grand marche aussi.',
    },
    {
      id: 'sin', bouton: '\\sin x', expr: 'f(x)=\\sin x', b: 0, f: Math.sin,
      fen: { x0: 0, x1: 20, y0: -2, y1: 2, gx: [5, 10, 15, 20], gy: [-1, 1] }, asym: [],
      teste: function (e) { return e > 1 + 1e-9 }, existe: function (e) { return e > 1 + 1e-9 },
    },
  ],
  bminf: [
    {
      id: 'hyp', bouton: '2+\\frac{1}{x}', expr: 'f(x)=2+\\dfrac{1}{x}', b: 2, f: function (x) { return 2 + 1 / x },
      fen: { x0: -20, x1: 0, y0: -1, y1: 4, gx: [-20, -15, -10, -5], gy: [1, 2, 3] }, asym: [],
      teste: function (e, r) { return r <= -1 / e + 1e-9 },
      existe: function () { return true },
      conseil: function (e) { return -1 / e },
      conseilTex: 'r=-\\dfrac{1}{\\varepsilon}',
      pourquoi: 'Pour ' + tex('x<r<0') + ', ' + tex('|f(x)-2|=\\dfrac{1}{|x|}<\\dfrac{1}{|r|}') + '. Il suffit que ' + tex('\\dfrac{1}{|r|}\\le\\varepsilon') + ', c’est-à-dire ' + tex('r\\le-\\dfrac{1}{\\varepsilon}') + '. Tout r plus loin à gauche marche aussi.',
    },
    {
      id: 'sin', bouton: '\\sin x', expr: 'f(x)=\\sin x', b: 0, f: Math.sin,
      fen: { x0: -20, x1: 0, y0: -2, y1: 2, gx: [-20, -15, -10, -5], gy: [-1, 1] }, asym: [],
      teste: function (e) { return e > 1 + 1e-9 }, existe: function (e) { return e > 1 + 1e-9 },
    },
  ],
}

/* Réglages (curseurs) par onglet : marge m (ε ou s), distance d (δ ou r). */
var REGLAGES = {
  ba: { m: { min: 0.01, max: 2, pas: 0.01, val: 1, nom: '\\varepsilon' }, d: { min: 0.005, max: 1.5, pas: 0.005, val: 0.8, nom: '\\delta' } },
  pinf: { m: { min: 1, max: 9, pas: 0.5, val: 4, nom: 's' }, d: { min: 0.02, max: 1.5, pas: 0.01, val: 0.8, nom: '\\delta' } },
  minf: { m: { min: -9, max: -1, pas: 0.5, val: -4, nom: 's' }, d: { min: 0.02, max: 1.5, pas: 0.01, val: 0.8, nom: '\\delta' } },
  bpinf: { m: { min: 0.05, max: 1.5, pas: 0.05, val: 0.5, nom: '\\varepsilon' }, d: { min: 0.5, max: 20, pas: 0.5, val: 1, nom: 'r' } },
  bminf: { m: { min: 0.05, max: 1.5, pas: 0.05, val: 0.5, nom: '\\varepsilon' }, d: { min: -20, max: -0.5, pas: 0.5, val: -1, nom: 'r' } },
}

/* Définitions (manuel, déf. 4.11 à 4.15), en morceaux pour que la ligne se coupe entre eux sur téléphone. */
var DEFINITIONS = {
  ba: { lim: '\\displaystyle\\lim_{x\\to a}f(x)=b', q: ['(\\forall\\varepsilon\\in\\mathbb{R}_0^+)', '(\\exists\\delta\\in\\mathbb{R}_0^+)', '(\\forall x\\in\\operatorname{dom}f):', '|x-a|<\\delta\\Rightarrow|f(x)-b|<\\varepsilon'],
    mots: 'Pour toute marge ε, aussi petite que tu veux, il existe une distance δ. Tous les x du domaine à moins de δ de a ont leur image à moins de ε de b.' },
  pinf: { lim: '\\displaystyle\\lim_{x\\to a}f(x)=+\\infty', q: ['(\\forall s\\in\\mathbb{R}_0^+)', '(\\exists\\delta\\in\\mathbb{R}_0^+)', '(\\forall x\\in\\operatorname{dom}f):', '|x-a|<\\delta\\Rightarrow f(x)>s'],
    mots: 'Pour tout seuil s, aussi grand que tu veux, il existe une distance δ. Tous les x du domaine à moins de δ de a ont leur image au-dessus de s.' },
  minf: { lim: '\\displaystyle\\lim_{x\\to a}f(x)=-\\infty', q: ['(\\forall s\\in\\mathbb{R}_0^-)', '(\\exists\\delta\\in\\mathbb{R}_0^+)', '(\\forall x\\in\\operatorname{dom}f):', '|x-a|<\\delta\\Rightarrow f(x)<s'],
    mots: 'Pour tout seuil s sous 0, aussi bas que tu veux, il existe une distance δ. Tous les x du domaine à moins de δ de a ont leur image sous s.' },
  bpinf: { lim: '\\displaystyle\\lim_{x\\to +\\infty}f(x)=b', q: ['(\\forall\\varepsilon\\in\\mathbb{R}_0^+)', '(\\exists r\\in\\mathbb{R}_0^+)', '(\\forall x\\in\\operatorname{dom}f):', 'x>r\\Rightarrow|f(x)-b|<\\varepsilon'],
    mots: 'Pour toute marge ε, il existe un seuil r. Tous les x du domaine plus grands que r ont leur image à moins de ε de b.' },
  bminf: { lim: '\\displaystyle\\lim_{x\\to -\\infty}f(x)=b', q: ['(\\forall\\varepsilon\\in\\mathbb{R}_0^+)', '(\\exists r\\in\\mathbb{R}_0^-)', '(\\forall x\\in\\operatorname{dom}f):', 'x<r\\Rightarrow|f(x)-b|<\\varepsilon'],
    mots: 'Pour toute marge ε, il existe un seuil r sous 0. Tous les x du domaine plus petits que r ont leur image à moins de ε de b.' },
}

function texN(v) { return texNombre(v, 3) }

var T = document.createElement('template')
T.innerHTML =
  '<style>' + CSS_LIMITES + CSS_FORMELLES +
  '.onglets .btn{min-width:84px;}' +
  '.definition{font-size:0.95rem;text-align:center;line-height:2;margin:0 0 4px;}' +
  '.definition .katex{margin:0 3px;}' +
  '.mots{font-size:0.88rem;text-align:center;color:var(--ink-soft,#51626f);margin:0 0 8px;}' +
  '</style>' +
  '<p class="choix-titre">Quelle définition ?</p>' +
  '<div id="onglets" class="onglets"></div>' +
  '<p class="definition" id="def"></p>' +
  '<p class="mots" id="mots"></p>' +
  '<div id="choix-f"></div>' +
  '<p class="formule" id="expr"></p>' +
  '<div class="figure"><svg id="svg" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Courbe, marge et bande"></svg></div>' +
  '<div class="legende" id="legende"></div>' +
  '<div class="reglages" id="reg"></div>' +
  '<div class="rangee" id="zone-conseil"><button class="btn" type="button" id="conseil"></button></div>' +
  '<div class="panneau" id="pan" aria-live="polite"></div>'

class BandeEpsilonDeltaWidget extends HTMLElement {
  constructor() {
    super()
    var sh = this.attachShadow({ mode: 'open' })
    sh.appendChild(styleKatex())
    sh.appendChild(T.content.cloneNode(true))
    this._sh = sh
    this._onglet = 'ba'
    this._ex = { ba: 0, pinf: 0, minf: 0, bpinf: 0, bminf: 0 }
    this._m = 1
    this._d = 0.8
    this._b = 5
  }

  connectedCallback() {
    if (this._monte) return
    this._monte = true
    var self = this, sh = this._sh
    choix(sh.getElementById('onglets'), ONGLETS.map(function (o) { return { id: o.id, html: o.txt } }), 'ba', function (id) {
      self._onglet = id
      self._monterReglages()
      self._rendre()
    }, 'Définition étudiée')
    sh.getElementById('conseil').addEventListener('click', function () {
      var E = self._exemple(), R = REGLAGES[self._onglet]
      if (!E.conseil) return
      var c = E.conseil(self._m), v
      if (self._onglet === 'bminf') v = Math.max(R.d.min, -Math.ceil(-c / R.d.pas - 1e-9) * R.d.pas) // r : vers la gauche
      else if (self._onglet === 'bpinf') v = Math.min(R.d.max, Math.ceil(c / R.d.pas - 1e-9) * R.d.pas) // r : vers la droite
      else v = versLeBas(c, R.d.min, R.d.pas)
      self._d = Math.round(v * 1e9) / 1e9
      self._cD.fixer(self._d)
      self._rendre()
    })
    this._monterReglages()
    this._rendre()
  }

  _exemple() { return EXEMPLES[this._onglet][this._ex[this._onglet]] }

  _monterReglages() {
    var self = this, sh = this._sh, O = this._onglet, R = REGLAGES[O]
    var zf = sh.getElementById('choix-f')
    zf.innerHTML = ''
    choix(zf, EXEMPLES[O].map(function (E, i) {
      return { id: String(i), html: E.boutonTxt || tex(E.bouton), aria: E.boutonTxt || undefined }
    }), String(this._ex[O]), function (id) {
      self._ex[O] = +id
      self._monterReglages()
      self._rendre()
    }, 'Fonction étudiée')
    var reg = sh.getElementById('reg')
    reg.innerHTML = ''
    this._m = R.m.val
    this._d = R.d.val
    var E = this._exemple()
    this._cM = curseur(reg, { min: R.m.min, max: R.m.max, pas: R.m.pas, valeur: this._m, largeurNom: '84px',
      aria: R.m.nom === 's' ? 'Seuil s' : 'Marge epsilon',
      nom: function (v) { return tex(R.m.nom + '=' + texN(v)) }, changer: function (v) { self._m = v; self._rendre() } })
    this._cD = curseur(reg, { min: R.d.min, max: R.d.max, pas: R.d.pas, valeur: this._d, largeurNom: '84px',
      aria: R.d.nom === 'r' ? 'Seuil r' : 'Distance delta',
      nom: function (v) { return tex(R.d.nom + '=' + texN(v)) }, changer: function (v) { self._d = v; self._rendre() } })
    if (E.bVariable) {
      this._b = 5
      curseur(reg, { min: -2, max: 6, pas: 0.5, valeur: 5, largeurNom: '84px', aria: 'Valeur b proposée',
        nom: function (v) { return tex('b=' + texN(v)) }, changer: function (v) { self._b = v; self._rendre() } })
    }
  }

  _rendre() {
    var sh = this._sh, O = this._onglet, E = this._exemple(), m = this._m, d = this._d
    var b = E.bVariable ? this._b : E.b, a = E.a
    var D = DEFINITIONS[O]
    sh.getElementById('def').innerHTML = tex(D.lim) + ' signifie : ' + D.q.map(function (q) { return tex(q) }).join(' ')
    sh.getElementById('mots').textContent = D.mots
    sh.getElementById('expr').innerHTML = tex(E.expr) + (a !== undefined ? '<span>, ' + tex('a=' + texN(a)) + '</span>' : '') +
      (b !== undefined && (O === 'ba' || O === 'bpinf' || O === 'bminf') ? '<span>, ' + tex('b=' + texN(b)) + '</span>' : '')

    // ---------- Figure ----------
    var o = { L: 420, H: 300 }
    for (var k in E.fen) o[k] = E.fen[k]
    var R = repere(sh.getElementById('svg'), o)
    var z = R.zone, W = R.px(R.x1) - R.px(R.x0), Hh = R.py(R.y0) - R.py(R.y1)
    var f = E.f
    // bande horizontale (marge) et bande verticale (distance)
    var yh, yb, xg, xd // bornes des bandes, en unités
    if (O === 'ba' || O === 'bpinf' || O === 'bminf') { yb = b - m; yh = b + m }
    else if (O === 'pinf') { yb = m; yh = R.y1 + 1 }
    else { yb = R.y0 - 1; yh = m }
    if (O === 'ba' || O === 'pinf' || O === 'minf') { xg = a - d; xd = a + d }
    else if (O === 'bpinf') { xg = d; xd = R.x1 + 1 }
    else { xg = R.x0 - 1; xd = d }
    var Y1 = Math.min(yh, R.y1 + 1), Y0 = Math.max(yb, R.y0 - 1), X0 = Math.max(xg, R.x0 - 1), X1 = Math.min(xd, R.x1 + 1)
    z.appendChild(svgEl('rect', { x: R.px(R.x0), y: R.py(Y1), width: W, height: Math.max(0, R.py(Y0) - R.py(Y1)), class: 'bande-eps' }))
    z.appendChild(svgEl('rect', { x: R.px(X0), y: R.py(R.y1), width: Math.max(0, R.px(X1) - R.px(X0)), height: Hh, class: 'bande-delta' }))
    ;[yb, yh].forEach(function (y) { if (y > R.y0 && y < R.y1) z.appendChild(svgEl('line', { x1: R.px(R.x0), x2: R.px(R.x1), y1: R.py(y), y2: R.py(y), class: 'bord-eps' })) })
    ;[xg, xd].forEach(function (x) { if (x > R.x0 && x < R.x1) z.appendChild(svgEl('line', { x1: R.px(x), x2: R.px(x), y1: R.py(R.y0), y2: R.py(R.y1), class: 'bord-delta' })) })
    ;(E.asym || []).forEach(function (c) { verticale(R, c, 'asym') })
    if (O === 'ba') R.zone.appendChild(svgEl('line', { x1: R.px(R.x0), x2: R.px(R.x1), y1: R.py(b), y2: R.py(b), class: 'guide' }))

    // courbe, puis la partie dans la bande verticale en vert (dans la marge) ou rouge (hors de la marge)
    if (E.oscille) z.appendChild(svgEl('path', { d: cheminOscillant(R, f, R.x0, R.x1, a, 0.002), class: 'courbe', style: 'stroke-width:1.6' }))
    else courbe(R, f, R.x0, R.x1, 'courbe', (E.asym || []).concat(E.coupure !== undefined ? [E.coupure] : []))
    function dansMarge(x, y) { return O === 'pinf' ? y > m : O === 'minf' ? y < m : Math.abs(y - b) < m }
    var u = Math.max(xg, R.x0), v = Math.min(xd, R.x1)
    var trous = (E.asym || []).slice()
    if (E.coupure !== undefined && u < E.coupure && v > E.coupure) {
      surligner(R, f, u, E.coupure, dansMarge, 500)
      surligner(R, f, E.coupure + 1e-9, v, dansMarge, 500)
    } else if (trous.length && u < trous[0] && v > trous[0]) {
      surligner(R, f, u, trous[0] - 1e-6, dansMarge, 500)
      surligner(R, f, trous[0] + 1e-6, v, dansMarge, 500)
    } else surligner(R, f, u, v, dansMarge, E.oscille ? 1600 : 600)
    // quelques points de la bande verticale
    var xs = []
    if (O === 'ba' || O === 'pinf' || O === 'minf') {
      for (var i = 1; i <= 9; i++) { xs.push(a - (d * i) / 10); xs.push(a + (d * i) / 10) }
    } else {
      var lo = O === 'bpinf' ? Math.max(d, R.x0) : R.x0, hi = O === 'bpinf' ? R.x1 : Math.min(d, R.x1)
      for (var j = 0; j < 14; j++) xs.push(lo + ((j + 0.5) * (hi - lo)) / 14)
    }
    xs.forEach(function (x) {
      var y = f(x)
      if (isFinite(y) && y >= R.y0 && y <= R.y1) point(R, x, y, dansMarge(x, y) ? 'pt-ok' : 'pt-ko', 3.4)
    })
    if (E.plein) point(R, E.plein[0], E.plein[1], dansMarge(2, 5) ? 'pt-ok' : 'pt-ko', 5)
    if (E.creux) point(R, E.creux[0], E.creux[1], 'pt-creux', 5)

    // étiquettes des bords (texte simple, Unicode)
    var nomM = O === 'pinf' || O === 'minf' ? 's' : null
    if (nomM) { if (m > R.y0 && m < R.y1) texte(R.svg, R.px(R.x1) - 3, R.py(m) - 5, 's', 'etiq etiq-attn etiq-gras', 'end') }
    else if (R.py(b - m) - R.py(b + m) > 30) {
      if (b + m < R.y1) texte(R.svg, R.px(R.x1) - 3, R.py(b + m) - 4, 'b + ε', 'etiq etiq-attn', 'end')
      if (b - m > R.y0) texte(R.svg, R.px(R.x1) - 3, R.py(b - m) + 13, 'b − ε', 'etiq etiq-attn', 'end')
    }
    if (b !== undefined && !nomM && b > R.y0 && b < R.y1 && (R.y0 > 0 || R.y1 < 0 || Math.abs(R.py(b) - R.py(0)) > 12)) texte(R.svg, R.px(R.x1) - 3, R.py(b) + 4, 'b', 'etiq etiq-attn etiq-gras', 'end')
    if (O === 'ba' || O === 'pinf' || O === 'minf') {
      texte(R.svg, R.px(a), R.py(R.y1) + 12, 'a', 'etiq etiq-sky etiq-gras', 'middle')
      if (R.px(a + d) - R.px(a - d) > 80) {
        var gx0 = R.px(a - d), gx1 = R.px(a + d)
        if (gx0 - 36 >= 0) texte(R.svg, gx0 - 3, R.py(R.y0) - 5, 'a − δ', 'etiq etiq-sky', 'end')
        else texte(R.svg, gx0 + 3, R.py(R.y0) - 5, 'a − δ', 'etiq etiq-sky', 'start')
        if (gx1 + 36 <= 420) texte(R.svg, gx1 + 3, R.py(R.y0) - 5, 'a + δ', 'etiq etiq-sky', 'start')
        else texte(R.svg, gx1 - 3, R.py(R.y0) - 5, 'a + δ', 'etiq etiq-sky', 'end')
      }
    } else if (d > R.x0 && d < R.x1) {
      var droite = O === 'bpinf' ? R.px(d) + 16 <= 420 : R.px(d) - 16 < R.px(R.x0)
      texte(R.svg, R.px(d) + (droite ? 4 : -4), R.py(R.y0) - 5, 'r', 'etiq etiq-sky etiq-gras', droite ? 'start' : 'end')
    }
    R.svg.setAttribute('aria-label', 'Courbe de f, bande de la marge et bande de la distance')

    var leg = '<span><i class="leps"></i>' + (nomM ? (O === 'pinf' ? 'au-dessus de s' : 'sous s') : 'marge ε autour de b') + '</span>'
    leg += '<span><i class="ldelta"></i>' + (O === 'bpinf' ? 'x plus grand que r' : O === 'bminf' ? 'x plus petit que r' : 'à moins de δ de a') + '</span>'
    leg += '<span><i class="lok"></i>respecte la marge</span><span><i class="lko"></i>ne la respecte pas</span>'
    sh.getElementById('legende').innerHTML = leg

    // ---------- Conseil ----------
    var bt = sh.getElementById('conseil'), zc = sh.getElementById('zone-conseil')
    zc.hidden = !E.conseil
    if (E.conseil) bt.innerHTML = 'Prendre ' + tex(E.conseilTex)

    // ---------- Panneau ----------
    var ok = E.teste(m, d, b), existe = E.existe(m, b)
    var nomD = O === 'bpinf' || O === 'bminf' ? 'r' : 'δ', nomMarge = nomM ? 'ce seuil s' : 'cette marge ε'
    var p = ''
    if (ok) p += '<p class="verdict ok">Ce ' + nomD + ' convient : toutes les images respectent ' + (nomM ? 'le seuil' : 'la marge') + ', pas seulement les points dessinés.</p>'
    else p += '<p class="verdict ko">Ce ' + nomD + ' ne convient pas : des images ' + (nomM ? 'ne passent pas le seuil' : 'sortent de la marge') + ' (en rouge, parfois tout près du bord de la bande).</p>'
    if (!ok && existe && E.conseil) {
      p += '<p>Un ' + nomD + ' qui marche existe pour ' + nomMarge + '. Cherche-le, ou touche « Prendre ' + tex(E.conseilTex) + ' ».</p>'
    } else if (!ok && existe) {
      p += '<p>Pour ' + nomMarge + ', un ' + nomD + ' plus petit marche encore. Mais réduis la marge…</p>'
    }
    if (E.pourquoi) p += '<p>' + E.pourquoi + '</p>'
    if (E.id === 'saut') {
      if (existe) p += '<p>Avec une marge aussi large, un petit δ marche encore.</p>'
      p += '<p>À gauche de 2, les images s’approchent de ' + tex('5') + ' ; à droite, de ' + tex('-1') + '. Une marge ' + tex('\\varepsilon\\le 3') + ' ne peut pas contenir les deux. Aucun δ ne marche alors, quel que soit b : ' + tex('\\displaystyle\\lim_{x\\to 2}f(x)') + ' n’existe pas.</p>'
    }
    if (E.id === 'inv') {
      p += '<p>' + (O === 'pinf' ? 'À gauche de 1, les images sont négatives : elles ne dépassent jamais s.' : 'À droite de 1, les images sont positives : elles ne descendent jamais sous s.') +
        ' Aucun δ ne marche : ' + tex('\\displaystyle\\lim_{x\\to 1^-}f(x)=-\\infty') + ' et ' + tex('\\displaystyle\\lim_{x\\to 1^+}f(x)=+\\infty') + '. La limite en ' + tex('1') + ' n’existe pas.</p>'
    }
    if (E.id === 'sin') {
      p += existe
        ? '<p>Avec ' + tex('\\varepsilon>1') + ', tout r marche : ' + tex('|\\sin x|\\le 1<\\varepsilon') + '. Mais la définition demande toutes les marges. Réduis ε sous 1.</p>'
        : '<p>' + tex('\\sin x') + ' repasse sans fin par ' + tex('1') + ' et ' + tex('-1') + ', même très loin. Aucun r ne marche pour ' + tex('\\varepsilon\\le 1') + ' : ' + tex('\\sin x') + ' n’a pas de limite en ' + tex(O === 'bpinf' ? '+\\infty' : '-\\infty') + ' (ni 0, ni un autre nombre).</p>'
    }
    sh.getElementById('pan').innerHTML = p
    insecables(sh)
  }
}

if (!customElements.get('bande-epsilon-delta-widget')) customElements.define('bande-epsilon-delta-widget', BandeEpsilonDeltaWidget)
