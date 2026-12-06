/* ================================================================
 * <dichotomie-bolzano-widget> — atelier « La dichotomie »
 * (5e (6h), « Continuité », point 5 ; manuel : exploration 3, exercice 8).
 * Nom propre : `dichotomie-widget` existe déjà (5e (4h), « Dérivées et
 * applications », autre fonction, sans Bolzano).
 * Bolzano d'abord : f(a), f(b) et le signe de leur produit. Puis, à
 * chaque « Étape suivante », le milieu m, le signe de f(m) et la moitié
 * gardée (bande verte qui se resserre), dans un tableau des étapes ; la
 * longueur est divisée par 2. Arrêt quand la longueur passe sous 10⁻⁴ ;
 * la valeur approchée est donnée quand les deux bornes ont le même
 * arrondi au dix-millième. Fonctions : x⁵ + x³ + 1 sur [−1 ; 0]
 * (c ≈ −0,8376, exploration 3), cos x − x sur [0 ; 1] (c ≈ 0,7391),
 * x⁷ + x⁴ + 3 sur [−2 ; 1] (c ≈ −1,2824), et (x² + 1) + ∛(x²) sur
 * [−1 ; 1] : f(−1) · f(1) > 0, et f ≥ 1 — aucune racine, dichotomie
 * impossible (exercice 8 d). Loupe ×1 ⁄ ×10 ⁄ ×100 : fenêtres FIXES par
 * fonction (centrées sur le zéro), jamais recalculées depuis les étapes.
 * Web Component (Shadow DOM).
 * ================================================================ */
import { styleKatex, tex, texNombre, svgEl } from './katex-shadow.js'
import { CSS_LIMITES, repere, courbe, texte, choix } from './limites-commun.js'
import { CSS_FORMELLES } from './limites-formelles-commun.js'
import { insecables } from './nombres-reels-suites-commun.js'

var ETAPES_MAX = 20
var LOUPES = [1, 10, 100]

var FONCTIONS = [
  {
    id: 'x5', bouton: 'x^5+x^3+1', tex: 'f(x)=x^5+x^3+1',
    f: function (x) { return Math.pow(x, 5) + Math.pow(x, 3) + 1 },
    a: -1, b: 0, c: -0.8376197748, fen: { x0: -1.3, x1: 0.4, y0: -2.5, y1: 2.5, gx: [-1, -0.5], gy: [-2, -1, 1, 2] },
  },
  {
    id: 'cos', bouton: '\\cos x - x', tex: 'f(x)=\\cos x-x', radians: true,
    f: function (x) { return Math.cos(x) - x },
    a: 0, b: 1, c: 0.7390851332, fen: { x0: -0.3, x1: 1.4, y0: -1, y1: 1.4, gx: [0.5, 1], gy: [-0.5, 0.5, 1] },
  },
  {
    id: 'x7', bouton: 'x^7+x^4+3', tex: 'f(x)=x^7+x^4+3',
    f: function (x) { return Math.pow(x, 7) + Math.pow(x, 4) + 3 },
    a: -2, b: 1, c: -1.2824326108, fen: { x0: -2.2, x1: 1.3, y0: -20, y1: 10, gx: [-2, -1, 1], gy: [-15, -10, -5, 5] },
  },
  {
    id: 'aucune', bouton: '(x^2+1)+\\sqrt[3]{x^2}', tex: 'f(x)=(x^2+1)+\\sqrt[3]{x^2}', impossible: true,
    f: function (x) { return x * x + 1 + Math.cbrt(x * x) },
    a: -1, b: 1, c: 0, fen: { x0: -2, x1: 2, y0: -1, y1: 5, gx: [-1, 1], gy: [1, 2, 3, 4] },
  },
]

/** Nombre pour KaTeX avec au plus d décimales : « = » s'il est exact, « ≈ » sinon. */
function egal(v, d) {
  var f = Math.pow(10, d)
  return (Math.abs(v * f - Math.round(v * f)) < 1e-6 ? '=' : '\\approx ') + texNombre(v, d)
}
function nombre(v, d) {
  var f = Math.pow(10, d)
  return (Math.abs(v * f - Math.round(v * f)) < 1e-6 ? '' : '\\approx ') + texNombre(v, d)
}
function signe(v) { return v > 0 ? '+' : v < 0 ? '-' : '0' }
function arrondi4(v) { return Math.round(v * 1e4) / 1e4 }

/** Les étapes de la dichotomie à partir de [a ; b]. */
function etapes(F) {
  var a = F.a, b = F.b, fa = F.f(a), liste = []
  for (var k = 0; k < ETAPES_MAX; k++) {
    var m = (a + b) / 2, fm = F.f(m)
    var garde = fa * fm < 0 ? 'gauche' : 'droite'
    if (fm === 0) garde = 'zero'
    var na = garde === 'gauche' ? a : m, nb = garde === 'gauche' ? m : b
    if (garde === 'zero') { na = m; nb = m }
    liste.push({ a: a, b: b, m: m, fm: fm, garde: garde, na: na, nb: nb })
    if (garde === 'zero') break
    if (garde === 'droite') fa = fm
    a = na; b = nb
  }
  return liste
}

var T = document.createElement('template')
T.innerHTML =
  '<style>' + CSS_LIMITES + CSS_FORMELLES +
  '.bande-garde{fill:var(--good,#2f7a4f);fill-opacity:0.16;}' +
  '.borne{stroke:var(--good,#2f7a4f);stroke-width:1.6;stroke-dasharray:5 3;}' +
  '.milieu{stroke:var(--plan,#6b4fa0);stroke-width:1.4;stroke-dasharray:3 3;}' +
  '.pt-m{fill:var(--plan,#6b4fa0);stroke:var(--surface,#fff);stroke-width:1.5;}' +
  '.pt-plus{fill:var(--good,#2f7a4f);stroke:var(--surface,#fff);stroke-width:1.5;}' +
  '.pt-moins{fill:var(--bad,#b23a3a);stroke:var(--surface,#fff);stroke-width:1.5;}' +
  'table.tab td.plus{color:var(--good,#2f7a4f);font-weight:700;}' +
  'table.tab td.moins{color:var(--bad,#b23a3a);font-weight:700;}' +
  'table.tab tr.derniere td{background:var(--accent-soft,#f4e3d1);}' +
  '.legende i.lgarde{border-top:9px solid var(--good,#2f7a4f);opacity:0.35;}' +
  '.legende i.lm{width:12px;height:12px;border:0;border-radius:50%;background:var(--plan,#6b4fa0);}' +
  '</style>' +
  '<p class="choix-titre">Choisis la fonction</p>' +
  '<div id="choix-f"></div>' +
  '<p class="formule" id="expr"></p>' +
  '<div class="figure"><svg id="svg" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Dichotomie"></svg></div>' +
  '<div class="legende"><span><i></i>courbe de f</span><span><i class="lgarde"></i>intervalle gardé</span><span><i class="lm"></i>milieu m</span></div>' +
  '<div class="rangee" id="actions">' +
  '<button class="btn" type="button" id="suivante">Étape suivante</button>' +
  '<button class="btn" type="button" id="cinq">Encore 5 étapes</button>' +
  '<button class="btn" type="button" id="zero">Recommencer</button>' +
  '</div>' +
  '<p class="choix-titre">Loupe</p>' +
  '<div id="choix-loupe"></div>' +
  '<div class="panneau" id="pan" aria-live="polite"></div>' +
  '<div class="tab-zone" id="tab"></div>'

class DichotomieBolzanoWidget extends HTMLElement {
  constructor() {
    super()
    var sh = this.attachShadow({ mode: 'open' })
    sh.appendChild(styleKatex())
    sh.appendChild(T.content.cloneNode(true))
    this._sh = sh
    this._i = 0
    this._k = 0
    this._loupe = 1
    this._etapes = etapes(FONCTIONS[0])
  }

  connectedCallback() {
    if (this._monte) return
    this._monte = true
    var self = this, sh = this._sh
    choix(sh.getElementById('choix-f'), FONCTIONS.map(function (F, i) { return { id: String(i), html: tex(F.bouton), aria: 'Fonction ' + (i + 1) } }), '0', function (id) {
      self._i = +id
      self._k = 0
      self._etapes = etapes(FONCTIONS[self._i])
      self._loupe = 1
      self._loupes.choisir('1')
      self._rendre()
    }, 'Fonction')
    this._loupes = choix(sh.getElementById('choix-loupe'), LOUPES.map(function (k) { return { id: String(k), html: '×' + k, aria: 'Loupe fois ' + k } }), '1', function (id) {
      self._loupe = +id
      self._rendre()
    }, 'Loupe')
    sh.getElementById('suivante').addEventListener('click', function () { self._avancer(1) })
    sh.getElementById('cinq').addEventListener('click', function () { self._avancer(5) })
    sh.getElementById('zero').addEventListener('click', function () { self._k = 0; self._rendre() })
    this._rendre()
  }

  _avancer(n) {
    this._k = Math.min(this._etapes.length, this._k + n)
    this._rendre()
  }

  _rendre() {
    var sh = this._sh, F = FONCTIONS[this._i], k = this._k, L = this._loupe
    var possible = !F.impossible
    sh.getElementById('expr').innerHTML = tex(F.tex) + (F.radians ? ' (en radians)' : '')
    sh.getElementById('suivante').disabled = !possible || k >= this._etapes.length
    sh.getElementById('cinq').disabled = !possible || k >= this._etapes.length
    sh.getElementById('zero').disabled = k === 0

    // ---------- Fenêtre FIXE (fonction, loupe) ----------
    var W = F.fen, cx = possible ? F.c : (W.x0 + W.x1) / 2
    var dx = (W.x1 - W.x0) / L, dy = (W.y1 - W.y0) / L
    var x0 = L === 1 ? W.x0 : cx - dx / 2, x1 = L === 1 ? W.x1 : cx + dx / 2
    var y0 = L === 1 ? W.y0 : -dy / 2, y1 = L === 1 ? W.y1 : dy / 2
    var R = repere(sh.getElementById('svg'), { x0: x0, x1: x1, y0: y0, y1: y1, L: 420, H: 300, gx: L === 1 ? W.gx : [], gy: L === 1 ? W.gy : [], grille: L === 1 })

    // intervalle courant
    var a = F.a, b = F.b
    if (k > 0) { var E = this._etapes[k - 1]; a = E.na; b = E.nb }
    if (possible) {
      var ga = Math.max(x0, a), gb = Math.min(x1, b)
      if (gb > ga) R.zone.appendChild(svgEl('rect', { x: R.px(ga), y: R.py(y1), width: Math.max(1.5, R.px(gb) - R.px(ga)), height: R.py(y0) - R.py(y1), class: 'bande-garde' }))
      ;[a, b].forEach(function (v) { if (v >= x0 && v <= x1) R.zone.appendChild(svgEl('line', { x1: R.px(v), x2: R.px(v), y1: R.py(y0), y2: R.py(y1), class: 'borne' })) })
    }
    courbe(R, F.f, x0, x1, 'courbe')
    // valeurs aux bornes de départ (marquées par leur signe)
    var self = this
    ;[F.a, F.b].forEach(function (v) {
      var y = F.f(v)
      if (v >= x0 && v <= x1 && y >= y0 && y <= y1) R.zone.appendChild(svgEl('circle', { cx: R.px(v), cy: R.py(y), r: 5, class: y > 0 ? 'pt-plus' : 'pt-moins' }))
    })
    if (k > 0) {
      var D = self._etapes[k - 1]
      if (D.m >= x0 && D.m <= x1) {
        R.zone.appendChild(svgEl('line', { x1: R.px(D.m), x2: R.px(D.m), y1: R.py(0), y2: R.py(Math.max(y0, Math.min(y1, D.fm))), class: 'milieu' }))
        if (D.fm >= y0 && D.fm <= y1) R.zone.appendChild(svgEl('circle', { cx: R.px(D.m), cy: R.py(D.fm), r: 5.5, class: 'pt-m' }))
      }
    }
    // étiquettes a et b de l'intervalle gardé (texte simple, au-dessus de l'axe)
    if (possible) {
      var ya = R.py(0) - 8
      if (a >= x0 && a <= x1) texte(R.svg, R.px(a) - 4, ya, 'a', 'etiq etiq-ok etiq-gras', 'end')
      if (b >= x0 && b <= x1) texte(R.svg, R.px(b) + 4, ya, 'b', 'etiq etiq-ok etiq-gras', 'start')
    }
    texte(R.svg, R.px(x1) - 4, R.py(y1) + 14, L === 1 ? 'loupe ×1' : 'loupe ×' + L, 'etiq', 'end')
    R.svg.setAttribute('aria-label', 'Dichotomie, étape ' + k + ', intervalle de ' + texNombre(a, 5).replace('{,}', ',') + ' à ' + texNombre(b, 5).replace('{,}', ','))

    // ---------- Panneau ----------
    var fa = F.f(F.a), fb = F.f(F.b), p = ''
    p += '<p><span class="c-acc">Bolzano</span> : ' + tex('f(' + texNombre(F.a, 0) + ')' + egal(fa, 4)) + ' et ' + tex('f(' + texNombre(F.b, 0) + ')' + egal(fb, 4)) + '.</p>'
    if (!possible) {
      p += '<p class="verdict ko">' + tex('f(-1)\\cdot f(1)>0') + ' : on ne peut pas commencer. Et ici, ' + tex('x^2+1\\geq 1') + ' et ' + tex('\\sqrt[3]{x^2}\\geq 0') + ' : ' + tex('f(x)\\geq 1') + ' pour tout ' + tex('x') + '. La fonction n’a aucune racine.</p>'
      sh.getElementById('pan').innerHTML = p
      sh.getElementById('tab').innerHTML = ''
      insecables(sh)
      return
    }
    p += '<p>Les signes sont contraires et ' + tex('f') + ' est continue sur ' + tex('[' + texNombre(F.a, 0) + '\\,;' + texNombre(F.b, 0) + ']') + ' : il y a un zéro ' + tex('c') + ' entre les deux.</p>'
    var long = b - a
    if (k === 0) {
      p += '<p class="verdict neutre">Appuie sur « Étape suivante » : on coupe l’intervalle en deux.</p>'
    } else {
      var D2 = this._etapes[k - 1]
      p += '<p>Étape ' + k + ' : ' + tex('m' + egal(D2.m, 6)) + ', ' + tex('f(m)' + egal(D2.fm, 5)) + ' (signe ' + tex(signe(D2.fm)) + '). '
      p += D2.garde === 'zero' ? 'Zéro trouvé exactement.' : 'Le signe change dans la moitié ' + (D2.garde === 'gauche' ? 'de gauche' : 'de droite') + ' : on la garde.'
      p += '</p>'
      p += '<p>Longueur de l’intervalle : ' + tex('\\dfrac{' + texNombre(F.b - F.a, 0) + '}{2^{' + k + '}}' + egal(long, 6)) + '.</p>'
      if (long < 1e-4) {
        var ra = arrondi4(a), rb = arrondi4(b)
        if (ra === rb) p += '<p class="verdict ok">Longueur plus petite que ' + tex('10^{-4}') + ' : ' + tex(texNombre(a, 6) + '<c<' + texNombre(b, 6)) + '. Donc ' + tex('c\\approx ' + texNombre(ra, 4)) + ', à un dix-millième près.</p>'
        else p += '<p class="verdict neutre">Longueur plus petite que ' + tex('10^{-4}') + ', mais les deux bornes n’ont pas le même arrondi au dix-millième. Fais encore une étape.</p>'
      } else {
        var reste = Math.ceil(Math.log2((F.b - F.a) / 1e-4)) - k
        p += '<p class="note">Encore ' + reste + ' étape' + (reste > 1 ? 's' : '') + ' pour une longueur plus petite que ' + tex('10^{-4}') + '.</p>'
      }
    }
    sh.getElementById('pan').innerHTML = p

    // ---------- Tableau des étapes ----------
    if (k === 0) { sh.getElementById('tab').innerHTML = ''; insecables(sh); return }
    var t = '<table class="tab"><thead><tr><th>Étape</th><th>Milieu m</th><th>Signe de f(m)</th><th>On garde</th></tr></thead><tbody>'
    for (var j = 0; j < k; j++) {
      var S = this._etapes[j], s = signe(S.fm)
      t += '<tr' + (j === k - 1 ? ' class="derniere"' : '') + '><td>' + (j + 1) + '</td><td>' + tex(nombre(S.m, 6)) + '</td><td class="' + (s === '+' ? 'plus' : 'moins') + '">' + tex(s) + '</td><td>' +
        tex('[' + nombre(S.na, 6) + '\\,;' + nombre(S.nb, 6) + ']') + '</td></tr>'
    }
    t += '</tbody></table>'
    sh.getElementById('tab').innerHTML = t
    insecables(sh)
  }
}

if (!customElements.get('dichotomie-bolzano-widget')) customElements.define('dichotomie-bolzano-widget', DichotomieBolzanoWidget)
