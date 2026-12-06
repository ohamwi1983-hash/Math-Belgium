/* ================================================================
 * <recoller-morceaux-widget> — atelier « Recoller les morceaux »
 * (5e (6h), « Continuité », point 1 ; manuel : exercice 5).
 * Une fonction par morceaux dépend d'un paramètre a. Au point de raccord
 * x₀ : rond PLEIN = l'image f(x₀) (morceau qui contient x₀), rond VIDE =
 * la limite de l'autre morceau ; le saut entre les deux est tracé en
 * rouge et mesuré. Le curseur fait varier a ; l'équation « f(x₀) = limite »
 * et ses solutions exactes sont données (boutons « Prendre a = … »).
 * Quatre fonctions : deux valeurs (ex. 5 a : (ax)² − a et ax + 4),
 * une valeur avec sin x ⁄ x (ex. 5 b : a = −3), une valeur simple
 * (2x + a et x² − 3 : a = −4), aucune valeur (x² + a² et x − 1).
 * Fenêtres FIXES par fonction (jamais recalculées depuis le curseur).
 * Web Component (Shadow DOM).
 * ================================================================ */
import { styleKatex, tex, texNombre, svgEl, txtNombre } from './katex-shadow.js'
import { CSS_LIMITES, repere, courbe, texte, curseur, choix } from './limites-commun.js'
import { CSS_FORMELLES } from './limites-formelles-commun.js'
import { insecables } from './nombres-reels-suites-commun.js'

var R73 = Math.sqrt(73)

var FONCTIONS = [
  {
    id: 'deux', bouton: '(ax)^2-a', x0: 2, gaucheContient: true,
    texG: '(ax)^2-a', texD: 'ax+4', condG: 'x\\leq 2', condD: 'x>2',
    g: function (x, a) { return (a * x) * (a * x) - a },
    d: function (x, a) { return a * x + 4 },
    min: -2, max: 2, pas: 0.01, a0: 1,
    fen: { x0: -1, x1: 4, y0: -4, y1: 14, gx: [1, 2, 3], gy: [-2, 2, 4, 6, 8, 10, 12] },
    texImage: function () { return 'f(2)=(2a)^2-a=4a^2-a' },
    texLimite: function () { return '\\lim\\limits_{x\\to 2^+}(ax+4)=2a+4' },
    texEquation: '4a^2-a=2a+4\\iff 4a^2-3a-4=0',
    solutions: [
      { v: (3 - R73) / 8, tex: '\\dfrac{3-\\sqrt{73}}{8}' },
      { v: (3 + R73) / 8, tex: '\\dfrac{3+\\sqrt{73}}{8}' },
    ],
    bilan: 'Deux valeurs recollent les morceaux : le discriminant vaut ' + tex('73') + '.',
  },
  {
    id: 'sinus', bouton: '\\frac{(ax+3)\\sin x}{x}', x0: 0, gaucheContient: true,
    texG: 'ax^2-a', texD: '\\dfrac{(ax+3)\\sin x}{x}', condG: 'x\\leq 0', condD: 'x>0',
    g: function (x, a) { return a * x * x - a },
    d: function (x, a) { return x === 0 ? 3 : ((a * x + 3) * Math.sin(x)) / x },
    min: -5, max: 3, pas: 0.1, a0: 1,
    fen: { x0: -3, x1: 6, y0: -8, y1: 8, gx: [-2, 2, 4], gy: [-6, -3, 3, 6] },
    texImage: function () { return 'f(0)=a\\cdot 0^2-a=-a' },
    texLimite: function () { return '\\lim\\limits_{x\\to 0^+}(ax+3)\\cdot\\dfrac{\\sin x}{x}=3\\cdot 1=3' },
    texEquation: '-a=3\\iff a=-3',
    solutions: [{ v: -3, tex: '-3' }],
    bilan: 'Une seule valeur : la limite à droite vaut toujours ' + tex('3') + ', quel que soit ' + tex('a') + '.',
  },
  {
    id: 'simple', bouton: '2x+a', x0: 1, gaucheContient: false,
    texG: '2x+a', texD: 'x^2-3', condG: 'x<1', condD: 'x\\geq 1',
    g: function (x, a) { return 2 * x + a },
    d: function (x) { return x * x - 3 },
    min: -8, max: 4, pas: 0.5, a0: 1,
    fen: { x0: -2, x1: 3, y0: -8, y1: 7, gx: [-1, 1, 2], gy: [-6, -4, -2, 2, 4, 6] },
    texImage: function () { return 'f(1)=1^2-3=-2' },
    texLimite: function () { return '\\lim\\limits_{x\\to 1^-}(2x+a)=2+a' },
    texEquation: '2+a=-2\\iff a=-4',
    solutions: [{ v: -4, tex: '-4' }],
    bilan: 'Une seule valeur : l’équation est du premier degré.',
  },
  {
    id: 'aucune', bouton: 'x^2+a^2', x0: 0, gaucheContient: true,
    texG: 'x^2+a^2', texD: 'x-1', condG: 'x\\leq 0', condD: 'x>0',
    g: function (x, a) { return x * x + a * a },
    d: function (x) { return x - 1 },
    min: -2, max: 2, pas: 0.1, a0: 1,
    fen: { x0: -2.5, x1: 3, y0: -3, y1: 8, gx: [-2, -1, 1, 2], gy: [-2, 2, 4, 6] },
    texImage: function () { return 'f(0)=0^2+a^2=a^2' },
    texLimite: function () { return '\\lim\\limits_{x\\to 0^+}(x-1)=-1' },
    texEquation: 'a^2=-1',
    solutions: [],
    bilan: 'Aucune valeur : un carré n’est jamais négatif. Le saut vaut au moins ' + tex('1') + '.',
  },
]

var T = document.createElement('template')
T.innerHTML =
  '<style>' + CSS_LIMITES + CSS_FORMELLES +
  '.pt-vide{fill:var(--surface-2,#f7f9fb);stroke:var(--accent,#b65c1f);stroke-width:2.4;}' +
  '.saut{stroke:var(--bad,#b23a3a);stroke-width:3;stroke-dasharray:4 3;}' +
  '.raccord{stroke:var(--ink-faint,#8a97a1);stroke-width:1;stroke-dasharray:2 4;}' +
  '.solutions{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:6px 0 0;}' +
  '.legende i.lvide{width:12px;height:12px;border:2.4px solid var(--accent,#b65c1f);border-radius:50%;background:var(--surface-2,#f7f9fb);}' +
  '.legende i.lplein{width:12px;height:12px;border:0;border-radius:50%;background:var(--accent,#b65c1f);}' +
  '.legende i.lsaut{border-top:3px dashed var(--bad,#b23a3a);}' +
  '</style>' +
  '<p class="choix-titre">Choisis la fonction</p>' +
  '<div id="choix-f"></div>' +
  '<p class="formule" id="expr"></p>' +
  '<div class="figure"><svg id="svg" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Fonction par morceaux et son point de raccord"></svg></div>' +
  '<div class="legende"><span><i class="lplein"></i>image du point de raccord</span><span><i class="lvide"></i>limite de l’autre morceau</span><span><i class="lsaut"></i>saut</span></div>' +
  '<div id="reg"></div>' +
  '<div class="panneau" id="pan" aria-live="polite"></div>'

class RecollerMorceauxWidget extends HTMLElement {
  constructor() {
    super()
    var sh = this.attachShadow({ mode: 'open' })
    sh.appendChild(styleKatex())
    sh.appendChild(T.content.cloneNode(true))
    this._sh = sh
    this._i = 0
    this._a = FONCTIONS[0].a0
  }

  connectedCallback() {
    if (this._monte) return
    this._monte = true
    var self = this, sh = this._sh
    choix(sh.getElementById('choix-f'), FONCTIONS.map(function (F, i) { return { id: String(i), html: tex(F.bouton), aria: 'Fonction ' + (i + 1) } }), '0', function (id) {
      self._i = +id
      self._monterCurseur()
      self._rendre()
    }, 'Fonction par morceaux')
    this._monterCurseur()
    sh.getElementById('pan').addEventListener('click', function (e) {
      var b = e.target.closest('button[data-a]')
      if (!b) return
      self._a = parseFloat(b.getAttribute('data-a'))
      self._exact = true
      self._cA.fixer(self._a)
      self._rendre()
    })
    this._rendre()
  }

  _monterCurseur() {
    var self = this, F = FONCTIONS[this._i], reg = this._sh.getElementById('reg')
    reg.innerHTML = ''
    this._a = F.a0
    this._exact = false
    this._cA = curseur(reg, {
      min: F.min, max: F.max, pas: F.pas, valeur: F.a0, aria: 'Paramètre a', largeurNom: '96px',
      nom: function () { return tex('a=' + texNombre(self._a, 2)) },
      changer: function (v) { self._a = v; self._exact = false; self._rendre() },
    })
  }

  _rendre() {
    var sh = this._sh, F = FONCTIONS[this._i], a = this._a
    this._cA.nom.innerHTML = tex('a' + (this._exact && Math.abs(a * 100 - Math.round(a * 100)) > 1e-9 ? '\\approx ' : '=') + texNombre(a, this._exact ? 3 : 2))
    sh.getElementById('expr').innerHTML = tex('f(x)=\\begin{cases}' + F.texG + ' & \\text{si } ' + F.condG + '\\\\ ' + F.texD + ' & \\text{si } ' + F.condD + '\\end{cases}')

    // ---------- Figure ----------
    var fen = F.fen
    var R = repere(sh.getElementById('svg'), { x0: fen.x0, x1: fen.x1, y0: fen.y0, y1: fen.y1, gx: fen.gx, gy: fen.gy, L: 420, H: 320 })
    var x0 = F.x0
    var eps = 1e-9
    courbe(R, function (x) { return F.g(x, a) }, fen.x0, x0 - eps, 'courbe')
    courbe(R, function (x) { return F.d(x, a) }, x0 + eps, fen.x1, 'courbe')
    R.zone.appendChild(svgEl('line', { x1: R.px(x0), x2: R.px(x0), y1: R.py(fen.y0), y2: R.py(fen.y1), class: 'raccord' }))
    var image = F.gaucheContient ? F.g(x0, a) : F.d(x0, a)
    var limite = F.gaucheContient ? F.d(x0 + 1e-12, a) : F.g(x0, a)
    if (F.id === 'sinus') limite = 3
    var saut = Math.abs(image - limite)
    var dedans = function (y) { return y >= fen.y0 && y <= fen.y1 }
    if (saut > 1e-9) {
      var yA = Math.max(fen.y0, Math.min(fen.y1, image)), yB = Math.max(fen.y0, Math.min(fen.y1, limite))
      R.zone.appendChild(svgEl('line', { x1: R.px(x0), x2: R.px(x0), y1: R.py(yA), y2: R.py(yB), class: 'saut' }))
      if (dedans(limite)) R.zone.appendChild(svgEl('circle', { cx: R.px(x0), cy: R.py(limite), r: 6, class: 'pt-vide' }))
    }
    if (dedans(image)) R.zone.appendChild(svgEl('circle', { cx: R.px(x0), cy: R.py(image), r: 5.5, class: 'pt' }))
    texte(R.svg, R.px(x0) + 6, R.py(fen.y0) - 6, 'x = ' + txtNombre(x0, 0), 'etiq', 'start')
    R.svg.setAttribute('aria-label', 'Fonction par morceaux, a = ' + txtNombre(a, 3) + ', saut de ' + txtNombre(saut, 3) + ' au point de raccord ' + txtNombre(x0, 0))

    // ---------- Panneau ----------
    var p = ''
    p += '<p><span class="c-acc">Image du point de raccord</span> : ' + tex(F.texImage()) + ' ' + tex('=' + texNombre(image, 3)) + '.</p>'
    p += '<p><span class="c-acc">Limite de l’autre morceau</span> : ' + tex(F.texLimite()) + (F.id === 'deux' || F.id === 'simple' ? ' ' + tex('=' + texNombre(limite, 3)) : '') + '.</p>'
    if (saut < 1e-9) p += '<p class="verdict ok">Pas de saut : les deux valeurs sont égales. f est continue en ' + tex(texNombre(x0, 0)) + '.</p>'
    else if (saut < 0.05) p += '<p class="verdict neutre">Le saut vaut ' + tex('\\approx ' + texNombre(saut, 3)) + ' : il a presque disparu. Une valeur exacte de ' + tex('a') + ' le supprime.</p>'
    else p += '<p class="verdict ko">Saut de ' + tex(texNombre(saut, 2)) + ' : f n’est pas continue en ' + tex(texNombre(x0, 0)) + '.</p>'
    p += '<p><span class="c-plan">L’équation</span> : ' + tex(F.texEquation) + '. ' + F.bilan + '</p>'
    if (F.solutions.length) {
      p += '<div class="solutions">' + F.solutions.map(function (s) {
        return '<button class="btn" type="button" data-a="' + s.v + '">Prendre ' + tex('a=' + s.tex) + '</button>'
      }).join('') + '</div>'
    }
    sh.getElementById('pan').innerHTML = p
    insecables(sh)
  }
}

if (!customElements.get('recoller-morceaux-widget')) customElements.define('recoller-morceaux-widget', RecollerMorceauxWidget)
