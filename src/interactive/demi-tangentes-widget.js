/* ================================================================
 * <demi-tangentes-widget> — atelier « Dérivée à gauche, dérivée à
 * droite : les demi-tangentes » (5e (6h), « Dérivées et applications »,
 * point 6 « Points où une fonction n'est pas dérivable » ; manuel :
 * synthèse 10, définitions 6.11 à 6.13, exploration 11).
 * La sécante passe par A(a ; f(a)) et M(a + h ; f(a + h)) ; sa pente est
 * le taux d'accroissement (f(a + h) − f(a)) ⁄ h. Le curseur h prend des
 * valeurs de −2 à 2, jamais 0 (2 ; 1,5 ; 1 ; … ; 0,01 ; 0,005 ; 0,001
 * et leurs opposés). Quand h s'approche de 0 par la droite (h ≤ 0,01),
 * la demi-tangente à droite apparaît (bleue) ; par la gauche, la
 * demi-tangente à gauche (violette). Les deux limites du taux sont alors
 * écrites (nombre, +∞ ou −∞) et le verdict suit les définitions du cours :
 * dérivable, point anguleux, point de rebroussement, tangente verticale.
 * Fonctions (fenêtres FIXES par fonction) : |x − 1| + 1 en 1 (anguleux,
 * −1 et 1), |x² − 1| en −1 (anguleux, −2 et 2, exploration 11),
 * √|x| en 0 (rebroussement, −∞ et +∞), ∛x en 0 (tangente verticale,
 * +∞ des deux côtés), x² en 1 (dérivable, f′(1) = 2).
 * Web Component (Shadow DOM).
 * ================================================================ */
import { styleKatex, tex, txtNombre, svgEl } from './katex-shadow.js'
import { CSS_LIMITES, repere, courbe, texte, curseur, choix, texGrand, rel } from './limites-commun.js'
import { CSS_FORMELLES } from './limites-formelles-commun.js'
import { insecables } from './nombres-reels-suites-commun.js'

/** Valeurs de |h| proposées (du plus grand au plus petit) ; h = ±H[13 − |i|], i = −13 … 13, jamais 0. */
var H = [2, 1.5, 1, 0.75, 0.5, 0.3, 0.2, 0.1, 0.05, 0.02, 0.01, 0.005, 0.001]
var N = H.length
var SEUIL = 0.01 // |h| ≤ 0,01 : la demi-tangente de ce côté est montrée
var DEFAUT = 11 // h = 1

function hDe(i) { return (i > 0 ? 1 : -1) * H[N - Math.abs(i)] }

var PINF = Infinity, MINF = -Infinity
var FONCTIONS = [
  {
    id: 'abs', bouton: '|x-1|+1', tex: 'f(x)=|x-1|+1', a: 1, aTex: '1', aria: 'valeur absolue de x moins 1, plus 1', etiqA: [0, 18, 'middle'],
    f: function (x) { return Math.abs(x - 1) + 1 },
    limG: -1, limD: 1, sorte: 'anguleux',
    fen: { x0: -1.2, x1: 3.2, y0: -0.6, y1: 3.6, gx: [-1, 1, 2, 3], gy: [1, 2, 3] },
  },
  {
    id: 'abs2', bouton: '|x^2-1|', tex: 'f(x)=|x^2-1|', a: -1, aTex: '-1', aria: 'valeur absolue de x au carré moins 1', etiqA: [0, 18, 'middle'],
    f: function (x) { return Math.abs(x * x - 1) },
    limG: -2, limD: 2, sorte: 'anguleux',
    fen: { x0: -3.3, x1: 1.3, y0: -1, y1: 8.6, gx: [-3, -2, 1], gy: [2, 4, 6, 8] },
  },
  {
    id: 'racine', bouton: '\\sqrt{|x|}', tex: 'f(x)=\\sqrt{|x|}', a: 0, aTex: '0', aria: 'racine carrée de la valeur absolue de x', etiqA: [9, 17, 'start'],
    f: function (x) { return Math.sqrt(Math.abs(x)) },
    limG: MINF, limD: PINF, sorte: 'rebroussement',
    fen: { x0: -2.3, x1: 2.3, y0: -1.1, y1: 2.1, gx: [-2, -1, 1, 2], gy: [-1, 1, 2] },
  },
  {
    id: 'cubique', bouton: '\\sqrt[3]{x}', tex: 'f(x)=\\sqrt[3]{x}', a: 0, aTex: '0', aria: 'racine cubique de x', etiqA: [-9, -9, 'end'],
    f: function (x) { return Math.cbrt(x) },
    limG: PINF, limD: PINF, sorte: 'verticale',
    fen: { x0: -2.3, x1: 2.3, y0: -1.7, y1: 1.7, gx: [-2, -1, 1, 2], gy: [-1, 1] },
  },
  {
    id: 'carre', bouton: 'x^2', tex: 'f(x)=x^2', a: 1, aTex: '1', aria: 'x au carré', etiqA: [-9, -9, 'end'],
    f: function (x) { return x * x },
    limG: 2, limD: 2, sorte: 'derivable',
    fen: { x0: -1.3, x1: 3.3, y0: -1, y1: 9.6, gx: [-1, 1, 2, 3], gy: [2, 4, 6, 8] },
  },
]

function texLim(v) { return v === PINF ? '+\\infty' : v === MINF ? '-\\infty' : texGrand(v, 3) }
function txtLim(v) { return v === PINF ? 'plus l’infini' : v === MINF ? 'moins l’infini' : txtNombre(v, 3) }
function texH(h) { return texGrand(h, 3) }
/** Nombre arrondi au millionième (évite 0,9999999 pour 1). */
function propre(v) { return Math.round(v * 1e6) / 1e6 }

var T = document.createElement('template')
T.innerHTML =
  '<style>' + CSS_LIMITES + CSS_FORMELLES +
  // les boîtes invisibles d'une fraction KaTeX débordent vers le haut : elles volaient l'appui sur les boutons au-dessus
  '.katex{pointer-events:none;}' +
  '.courbe-f{fill:none;stroke:var(--ink,#182430);stroke-width:2.4;stroke-linejoin:round;}' +
  '.secante{stroke:var(--accent,#b65c1f);stroke-width:2.2;fill:none;}' +
  // la demi-tangente à droite, plus large, est tracée dessous : si les deux se superposent (rebroussement), on voit les deux
  '.demi-d{stroke:var(--sky,#2f6fb0);stroke-width:8;stroke-linecap:round;fill:none;}' +
  '.demi-g{stroke:var(--plan,#6b4fa0);stroke-width:3.4;stroke-linecap:round;fill:none;}' +
  '.pt-a{fill:var(--ink,#182430);stroke:var(--surface,#fff);stroke-width:1.5;}' +
  '.pt-md{fill:var(--sky,#2f6fb0);stroke:var(--surface,#fff);stroke-width:1.5;}' +
  '.pt-mg{fill:var(--plan,#6b4fa0);stroke:var(--surface,#fff);stroke-width:1.5;}' +
  '.legende i.lsec{border-top-color:var(--accent,#b65c1f);}' +
  '.legende i.lf{border-top:3px solid var(--ink,#182430);}' +
  '.legende i.ld{border-top:7px solid var(--sky,#2f6fb0);}' +
  '.legende i.lg{border-top:4px solid var(--plan,#6b4fa0);}' +
  '.limites{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:8px;margin:0 0 8px;}' +
  '.limite{border:1px solid var(--line,#ccd8e0);border-radius:var(--radius,3px);padding:8px 10px;background:var(--surface,#fff);}' +
  '.limite.d{border-left:5px solid var(--sky,#2f6fb0);}.limite.g{border-left:5px solid var(--plan,#6b4fa0);}' +
  '.limite p{margin:0 0 4px;}.limite p:last-child{margin:0;}' +
  '.taux{min-height:3.2em;}' +
  '</style>' +
  '<p class="consigne">La sécante passe par A et par M, le point d’abscisse a + h. Rapproche h de 0 par la droite, puis par la gauche.</p>' +
  '<p class="choix-titre">Choisis la fonction</p>' +
  '<div id="choix-f"></div>' +
  '<p class="formule" id="expr"></p>' +
  '<div class="figure"><svg id="svg" class="glisser" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Sécante et demi-tangentes"></svg></div>' +
  '<div class="legende" id="legende"></div>' +
  '<div class="reglages" id="reglages"></div>' +
  '<div class="rangee">' +
  '<button class="btn" type="button" id="vers-d">Vers 0 par la droite</button>' +
  '<button class="btn" type="button" id="vers-g">Vers 0 par la gauche</button>' +
  '<button class="btn" type="button" id="tout" aria-pressed="false">Montrer les deux demi-tangentes</button>' +
  '</div>' +
  '<p class="formule taux" id="taux" aria-live="polite"></p>' +
  '<div class="limites" id="limites"></div>' +
  '<div class="panneau" id="pan"></div>' +
  '<div class="rangee"><button class="btn" type="button" id="reset">Réinitialiser</button></div>'

class DemiTangentesWidget extends HTMLElement {
  constructor() {
    super()
    var sh = this.attachShadow({ mode: 'open' })
    sh.appendChild(styleKatex())
    sh.appendChild(T.content.cloneNode(true))
    this._sh = sh
    this._f = 0
    this._i = DEFAUT
    this._vu = { d: false, g: false }
    this._tout = false
    this._anim = null
  }

  connectedCallback() {
    if (this._monte) return
    this._monte = true
    var self = this, sh = this._sh
    this._choixF = choix(sh.getElementById('choix-f'), FONCTIONS.map(function (F, i) { return { id: String(i), html: tex(F.bouton), aria: 'Fonction ' + F.aria } }), '0', function (id) {
      self._arreter()
      self._f = +id
      self._i = DEFAUT
      self._vu = { d: false, g: false }
      self._tout = false
      self._curseurH.fixer(self._i)
      self._rendre()
    }, 'Fonction')
    this._curseurH = curseur(sh.getElementById('reglages'), {
      min: -N, max: N, pas: 1, valeur: DEFAUT, aria: 'Valeur de h', largeurNom: '96px',
      nom: function (i) { return tex('h=' + texH(hDe(i === 0 ? 1 : i))) },
      changer: function (i) {
        self._arreter()
        if (i === 0) { i = self._i > 0 ? -1 : 1; self._curseurH.fixer(i) }
        self._regler(i)
      },
    })
    this._curseurH.ligne.querySelector('input').id = 'h'
    sh.getElementById('vers-d').addEventListener('click', function () { self._vers(1) })
    sh.getElementById('vers-g').addEventListener('click', function () { self._vers(-1) })
    sh.getElementById('tout').addEventListener('click', function () {
      self._tout = !self._tout
      self._rendre()
    })
    sh.getElementById('reset').addEventListener('click', function () {
      self._arreter()
      self._f = 0; self._i = DEFAUT; self._vu = { d: false, g: false }; self._tout = false
      self._choixF.choisir('0')
      self._curseurH.fixer(DEFAUT)
      self._rendre()
    })
    // Glisser M sur la figure : h = la valeur proposée la plus proche de x − a.
    var svg = sh.getElementById('svg'), prise = false
    function iDepuis(e) {
      var R = self._R
      if (!R) return null
      var r = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal
      if (!r.width) return null
      var xs = vb.x + (e.clientX - r.left) * vb.width / r.width
      var x = R.x0 + (xs - R.px(R.x0)) / (R.px(R.x1) - R.px(R.x0)) * (R.x1 - R.x0)
      var h = x - FONCTIONS[self._f].a, meilleur = null, ecart = Infinity
      for (var i = -N; i <= N; i++) {
        if (i === 0) continue
        var d = Math.abs(hDe(i) - h)
        if (d < ecart - 1e-12) { ecart = d; meilleur = i }
      }
      return meilleur
    }
    svg.addEventListener('pointerdown', function (e) {
      var i = iDepuis(e)
      if (i === null) return
      e.preventDefault()
      prise = true
      try { svg.setPointerCapture(e.pointerId) } catch (err) { /* rien */ }
      self._arreter()
      self._curseurH.fixer(i)
      self._regler(i)
    })
    svg.addEventListener('pointermove', function (e) {
      if (!prise) return
      e.preventDefault()
      var i = iDepuis(e)
      if (i !== null && i !== self._i) { self._curseurH.fixer(i); self._regler(i) }
    })
    function fin(e) { if (!prise) return; prise = false; try { svg.releasePointerCapture(e.pointerId) } catch (err) { /* rien */ } }
    svg.addEventListener('pointerup', fin)
    svg.addEventListener('pointercancel', fin)
    this._rendre()
  }

  disconnectedCallback() { this._arreter() }

  _regler(i) {
    this._i = i
    var h = hDe(i)
    if (Math.abs(h) <= SEUIL + 1e-12) this._vu[h > 0 ? 'd' : 'g'] = true
    this._rendre()
  }

  /** h glisse vers 0 du côté choisi (un pas toutes les 0,3 s ; d'un coup si les animations sont réduites). */
  _vers(sens) {
    var self = this
    this._arreter()
    var reduit = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    var depart = Math.abs(this._i) > 1 && Math.sign(this._i) === sens ? Math.abs(this._i) : N - 2 // h = ±1 si on part de l'autre côté
    if (reduit) { this._curseurH.fixer(sens); this._regler(sens); return }
    var k = depart
    this._curseurH.fixer(sens * k); this._regler(sens * k)
    this._anim = setInterval(function () {
      k--
      if (k < 1) { self._arreter(); return }
      self._curseurH.fixer(sens * k)
      self._regler(sens * k)
      if (k === 1) self._arreter()
    }, 300)
  }

  _arreter() { if (this._anim) { clearInterval(this._anim); this._anim = null } }

  _rendre() {
    var sh = this._sh, F = FONCTIONS[this._f], h = hDe(this._i), a = F.a, fa = F.f(a)
    var vuD = this._vu.d || this._tout, vuG = this._vu.g || this._tout
    sh.getElementById('expr').innerHTML = tex(F.tex) + ' en ' + tex('a=' + F.aTex) + ' ; ' + tex('A(' + F.aTex + '\\,;' + texGrand(fa, 3) + ')')
    sh.getElementById('tout').setAttribute('aria-pressed', String(this._tout))
    this._curseurH.ligne.querySelector('input').setAttribute('aria-valuetext', 'h égale ' + txtNombre(h, 3))

    // ---------- Figure (fenêtre FIXE de la fonction) ----------
    var W = F.fen
    var R = repere(sh.getElementById('svg'), { x0: W.x0, x1: W.x1, y0: W.y0, y1: W.y1, L: 400, H: 320, gx: W.gx, gy: W.gy })
    this._R = R
    var mx = a + h, my = F.f(mx), pente = (my - fa) / h
    courbe(R, F.f, W.x0, W.x1, 'courbe-f')
    // sécante (AM), prolongée jusqu'au bord (rognée au cadre)
    var lg = 4 * (W.x1 - W.x0 + W.y1 - W.y0), nrm = Math.sqrt(1 + pente * pente)
    var ux = 1 / nrm, uy = pente / nrm
    R.zone.appendChild(svgEl('line', { x1: R.px(a - lg * ux), y1: R.py(fa - lg * uy), x2: R.px(a + lg * ux), y2: R.py(fa + lg * uy), class: 'secante' }))
    // demi-tangentes (demi-droites issues de A)
    function demi(sens, lim, cls) {
      var dx, dy
      if (isFinite(lim)) { var n2 = Math.sqrt(1 + lim * lim); dx = sens / n2; dy = sens * lim / n2 }
      else { dx = 0; dy = Math.sign(F.f(a + sens * 1e-6) - fa) }
      R.zone.appendChild(svgEl('line', { x1: R.px(a), y1: R.py(fa), x2: R.px(a + lg * dx), y2: R.py(fa + lg * dy), class: cls }))
    }
    if (vuD) demi(1, F.limD, 'demi-d')
    if (vuG) demi(-1, F.limG, 'demi-g')
    // points A et M
    var pxA = R.px(a), pyA = R.py(fa), pxM = R.px(mx), pyM = R.py(my)
    R.zone.appendChild(svgEl('circle', { cx: pxM, cy: pyM, r: 5.5, class: h > 0 ? 'pt-md' : 'pt-mg' }))
    R.zone.appendChild(svgEl('circle', { cx: pxA, cy: pyA, r: 5, class: 'pt-a' }))
    texte(R.svg, pxA + F.etiqA[0], pyA + F.etiqA[1], 'A', 'etiq etiq-gras', F.etiqA[2])
    if (Math.hypot(pxM - pxA, pyM - pyA) > 26) texte(R.svg, pxM + (h > 0 ? 8 : -8), pyM + (my > fa ? -8 : 16), 'M', 'etiq etiq-gras', h > 0 ? 'start' : 'end')
    R.svg.setAttribute('aria-label', 'Courbe de f de x égale ' + F.aria + '. Sécante par A et par M, h égale ' + txtNombre(h, 3) + '.' +
      (vuD ? ' Demi-tangente à droite tracée.' : '') + (vuG ? ' Demi-tangente à gauche tracée.' : ''))

    // ---------- Légende ----------
    var lg2 = '<span><i class="lf"></i>courbe de ' + tex('f') + '</span><span><i class="lsec"></i>sécante ' + tex('(AM)') + '</span>'
    if (vuD) lg2 += '<span><i class="ld"></i>demi-tangente à droite</span>'
    if (vuG) lg2 += '<span><i class="lg"></i>demi-tangente à gauche</span>'
    sh.getElementById('legende').innerHTML = lg2

    // ---------- Taux d'accroissement ----------
    var p = propre(pente)
    sh.getElementById('taux').innerHTML = 'Pente de la sécante' + ' : ' +
      tex('\\dfrac{f(a+h)-f(a)}{h}=\\dfrac{f(' + texGrand(propre(mx), 3) + ')-f(' + F.aTex + ')}{' + texH(h) + '}' + rel(p, 4) + texGrand(p, 4))

    // ---------- Les deux limites ----------
    function carte(cote, vu, lim) {
      var signe = cote === 'd' ? '^+' : '^-'
      var s = '<div class="limite ' + cote + '"><p><strong>' + (cote === 'd' ? 'À droite' : 'À gauche') + '</strong> (' + tex(cote === 'd' ? 'h>0' : 'h<0') + ')</p>'
      if (vu) s += '<p>' + tex('\\lim\\limits_{h\\to 0' + signe + '}\\dfrac{f(a+h)-f(a)}{h}=' + texLim(lim)) + '</p>'
      else s += '<p class="note">Rapproche h de 0 ' + (cote === 'd' ? 'par la droite' : 'par la gauche') + ' (jusqu’à ' + tex(cote === 'd' ? 'h=0{,}01' : 'h=-0{,}01') + ').</p>'
      return s + '</div>'
    }
    sh.getElementById('limites').innerHTML = carte('d', vuD, F.limD) + carte('g', vuG, F.limG)

    // ---------- Verdict ----------
    var v = '<p class="titre-panneau">Ce qu’il faut voir</p>'
    v += '<p>' + tex('f') + ' est continue en ' + tex('a=' + F.aTex) + '. Est-elle dérivable en ' + tex('a') + ' ? On compare les deux limites du taux.</p>'
    if (!(vuD && vuG)) {
      v += '<p class="verdict neutre">Trouve d’abord les deux limites : rapproche h de 0 des deux côtés.</p>'
    } else if (F.sorte === 'derivable') {
      v += '<p class="verdict ok">Les deux limites sont égales et finies (' + tex(texLim(F.limD)) + ') : ' + tex('f') + ' est dérivable en ' + tex(F.aTex) + ' et ' + tex('f\'(' + F.aTex + ')=' + texLim(F.limD)) + '.</p>'
      v += '<p>Les deux demi-tangentes forment une seule droite : la tangente en ' + tex('A') + '.</p>'
    } else if (F.sorte === 'anguleux') {
      v += '<p class="verdict ko">Deux limites différentes (' + tex(texLim(F.limG)) + ' et ' + tex(texLim(F.limD)) + '), pas toutes les deux infinies : ' + tex('f') + ' n’est pas dérivable en ' + tex(F.aTex) + '.</p>'
      v += '<p>La courbe a un <strong>point anguleux</strong> en ' + tex('A') + ' : deux demi-tangentes qui ne sont pas dans le prolongement l’une de l’autre.</p>'
    } else if (F.sorte === 'rebroussement') {
      v += '<p class="verdict ko">Deux limites infinies et différentes (' + tex('-\\infty') + ' et ' + tex('+\\infty') + ') : ' + tex('f') + ' n’est pas dérivable en ' + tex('0') + '.</p>'
      v += '<p>La courbe a un <strong>point de rebroussement</strong> en ' + tex('A') + ' : les deux demi-tangentes sont verticales et partent vers le haut.</p>'
    } else {
      v += '<p class="verdict ko">La même limite infinie des deux côtés (' + tex('+\\infty') + ') : ' + tex('f') + ' n’est pas dérivable en ' + tex('0') + '.</p>'
      v += '<p>La courbe a une <strong>tangente verticale</strong> en ' + tex('A') + ' : la droite ' + tex('x=0') + '. Ici, la courbe traverse sa tangente : ' + tex('A') + ' est aussi un point d’inflexion (voir le point 9).</p>'
    }
    sh.getElementById('pan').innerHTML = v
    insecables(sh)
  }
}

if (!customElements.get('demi-tangentes-widget')) customElements.define('demi-tangentes-widget', DemiTangentesWidget)
