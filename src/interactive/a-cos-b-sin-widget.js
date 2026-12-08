/* ================================================================
 * <a-cos-b-sin-widget> — atelier « Deux courbes, une seule sinusoïde »
 * (5e (6h), « Équations et inéquations trigonométriques », point 6
 * « L'équation a·cos x + b·sin x = c » ; manuel : exploration 5,
 * synthèse 10, fig. 15).
 * Curseurs a, b (pas 0,5, − / +, clavier) et c (pas 0,1). Figure
 * principale (fenêtre FIXE x ∈ [−0,3 ; 2π + 0,3], y ∈ [−6,2 ; 6,2]) :
 * courbe de a cos x + b sin x (orange) et celle de r sin(x + θ)
 * (bleue, en tirets) superposées, droite y = c (violette) et ses
 * intersections sur [0 ; 2π[. Petite figure : le point (b ; a), sa
 * distance r = √(a² + b²) à l'origine et l'angle θ (cos θ = b ⁄ r,
 * sin θ = a ⁄ r). Message « pas de solution » quand |c| > r.
 * Exemples du cours (valeurs exactes) : cos x + √3 sin x = 1 ;
 * l'armoire 1,5 cos α + 2,5 sin α = 2,2 ; 2 sin x − 3 cos x = 3 ;
 * sin x + 2 cos x = 3√2 (aucune solution).
 * Figure principale seule dans sa <svg>, jetons clair ⁄ sombre, cibles
 * ≥ 44 px. Web Component (Shadow DOM).
 * ================================================================ */
import { styleKatex, tex, texEgalites, txtNombre, svgEl, defsFleche } from './katex-shadow.js'
import { CSS_LIMITES, repere, courbe, texte, curseur, droite, point } from './limites-commun.js'
import { CSS_FORMELLES } from './limites-formelles-commun.js'
import { insecables } from './nombres-reels-suites-commun.js'

var DPI = 2 * Math.PI
var S3 = Math.sqrt(3)

var PRESETS = [
  {
    id: 'cours', bouton: 'cos x + √3 sin x = 1', aria: 'cosinus x plus racine de 3 sinus x égale 1',
    a: 1, b: S3, c: 1, aTex: '1', bTex: '\\sqrt{3}', cTex: '1',
    rTex: '2', thetaTex: '\\dfrac{\\pi}{6}', solTex: ['0', '\\dfrac{2\\pi}{3}'],
  },
  {
    id: 'armoire', bouton: 'armoire', aria: 'armoire : 1,5 cosinus alpha plus 2,5 sinus alpha égale 2,2',
    a: 1.5, b: 2.5, c: 2.2, aTex: '1{,}5', bTex: '2{,}5', cTex: '2{,}2', lettre: '\\alpha',
    rTex: '\\sqrt{8{,}5}', thetaTex: null, solTex: null,
  },
  {
    id: 'b-negatif', bouton: '2 sin x − 3 cos x = 3', aria: '2 sinus x moins 3 cosinus x égale 3',
    a: -3, b: 2, c: 3, aTex: '-3', bTex: '2', cTex: '3',
    rTex: '\\sqrt{13}', thetaTex: null, solTex: null, solExacte: { 1: '\\pi' },
  },
  {
    id: 'aucune', bouton: 'sin x + 2 cos x = 3√2', aria: 'sinus x plus 2 cosinus x égale 3 racine de 2',
    a: 2, b: 1, c: 3 * Math.SQRT2, aTex: '2', bTex: '1', cTex: '3\\sqrt{2}',
    rTex: '\\sqrt{5}', thetaTex: null, solTex: null,
  },
]

function texNb(v) { return txtNombre(v, 2).replace('−', '-').replace(',', '{,}') }
function tex4(v) { return txtNombre(v, 4).replace('−', '-').replace(',', '{,}') }
function approx(v) { return Math.abs(v * 1e4 - Math.round(v * 1e4)) < 1e-7 ? '=' : '\\approx ' }
function ramener(x) { var r = x % DPI; if (r < 0) r += DPI; if (DPI - r < 1e-9) r = 0; return r }

/** a cos x + b sin x en LaTeX (coefficients déjà écrits), lettre x ou α. */
function texSomme(aT, bT, L) {
  var t1 = aT === '1' ? '' : aT === '-1' ? '-' : aT
  var t2 = bT === '1' ? '' : bT === '-1' ? '-' : bT
  if (aT === '0') return t2 + '\\sin ' + L
  if (bT === '0') return t1 + '\\cos ' + L
  var deux = t2.charAt(0) === '-' ? t2 : '+' + t2
  return t1 + '\\cos ' + L + deux + '\\sin ' + L
}

var T = document.createElement('template')
T.innerHTML =
  '<style>' + CSS_LIMITES + CSS_FORMELLES +
  '.katex{pointer-events:none;}' +
  '.courbe-r{fill:none;stroke:var(--sky,#2f6fb0);stroke-width:2.2;stroke-dasharray:8 6;}' +
  '.droite-c{stroke:var(--plan,#6b4fa0);stroke-width:2;}' +
  '.vec{stroke:var(--plan,#6b4fa0);stroke-width:2.6;}' +
  '.jambe{stroke:var(--ink-soft,#51626f);stroke-width:1.6;stroke-dasharray:5 3;}' +
  '.arc-t{fill:none;stroke:var(--good,#2f7a4f);stroke-width:2;}' +
  '.pt-v{fill:var(--plan,#6b4fa0);stroke:var(--surface,#fff);stroke-width:1.5;}' +
  '.legende i.lr{border-top:2px dashed var(--sky,#2f6fb0);}.legende i.lc{border-top:2px solid var(--plan,#6b4fa0);}' +
  '.petite{display:flex;justify-content:center;margin:0 0 10px;}' +
  '.petite svg{width:100%;max-width:230px;height:auto;display:block;background:var(--surface-2,#f7f9fb);border-radius:var(--radius,3px);}' +
  '</style>' +
  '<p class="consigne">Règle a et b : les deux courbes se superposent. Règle c : la droite coupe la courbe aux solutions.</p>' +
  '<p class="formule" id="eq"></p>' +
  '<div class="figure"><svg id="svg" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Courbes de a cos x plus b sin x et de r sin de x plus thêta"></svg></div>' +
  '<div class="legende"><span><i></i>a cos x + b sin x</span><span><i class="lr"></i>r sin(x + θ)</span><span><i class="lc"></i>y = c</span></div>' +
  '<div class="reglages" id="reglages"></div>' +
  '<p class="choix-titre">Exemples du cours</p>' +
  '<div class="rangee" id="presets"></div>' +
  '<div class="petite"><svg id="tri" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Le point de coordonnées b ; a, sa distance r et l’angle thêta"></svg></div>' +
  '<div class="panneau" id="pan" aria-live="polite"></div>'

class ACosBSinWidget extends HTMLElement {
  constructor() {
    super()
    var sh = this.attachShadow({ mode: 'open' })
    sh.appendChild(styleKatex())
    sh.appendChild(T.content.cloneNode(true))
    this._sh = sh
    this._preset = null
    this._a = 1.5
    this._b = 2.5
    this._c = 2.2
  }

  connectedCallback() {
    if (this._monte) return
    this._monte = true
    var self = this, sh = this._sh, reg = sh.getElementById('reglages')
    function lib(nom, v, cle) {
      var P = self._preset
      return tex(nom + '=' + (P ? P[cle] : texNb(v)))
    }
    this._ca = curseur(reg, {
      min: -4, max: 4, pas: 0.5, valeur: this._a, aria: 'Coefficient a, devant cosinus', largeurNom: '76px',
      nom: function (v) { return lib('a', v, 'aTex') },
      changer: function (v) { self._libre(); self._a = v; self._rendre() },
    })
    this._cb = curseur(reg, {
      min: -4, max: 4, pas: 0.5, valeur: this._b, aria: 'Coefficient b, devant sinus', largeurNom: '76px',
      nom: function (v) { return lib('b', v, 'bTex') },
      changer: function (v) { self._libre(); self._b = v; self._rendre() },
    })
    this._cc = curseur(reg, {
      min: -6, max: 6, pas: 0.1, valeur: this._c, aria: 'Nombre c, à droite de l’égalité', largeurNom: '76px',
      nom: function (v) { return lib('c', v, 'cTex') },
      changer: function (v) { self._libre(); self._c = v; self._rendre() },
    })
    var zone = sh.getElementById('presets')
    this._boutons = PRESETS.map(function (P) {
      var bt = document.createElement('button')
      bt.type = 'button'
      bt.className = 'btn'
      bt.textContent = P.bouton
      bt.setAttribute('aria-label', 'Exemple : ' + P.aria)
      bt.setAttribute('aria-pressed', 'false')
      bt.addEventListener('click', function () {
        self._preset = P
        self._a = P.a; self._b = P.b; self._c = P.c
        self._rendre()
      })
      zone.appendChild(bt)
      return bt
    })
    this._choisir(PRESETS[1])
  }

  _choisir(P) { this._preset = P; this._a = P.a; this._b = P.b; this._c = P.c; this._rendre() }

  /** Un curseur bouge : on quitte l'exemple (les valeurs deviennent celles des curseurs). */
  _libre() {
    if (!this._preset) return
    this._preset = null
    this._a = this._ca.valeur(); this._b = this._cb.valeur(); this._c = this._cc.valeur()
  }

  _rendre() {
    var sh = this._sh, P = this._preset, a = this._a, b = this._b, c = this._c
    var L = P && P.lettre ? P.lettre : 'x'
    var aT = P ? P.aTex : texNb(a), bT = P ? P.bTex : texNb(b), cT = P ? P.cTex : texNb(c)
    this._ca.fixer(a); this._cb.fixer(b); this._cc.fixer(c)
    // le libellé suit l'état (valeur exacte d'un exemple), même si le curseur est arrondi à son pas
    this._ca.nom.innerHTML = tex('a=' + aT)
    this._cb.nom.innerHTML = tex('b=' + bT)
    this._cc.nom.innerHTML = tex('c=' + cT)
    this._ca.ligne.querySelector('input').setAttribute('aria-valuetext', 'a égale ' + txtNombre(a, 3))
    this._cb.ligne.querySelector('input').setAttribute('aria-valuetext', 'b égale ' + txtNombre(b, 3))
    this._cc.ligne.querySelector('input').setAttribute('aria-valuetext', 'c égale ' + txtNombre(c, 3))
    this._boutons.forEach(function (bt, i) { bt.setAttribute('aria-pressed', String(PRESETS[i] === P)) })

    var r = Math.sqrt(a * a + b * b), th = Math.atan2(a, b)
    var nul = r < 1e-12
    var possible = !nul && Math.abs(c) <= r + 1e-12
    var sols = []
    if (possible) {
      var q = Math.max(-1, Math.min(1, c / r)), s = Math.asin(q)
      ;[s - th, Math.PI - s - th].forEach(function (x) {
        var v = ramener(x)
        if (!sols.some(function (w) { return Math.abs(w - v) < 1e-7 })) sols.push(v)
      })
      sols.sort(function (u, v) { return u - v })
    }
    sh.getElementById('eq').innerHTML = tex(texSomme(aT, bT, L) + '=' + cT)

    // ---------- Figure principale : fenêtre FIXE ----------
    var gx = [Math.PI / 2, Math.PI, 3 * Math.PI / 2, DPI]
    var noms = { 1: 'π⁄2', 2: 'π', 3: '3π⁄2', 4: '2π' }
    var R = repere(sh.getElementById('svg'), {
      x0: -0.3, x1: DPI + 0.3, y0: -6.2, y1: 6.2, L: 420, H: 300, gx: gx, gy: [-4, -2, 2, 4],
      fx: function (v) { return noms[Math.round(v / (Math.PI / 2))] || '' }, nomX: L === 'x' ? 'x' : 'α',
    })
    courbe(R, function (x) { return a * Math.cos(x) + b * Math.sin(x) }, -0.3, DPI + 0.3, 'courbe')
    if (!nul) courbe(R, function (x) { return r * Math.sin(x + th) }, -0.3, DPI + 0.3, 'courbe-r')
    droite(R, 0, c, 'droite-c')
    texte(R.svg, R.px(DPI + 0.3) - 2, R.py(c) + (c > 5 ? 15 : -6), 'y = ' + txtNombre(c, 2), 'etiq etiq-plan', 'end')
    sols.forEach(function (x) { point(R, x, c, 'pt-ok', 5.5) })
    R.svg.setAttribute('aria-label', 'Courbe de ' + txtNombre(a, 2) + ' cosinus x plus ' + txtNombre(b, 2) + ' sinus x, confondue avec r sinus de x plus thêta. ' +
      (possible ? sols.length + ' solution' + (sols.length > 1 ? 's' : '') + ' dans 0, 2 pi.' : 'La droite y égale c ne coupe pas la courbe.'))

    // ---------- Petite figure : le point (b ; a) ----------
    var tri = sh.getElementById('tri'), W = 230, C0 = 115, k = 23
    tri.setAttribute('viewBox', '0 0 ' + W + ' ' + W)
    tri.innerHTML = ''
    defsFleche(tri)
    tri.appendChild(svgEl('line', { x1: 8, x2: W - 12, y1: C0, y2: C0, class: 'axe', 'marker-end': 'url(#fleche)' }))
    tri.appendChild(svgEl('line', { x1: C0, x2: C0, y1: W - 8, y2: 12, class: 'axe', 'marker-end': 'url(#fleche)' }))
    var X = C0 + k * b, Y = C0 - k * a
    if (!nul) {
      tri.appendChild(svgEl('line', { x1: C0, y1: C0, x2: X, y2: C0, class: 'jambe' }))
      tri.appendChild(svgEl('line', { x1: X, y1: C0, x2: X, y2: Y, class: 'jambe' }))
      // arc et nom de θ proportionnés à r : un petit triangle ne doit pas recevoir l'arc sur son côté vertical
      var rk = k * r, ra = Math.min(26, 0.35 * rk), rl = Math.min(40, 0.45 * rk)
      var dArc = '', n = 24
      for (var i = 0; i <= n; i++) { var t = (th * i) / n; dArc += (i ? 'L' : 'M') + (C0 + ra * Math.cos(t)).toFixed(1) + ',' + (C0 - ra * Math.sin(t)).toFixed(1) }
      tri.appendChild(svgEl('path', { d: dArc, class: 'arc-t' }))
      tri.appendChild(svgEl('line', { x1: C0, y1: C0, x2: X, y2: Y, class: 'vec' }))
      tri.appendChild(svgEl('circle', { cx: X, cy: Y, r: 5, class: 'pt-v' }))
      var tm = th / 2
      texte(tri, C0 + rl * Math.cos(tm), C0 - rl * Math.sin(tm) + 4, 'θ', 'etiq etiq-ok', 'middle')
      texte(tri, (C0 + X) / 2, C0 + (a > 0 ? 15 : -7), 'b', 'etiq', 'middle')
      texte(tri, X + (b > 0 ? 7 : -7), (C0 + Y) / 2 + 4, 'a', 'etiq', b > 0 ? 'start' : 'end')
      var nx = -(Y - C0), ny = X - C0, nn = Math.hypot(nx, ny) || 1
      var sgn = (a * b >= 0) ? -1 : 1
      texte(tri, (C0 + X) / 2 + sgn * 12 * nx / nn, (C0 + Y) / 2 + sgn * 12 * ny / nn + 4, 'r', 'etiq etiq-plan etiq-gras', 'middle')
      texte(tri, X + (b > 0 ? 6 : -6), Y + (a > 0 ? -8 : 16), '(b ; a)', 'etiq etiq-plan', b > 0 ? 'start' : 'end')
    }

    // ---------- Panneau ----------
    var p = '<p class="titre-panneau">Un seul sinus</p>'
    if (nul) {
      p += '<p class="verdict neutre">Avec ' + tex('a=b=0') + ', il n’y a plus de sinusoïde : choisis a ou b non nul.</p>'
      sh.getElementById('pan').innerHTML = p
      insecables(sh)
      return
    }
    var rT = P ? P.rTex : null
    p += '<p class="formule">' + texEgalites(['r', '\\sqrt{a^2+b^2}'].concat(rT && rT !== texNb(r) ? [rT] : []).concat([(approx(r) === '=' ? '' : '\\approx ') + tex4(r)])) + '</p>'
    var thT = P && P.thetaTex
    p += '<p>' + tex('\\cos\\theta=\\dfrac{b}{r}') + ' et ' + tex('\\sin\\theta=\\dfrac{a}{r}') + ', donc ' +
      tex('\\theta' + (thT ? '=' + thT : approx(th) + tex4(th))) + (b < 0 ? ' (ici ' + tex('b<0') + ' : on a ajouté ' + tex('\\pi') + ' à ' + tex('\\arctan\\dfrac{a}{b}') + ')' : '') + '.</p>'
    p += '<p class="formule">' + tex(texSomme(aT, bT, L) + '=' + (rT || tex4(r)) + '\\sin(' + L + '+\\theta)') + '</p>'
    p += '<p class="titre-panneau">Résoudre</p>'
    if (!possible) {
      p += '<p class="verdict ko">Pas de solution : ' + tex('|c|>r') + ', car ' + tex('c^2' + approx(c * c) + tex4(c * c)) + ' et ' +
        tex('a^2+b^2' + approx(r * r) + tex4(r * r)) + '. La courbe ne monte jamais jusqu’à ' + tex('y=c') + '.</p>'
    } else {
      p += '<p>' + tex('\\sin(' + L + '+\\theta)=\\dfrac{c}{r}' + approx(c / r) + tex4(c / r)) + '.</p>'
      var ex = P && P.solTex
      var liste = sols.map(function (x, i) {
        var exact = ex ? ex[i] : P && P.solExacte && P.solExacte[i] ? P.solExacte[i] : null
        return tex(L + '_{' + (i + 1) + '}' + (exact ? '=' + exact : approx(x) + tex4(x)))
      })
      p += '<p class="verdict ok">' + (sols.length === 1 ? 'Une seule solution dans ' : sols.length + ' solutions dans ') + tex('[0\\,;2\\pi[') + ' : ' + liste.join(' et ') + '.</p>'
      if (P && P.id === 'armoire') p += '<p class="note">Pour l’armoire, on veut ' + tex('h(\\alpha)\\le 2{,}2') + ' : elle passe tant que ' + tex('\\alpha\\le\\alpha_1\\approx 0{,}3146') + ', soit environ 18°.</p>'
    }
    sh.getElementById('pan').innerHTML = p
    insecables(sh)
  }
}

if (!customElements.get('a-cos-b-sin-widget')) customElements.define('a-cos-b-sin-widget', ACosBSinWidget)
