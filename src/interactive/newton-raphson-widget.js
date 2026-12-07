/* ================================================================
 * <newton-raphson-widget> — atelier « La méthode de Newton-Raphson »
 * (5e (6h), « Dérivées et applications », point 13 « Approximation affine
 * et méthode de Newton-Raphson » ; manuel : exercice 20, fig. 64).
 * On choisit x₁ (curseur au vingtième, − / +, clavier, ou toucher la
 * figure). « Étape suivante » trace la tangente en (xᵢ ; f(xᵢ)), le point
 * où elle coupe l'axe des x, xᵢ₊₁ = xᵢ − f(xᵢ) ⁄ f′(xᵢ), et la verticale
 * qui remonte jusqu'à la courbe. Tableau i, xᵢ, f(xᵢ), f′(xᵢ), xᵢ₊₁ à
 * 8 décimales. Arrêt quand deux valeurs successives ont les mêmes quatre
 * premières décimales ; comparaison avec la dichotomie (14 étapes sur un
 * intervalle de longueur 1 pour descendre sous 10⁻⁴). Loupe ×1 ⁄ ×10 ⁄
 * ×100 : fenêtres FIXES par fonction (×10 et ×100 centrées sur le zéro),
 * jamais recalculées depuis les étapes.
 * Fonctions : x³ − 2x − 5 depuis 3 (exercice 20 a : 2,36 ; 2,12719678 ;
 * 2,09513604 ; 2,09455167 ; 2,09455148), x³ − x − 1 depuis 2, x − cos x
 * depuis 1 (radians), x³ − 2x + 2 depuis 0 (0 → 1 → 0 : la méthode tourne
 * en rond). Formule du cours : xᵢ₊₁ = xᵢ − f(xᵢ) ⁄ f′(xᵢ) (le manuel écrit
 * f′ ⁄ f dans l'énoncé de l'exercice 20 : erreur non reprise).
 * Web Component (Shadow DOM).
 * ================================================================ */
import { styleKatex, tex, txtNombre, svgEl } from './katex-shadow.js'
import { CSS_LIMITES, repere, courbe, texte, curseur, choix, texGrand, rel } from './limites-commun.js'
import { CSS_FORMELLES } from './limites-formelles-commun.js'
import { txtFixe } from './variables-aleatoires-commun.js'
import { insecables } from './nombres-reels-suites-commun.js'

var L = 400, HT = 330, MB = 40
var ETAPES_MAX = 12
var LOUPES = [1, 10, 100]

var FONCTIONS = [
  {
    id: 'ex20', bouton: 'x^3-2x-5', tex: 'f(x)=x^3-2x-5', texD: 'f\'(x)=3x^2-2', aria: 'x cube moins 2 x moins 5',
    f: function (x) { return x * x * x - 2 * x - 5 }, d: function (x) { return 3 * x * x - 2 },
    x1: 3, r: 2.0945514815423265, dicho: [2, 3],
    fen: { x0: 0.8, x1: 3.4, y0: -8, y1: 26, gx: [1, 1.5, 2, 2.5, 3], gy: [-5, 5, 10, 15, 20, 25] },
  },
  {
    id: 'b1', bouton: 'x^3-x-1', tex: 'f(x)=x^3-x-1', texD: 'f\'(x)=3x^2-1', aria: 'x cube moins x moins 1',
    f: function (x) { return x * x * x - x - 1 }, d: function (x) { return 3 * x * x - 1 },
    x1: 2, r: 1.324717957244746, dicho: [1, 2],
    fen: { x0: -0.6, x1: 2.4, y0: -3, y1: 12, gx: [0.5, 1, 1.5, 2], gy: [-2, 2, 4, 6, 8, 10] },
  },
  {
    id: 'cos', bouton: 'x-\\cos x', tex: 'f(x)=x-\\cos x', texD: 'f\'(x)=1+\\sin x', aria: 'x moins cosinus x', radians: true,
    f: function (x) { return x - Math.cos(x) }, d: function (x) { return 1 + Math.sin(x) },
    x1: 1, r: 0.7390851332151607, dicho: [0, 1],
    fen: { x0: -1, x1: 2.6, y0: -2, y1: 3.6, gx: [-0.5, 0.5, 1, 1.5, 2, 2.5], gy: [-1, 1, 2, 3] },
  },
  {
    id: 'cycle', bouton: 'x^3-2x+2', tex: 'f(x)=x^3-2x+2', texD: 'f\'(x)=3x^2-2', aria: 'x cube moins 2 x plus 2',
    f: function (x) { return x * x * x - 2 * x + 2 }, d: function (x) { return 3 * x * x - 2 },
    x1: 0, r: -1.7692923542386314, dicho: [-2, -1],
    fen: { x0: -2.6, x1: 2.2, y0: -9, y1: 8, gx: [-2, -1, 1, 2], gy: [-8, -4, 4, 8] },
  },
]

var IND = '₀₁₂₃₄₅₆₇₈₉'
function indice(n) { return String(n).split('').map(function (c) { return IND.charAt(+c) }).join('') }
function tronc4(v) { return Math.floor(v * 1e4 + 1e-9) / 1e4 }
function txt8(v) { return Math.abs(v) >= 1e6 ? txtNombre(v, 0) : txtFixe(v, 8) }

/** Itérations de Newton depuis x₁. Chaque pas : { x, fx, dfx, suivant } ; `fin` dit pourquoi on s'arrête. */
function iterer(F, x1, n) {
  var pas = [], x = x1, fin = null
  for (var k = 0; k < n; k++) {
    var fx = F.f(x), dfx = F.d(x)
    if (Math.abs(dfx) < 1e-12) { fin = 'horizontale'; break }
    var s = x - fx / dfx
    pas.push({ x: x, fx: fx, dfx: dfx, suivant: s })
    if (!isFinite(s) || Math.abs(s) > 1e6) { fin = 'loin'; break }
    if (pas.length >= 2 && Math.abs(s - pas[pas.length - 2].x) < 1e-9 && Math.abs(s - x) > 1e-6) { fin = 'cycle'; break }
    x = s
  }
  return { pas: pas, fin: fin }
}

var T = document.createElement('template')
T.innerHTML =
  '<style>' + CSS_LIMITES + CSS_FORMELLES +
  // les boîtes invisibles d'une fraction KaTeX débordent vers le haut : elles volaient l'appui sur les boutons au-dessus
  '.katex{pointer-events:none;}' +
  '.courbe-f{fill:none;stroke:var(--ink,#182430);stroke-width:2.4;stroke-linejoin:round;}' +
  '.tangente{stroke:var(--accent,#b65c1f);stroke-width:2.2;fill:none;}' +
  '.tangente.ancienne{stroke-width:1.4;opacity:0.4;}' +
  '.remonte{stroke:var(--sky,#2f6fb0);stroke-width:1.6;stroke-dasharray:4 3;}' +
  '.pt-courbe{fill:var(--accent,#b65c1f);stroke:var(--surface,#fff);stroke-width:1.5;}' +
  '.pt-axe{fill:var(--sky,#2f6fb0);stroke:var(--surface,#fff);stroke-width:1.5;}' +
  '.pt-depart{fill:var(--plan,#6b4fa0);stroke:var(--surface,#fff);stroke-width:1.5;}' +
  '.legende i.lf{border-top:3px solid var(--ink,#182430);}' +
  '.legende i.ltan{border-top-color:var(--accent,#b65c1f);}' +
  '.legende i.lrem{border-top:2px dashed var(--sky,#2f6fb0);}' +
  'table.tab td{text-align:right;}table.tab td:first-child{text-align:center;}' +
  'table.tab tr.derniere td{background:var(--accent-soft,#f4e3d1);}' +
  '.tab-zone table.tab{margin:0 auto 8px;}' +
  '</style>' +
  '<p class="consigne">Choisis x₁, puis appuie sur « Étape suivante » : la tangente coupe l’axe des x un peu plus près du zéro.</p>' +
  '<p class="choix-titre">Choisis la fonction</p>' +
  '<div id="choix-f"></div>' +
  '<p class="formule" id="expr"></p>' +
  '<div class="figure"><svg id="svg" class="glisser" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Méthode de Newton-Raphson"></svg></div>' +
  '<div class="legende"><span><i class="lf"></i>courbe de f</span><span><i class="ltan"></i>tangente</span><span><i class="lrem"></i>on remonte à la courbe</span></div>' +
  '<div class="reglages" id="reglages"></div>' +
  '<div class="rangee">' +
  '<button class="btn" type="button" id="suivante">Étape suivante</button>' +
  '<button class="btn" type="button" id="recommencer">Recommencer</button>' +
  '</div>' +
  '<p class="choix-titre">Loupe</p>' +
  '<div id="choix-loupe"></div>' +
  '<div class="panneau" id="pan" aria-live="polite"></div>' +
  '<div class="tab-zone defile" id="tab"></div>'

class NewtonRaphsonWidget extends HTMLElement {
  constructor() {
    super()
    var sh = this.attachShadow({ mode: 'open' })
    sh.appendChild(styleKatex())
    sh.appendChild(T.content.cloneNode(true))
    this._sh = sh
    this._i = 0
    this._x1 = FONCTIONS[0].x1
    this._k = 0
    this._loupe = 1
  }

  connectedCallback() {
    if (this._monte) return
    this._monte = true
    var self = this, sh = this._sh
    this._choixF = choix(sh.getElementById('choix-f'), FONCTIONS.map(function (F, i) { return { id: String(i), html: tex(F.bouton), aria: 'Fonction ' + F.aria } }), '0', function (id) {
      self._choisir(+id)
    }, 'Fonction')
    this._choixL = choix(sh.getElementById('choix-loupe'), LOUPES.map(function (k) { return { id: String(k), html: '×' + k, aria: 'Loupe fois ' + k } }), '1', function (id) {
      self._loupe = +id
      self._rendre()
    }, 'Loupe')
    this._curseur = this._creerCurseur(FONCTIONS[0])
    sh.getElementById('suivante').addEventListener('click', function () { self._k++; self._rendre() })
    sh.getElementById('recommencer').addEventListener('click', function () { self._k = 0; self._rendre() })
    // Toucher la figure (loupe ×1) : x₁ = l'abscisse touchée, au vingtième.
    var svg = sh.getElementById('svg'), prise = false
    function xDepuis(e) {
      var R = self._R
      if (!R || self._loupe !== 1) return null
      var r = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal
      if (!r.width) return null
      var xs = vb.x + (e.clientX - r.left) * vb.width / r.width
      var x = R.x0 + (xs - R.px(R.x0)) / (R.px(R.x1) - R.px(R.x0)) * (R.x1 - R.x0)
      var F = FONCTIONS[self._i]
      return Math.max(F.fen.x0, Math.min(F.fen.x1, Math.round(x * 20) / 20))
    }
    function poser(x) { if (x === null) return; if (Math.abs(x - self._x1) > 1e-9 || self._k) { self._x1 = x; self._k = 0; self._rendre() } }
    svg.addEventListener('pointerdown', function (e) {
      var x = xDepuis(e)
      if (x === null) return
      e.preventDefault()
      prise = true
      try { svg.setPointerCapture(e.pointerId) } catch (err) { /* rien */ }
      poser(x)
    })
    svg.addEventListener('pointermove', function (e) { if (!prise) return; e.preventDefault(); poser(xDepuis(e)) })
    function fin(e) { if (!prise) return; prise = false; try { svg.releasePointerCapture(e.pointerId) } catch (err) { /* rien */ } }
    svg.addEventListener('pointerup', fin)
    svg.addEventListener('pointercancel', fin)
    this._rendre()
  }

  _creerCurseur(F) {
    var self = this, reg = this._sh.getElementById('reglages')
    var c = curseur(reg, {
      min: F.fen.x0, max: F.fen.x1, pas: 0.05, valeur: this._x1, aria: 'Valeur de x indice 1', largeurNom: '84px',
      nom: function (v) { return tex('x_1=' + texGrand(v, 2)) },
      changer: function (v) { self._x1 = v; self._k = 0; self._rendre() },
    })
    c.ligne.querySelector('input').id = 'x1'
    if (this._curseur) reg.replaceChild(c.ligne, this._curseur.ligne)
    return c
  }

  _choisir(i) {
    var F = FONCTIONS[i]
    this._i = i
    this._x1 = F.x1
    this._k = 0
    this._loupe = 1
    this._choixL.choisir('1')
    this._curseur = this._creerCurseur(F)
    this._rendre()
  }

  _rendre() {
    var sh = this._sh, F = FONCTIONS[this._i], Lp = this._loupe
    var it = iterer(F, this._x1, ETAPES_MAX), k = Math.min(this._k, it.pas.length)
    this._k = k
    var faits = it.pas.slice(0, k)
    // les quatre premières décimales ne bougent plus ?
    var stable = -1
    for (var j = 0; j < faits.length; j++) if (tronc4(faits[j].x) === tronc4(faits[j].suivant) && Math.abs(faits[j].suivant - F.r) < 1e-3) { stable = j; break }
    var fini = stable >= 0 || k >= it.pas.length
    this._curseur.fixer(this._x1)
    this._curseur.ligne.querySelector('input').setAttribute('aria-valuetext', 'x indice 1 égale ' + txtNombre(this._x1, 2))
    sh.getElementById('expr').innerHTML = tex(F.tex) + ' ; ' + tex(F.texD) + (F.radians ? ' (en radians)' : '')
    sh.getElementById('suivante').disabled = fini
    sh.getElementById('recommencer').disabled = k === 0

    // ---------- Figure : fenêtre FIXE (fonction, loupe) ----------
    var W = F.fen, x0, x1, y0, y1
    if (Lp === 1) { x0 = W.x0; x1 = W.x1; y0 = W.y0; y1 = W.y1 }
    else {
      var dx = (W.x1 - W.x0) / Lp, dy = (W.y1 - W.y0) / Lp
      x0 = F.r - dx / 2; x1 = F.r + dx / 2; y0 = -dy / 2; y1 = dy / 2
    }
    var R = repere(sh.getElementById('svg'), { x0: x0, x1: x1, y0: y0, y1: y1, L: L, H: HT, mb: MB, gx: Lp === 1 ? W.gx : [], gy: Lp === 1 ? W.gy : [], grille: Lp === 1, fx: function () { return '' } })
    this._R = R
    if (Lp === 1) W.gx.forEach(function (v) { texte(R.svg, R.px(v), HT - 10, txtNombre(v, 1), 'tick-label', 'middle') })
    else {
      texte(R.svg, R.px(x0), HT - 10, txtNombre(x0, 4), 'tick-label', 'start')
      texte(R.svg, R.px(x1), HT - 10, txtNombre(x1, 4), 'tick-label', 'end')
    }
    courbe(R, F.f, x0, x1, 'courbe-f')
    var lg = 6 * (W.x1 - W.x0 + W.y1 - W.y0)
    var noms = []
    faits.forEach(function (P, j) {
      var n = Math.sqrt(1 + P.dfx * P.dfx), ux = 1 / n, uy = P.dfx / n
      R.zone.appendChild(svgEl('line', { x1: R.px(P.x - lg * ux), y1: R.py(P.fx - lg * uy), x2: R.px(P.x + lg * ux), y2: R.py(P.fx + lg * uy), class: 'tangente' + (j < faits.length - 1 ? ' ancienne' : '') }))
      var fs = F.f(P.suivant)
      R.zone.appendChild(svgEl('line', { x1: R.px(P.suivant), x2: R.px(P.suivant), y1: R.py(0), y2: R.py(Math.max(y0 - 1, Math.min(y1 + 1, fs))), class: 'remonte' }))
      R.zone.appendChild(svgEl('circle', { cx: R.px(P.x), cy: R.py(P.fx), r: 4.5, class: j === 0 ? 'pt-depart' : 'pt-courbe' }))
      R.zone.appendChild(svgEl('circle', { cx: R.px(P.suivant), cy: R.py(0), r: 4.5, class: 'pt-axe' }))
      noms.push({ x: P.suivant, y: fs, n: j + 2 })
    })
    // point de départ (toujours visible), avec sa verticale
    var f1 = F.f(this._x1)
    R.zone.appendChild(svgEl('line', { x1: R.px(this._x1), x2: R.px(this._x1), y1: R.py(0), y2: R.py(Math.max(y0 - 1, Math.min(y1 + 1, f1))), class: 'remonte' }))
    R.zone.appendChild(svgEl('circle', { cx: R.px(this._x1), cy: R.py(f1), r: 5, class: 'pt-depart' }))
    noms.unshift({ x: this._x1, y: f1, n: 1 })
    // noms x₁, x₂… le long de l'axe, du côté opposé à la courbe ; le plus récent d'abord, sans chevauchement ;
    // deux valeurs égales (la méthode tourne en rond) partagent un nom : « x₁ = x₃ »
    var groupes = []
    noms.forEach(function (q) {
      var g = groupes.filter(function (G) { return Math.abs(G.x - q.x) < 1e-9 })[0]
      if (g) { g.n.push(q.n); g.dernier = q.n } else groupes.push({ x: q.x, y: q.y, n: [q.n], dernier: q.n })
    })
    groupes.sort(function (u, v) { return v.dernier - u.dernier })
    var poses = [], X0 = R.px(0)
    groupes.forEach(function (G) {
      if (G.x < x0 || G.x > x1) return
      var X = R.px(G.x), dessous = G.y > 0, Y = R.py(0) + (dessous ? 17 : -8)
      if (poses.some(function (p) { return p.d === dessous && Math.abs(p.X - X) < 24 + 8 * (G.n.length - 1) })) return
      poses.push({ X: X, d: dessous })
      var t = G.n.map(function (n) { return 'x' + indice(n) }).join(' = ')
      var pres = dessous && x0 < 0 && x1 > 0 && Math.abs(X - X0) < 16
      texte(R.svg, pres ? X0 + 3 : X, Y, t, 'etiq etiq-gras' + (G.n[0] === 1 ? ' etiq-plan' : ''), pres ? 'start' : 'middle')
    })
    texte(R.svg, L - 18, HT - 25, 'loupe ×' + Lp, 'etiq', 'end') // dans la marge du bas, au-dessus des graduations
    R.svg.setAttribute('aria-label', 'Courbe de f de x égale ' + F.aria + '. Départ x indice 1 égale ' + txtNombre(this._x1, 2) + '. ' + k + ' étape' + (k > 1 ? 's' : '') + ' faite' + (k > 1 ? 's' : '') + '. Loupe fois ' + Lp + '.')

    // ---------- Panneau ----------
    var p = '<p class="titre-panneau">La formule</p>'
    p += '<p>La tangente en ' + tex('(x_i\\,;f(x_i))') + ' a pour équation ' + tex('y=f(x_i)+f\'(x_i)\\,(x-x_i)') + '. Elle coupe l’axe des x quand ' + tex('y=0') + ' :</p>'
    p += '<p class="formule">' + tex('x_{i+1}=x_i-\\dfrac{f(x_i)}{f\'(x_i)}') + '</p>'
    if (k === 0) {
      if (it.fin === 'horizontale' && it.pas.length === 0) p += '<p class="verdict ko">En ' + tex('x_1') + ', la tangente est horizontale : elle ne coupe pas l’axe. Choisis un autre ' + tex('x_1') + '.</p>'
      else p += '<p class="verdict neutre">Appuie sur « Étape suivante » pour calculer ' + tex('x_2') + '.</p>'
    } else {
      var D = faits[k - 1], ni = k + 1
      p += '<p>Étape ' + k + ' : ' + tex('x_{' + ni + '}=' + texGrand(D.x, 8) + '-\\dfrac{' + texGrand(D.fx, 8) + '}{' + texGrand(D.dfx, 8) + '}' + rel(D.suivant, 8) + texGrand(D.suivant, 8)) + '</p>'
      if (D.suivant < x0 || D.suivant > x1) p += '<p class="note">' + tex('x_{' + ni + '}') + ' est hors de la fenêtre' + (Math.abs(D.dfx) < 1 ? ' : la tangente était presque horizontale.' : '.') + (Lp > 1 ? ' Reviens à la loupe ×1.' : '') + '</p>'
      if (stable >= 0) {
        var A = faits[stable]
        p += '<p class="verdict ok">' + tex('x_{' + (stable + 1) + '}') + ' et ' + tex('x_{' + (stable + 2) + '}') + ' ont les mêmes quatre premières décimales : ' + tex(texGrand(tronc4(A.suivant), 4) + '\\ldots') + '. Le zéro de ' + tex('f') + ' vaut environ ' + tex(texGrand(tronc4(A.suivant), 4)) + '.</p>'
        var nd = Math.ceil(Math.log2((F.dicho[1] - F.dicho[0]) / 1e-4))
        p += '<p>Newton : <strong>' + (stable + 1) + ' étape' + (stable ? 's' : '') + '</strong>. La dichotomie sur ' + tex('[' + texGrand(F.dicho[0], 0) + '\\,;' + texGrand(F.dicho[1], 0) + ']') + ' en demande <strong>' + nd + '</strong> pour un intervalle de longueur inférieure à ' + tex('0{,}0001') + ' (' + tex('\\dfrac{1}{2^{' + nd + '}}\\approx 0{,}00006') + ').</p>'
      } else if (it.fin === 'cycle' && k >= it.pas.length) {
        p += '<p class="verdict ko">La méthode tourne en rond : ' + tex('x_{' + (k + 1) + '}=x_{' + (k - 1) + '}') + '. Depuis ce départ, elle ne trouve jamais le zéro. Choisis un autre ' + tex('x_1') + '.</p>'
      } else if ((it.fin === 'horizontale' || it.fin === 'loin') && k >= it.pas.length) {
        p += '<p class="verdict ko">' + (it.fin === 'loin' ? 'Les valeurs partent très loin' : 'La tangente suivante est horizontale') + ' : la méthode échoue depuis ce départ. Choisis un autre ' + tex('x_1') + '.</p>'
      } else if (k >= it.pas.length) {
        p += '<p class="verdict neutre">' + ETAPES_MAX + ' étapes, sans quatre décimales stables : choisis un autre ' + tex('x_1') + '.</p>'
      }
    }
    sh.getElementById('pan').innerHTML = p

    // ---------- Tableau ----------
    if (k === 0) { sh.getElementById('tab').innerHTML = ''; insecables(sh); return }
    var t = '<table class="tab"><thead><tr><th>' + tex('i') + '</th><th>' + tex('x_i') + '</th><th>' + tex('f(x_i)') + '</th><th>' + tex('f\'(x_i)') + '</th><th>' + tex('x_{i+1}') + '</th></tr></thead><tbody>'
    faits.forEach(function (P, j) {
      t += '<tr' + (j === k - 1 ? ' class="derniere"' : '') + '><td>' + (j + 1) + '</td><td>' + txt8(P.x) + '</td><td>' + txt8(P.fx) + '</td><td>' + txt8(P.dfx) + '</td><td>' + txt8(P.suivant) + '</td></tr>'
    })
    t += '</tbody></table>'
    sh.getElementById('tab').innerHTML = t
    insecables(sh)
  }
}

if (!customElements.get('newton-raphson-widget')) customElements.define('newton-raphson-widget', NewtonRaphsonWidget)
