/* ================================================================
 * <systeme-trois-plans-widget> — atelier « Trois plans et leurs points
 * communs » (5e (6h), « Géométrie analytique de l'espace », point
 * « Interpréter géométriquement les solutions » ; manuel : synthèse 25,
 * exploration 9, exercice 19). Six positions de trois plans (un point,
 * une droite, un plan, trois droites parallèles, trois plans parallèles,
 * deux parallèles coupés par le troisième). Pour chacune : les trois
 * plans dans une boîte (trois couleurs), leurs droites d'intersection
 * deux à deux en pointillés, l'intersection commune en rouge, le système,
 * la matrice échelonnée obtenue par la méthode de Gauss et la conclusion.
 * Les données sont recalculées par le widget (Gauss exact sur les
 * entiers) : la conclusion écrite est contrôlée par `_analyse`.
 * Fenêtre FIXE. Rotation au doigt, aux boutons, aux flèches.
 * ================================================================ */
import { R3, ajouterAxes, tex, styleKatex, brancherRotation, CSS_ANALYTIQUE, EC, planScene, droiteScene, droitePlans, texCombinaison, texSysteme } from './analytique-commun.js'

var LARG = 340, HAUT = 320, B = 3

// plans [a, b, c, d] ; échelonnée : lignes de la matrice échelonnée (entiers), avec les transformations
var CAS = [
  { id: 'point', nom: 'Un point', plans: [[1, 1, 1, 2], [1, -1, 1, 0], [1, 0, -1, 1]], ops: 'L_2 \\leftarrow L_2 - L_1,\\ L_3 \\leftarrow L_3 - L_1,\\ L_3 \\leftarrow 2L_3 - L_2',
    ech: [[1, 1, 1, 2], [0, -2, 0, -2], [0, 0, -4, 0]], conclusion: 'Une seule solution, (1 ; 1 ; 0) : les trois plans ont un seul point commun.', sol: { type: 'point', P: [1, 1, 0] } },
  { id: 'droite', nom: 'Une droite', plans: [[1, 1, 1, 2], [1, -1, 1, 0], [2, 0, 2, 2]], ops: 'L_2 \\leftarrow L_2 - L_1,\\ L_3 \\leftarrow L_3 - 2L_1,\\ L_3 \\leftarrow L_3 - L_2',
    ech: [[1, 1, 1, 2], [0, -2, 0, -2], [0, 0, 0, 0]], conclusion: 'Simplement indéterminé : y = 1 et x = 1 − z. Les trois plans ont une droite commune.', sol: { type: 'droite', P: [1, 1, 0], u: [1, 0, -1] } },
  { id: 'plan', nom: 'Un plan', plans: [[1, 1, 1, 2], [2, 2, 2, 4], [-1, -1, -1, -2]], ops: 'L_2 \\leftarrow L_2 - 2L_1,\\ L_3 \\leftarrow L_3 + L_1',
    ech: [[1, 1, 1, 2], [0, 0, 0, 0], [0, 0, 0, 0]], conclusion: 'Doublement indéterminé : les trois équations décrivent le même plan.', sol: { type: 'plan' } },
  { id: 'prisme', nom: 'Trois droites parallèles', plans: [[1, 1, 1, 2], [1, -1, 1, 0], [2, 0, 2, 5]], ops: 'L_2 \\leftarrow L_2 - L_1,\\ L_3 \\leftarrow L_3 - 2L_1,\\ L_3 \\leftarrow L_3 - L_2',
    ech: [[1, 1, 1, 2], [0, -2, 0, -2], [0, 0, 0, 3]], conclusion: 'Impossible : 0 = 3. Les plans se coupent deux à deux suivant trois droites parallèles.', sol: { type: 'aucun' } },
  { id: 'paralleles', nom: 'Trois plans parallèles', plans: [[1, 1, 1, -1], [1, 1, 1, 1], [1, 1, 1, 3]], ops: 'L_2 \\leftarrow L_2 - L_1,\\ L_3 \\leftarrow L_3 - L_1',
    ech: [[1, 1, 1, -1], [0, 0, 0, 2], [0, 0, 0, 4]], conclusion: 'Impossible : 0 = 2. Les trois plans sont parallèles et distincts.', sol: { type: 'aucun' } },
  { id: 'deux', nom: 'Deux parallèles et un sécant', plans: [[0, 0, 1, 0], [0, 0, 1, 2], [1, 1, 0, 1]], ops: '\\text{on échange } L_1 \\text{ et } L_3,\\ L_3 \\leftarrow L_3 - L_2',
    ech: [[1, 1, 0, 1], [0, 0, 1, 2], [0, 0, 0, -2]], conclusion: 'Impossible : 0 = −2. Deux plans sont parallèles et distincts ; le troisième les coupe suivant deux droites parallèles.', sol: { type: 'aucun' } },
]
var CLASSES = ['plan', 'plan2', 'plan-ok']

var TEMPLATE = document.createElement('template')
TEMPLATE.innerHTML =
  '<style>' + EC.CSS + CSS_ANALYTIQUE + '.matrice{margin-top:4px;}</style>' +
  '<div class="graphe-zone"><svg id="svg" viewBox="0 0 ' + LARG + ' ' + HAUT + '" role="img" aria-label="Trois plans de l\'espace et leur intersection ; flèches du clavier pour tourner"></svg></div>' +
  EC.boutonsRotation(true) +
  '<div class="carte calcul" id="carte" aria-live="polite"></div>' +
  '<div class="choix" role="group" aria-label="Choisir la position des trois plans">' +
  CAS.map(function (c, i) { return '<button class="btn" type="button" data-cas="' + i + '" aria-pressed="false">' + c.nom + '</button>' }).join('') +
  '</div>' +
  '<div class="bas"><button class="btn btn-reset" type="button" id="reset">Réinitialiser</button></div>'

function texMatrice(L) {
  return '\\left(\\begin{array}{ccc|c} ' + L.map(function (l) { return l.join(' & ') }).join(' \\\\ ') + ' \\end{array}\\right)'
}

/** Rang et cohérence d'un système 3 × 3 (Gauss exact sur des rationnels flottants bornés). */
function rangs(plans) {
  var M = plans.map(function (p) { return p.slice() }), r = 0
  for (var c = 0; c < 3 && r < 3; c++) {
    var p = -1
    for (var i = r; i < 3; i++) if (Math.abs(M[i][c]) > 1e-9) { p = i; break }
    if (p < 0) continue
    var t = M[r]; M[r] = M[p]; M[p] = t
    for (var k = 0; k < 3; k++) if (k !== r) { var f = M[k][c] / M[r][c]; for (var j = 0; j < 4; j++) M[k][j] -= f * M[r][j] }
    r++
  }
  var incoherent = M.some(function (l) { return Math.abs(l[0]) + Math.abs(l[1]) + Math.abs(l[2]) < 1e-9 && Math.abs(l[3]) > 1e-9 })
  return { rang: r, incoherent: incoherent }
}

class SystemeTroisPlansWidget extends HTMLElement {
  constructor() {
    super()
    var sh = this.attachShadow({ mode: 'open' })
    sh.appendChild(styleKatex())
    sh.appendChild(TEMPLATE.content.cloneNode(true))
    this._sh = sh
    this._svg = sh.getElementById('svg')
    this._vue = { cav: true, fuite: 30, yaw: 30, pitch: 20 }
    this._i = 0
  }

  connectedCallback() {
    if (this._pret) return
    this._pret = true
    var self = this, sh = this._sh
    var rendre = function () { self._rendre() }
    brancherRotation(sh, this._svg, this._vue, rendre)
    sh.querySelectorAll('[data-cas]').forEach(function (b) {
      b.addEventListener('click', function () { self._i = +b.getAttribute('data-cas'); rendre() })
    })
    sh.getElementById('reset').addEventListener('click', function () { self._i = 0; self._vue.cav = true; rendre() })
    this._rendre()
  }

  /** Nature recalculée (exposée pour les tests) : 'point', 'droite', 'plan' ou 'aucun'. */
  _analyse() {
    var r = rangs(CAS[this._i].plans)
    return r.incoherent ? 'aucun' : r.rang === 3 ? 'point' : r.rang === 2 ? 'droite' : 'plan'
  }

  _rendre() {
    var sh = this._sh, cas = CAS[this._i]
    var scene = { cube: false, centre: [0, 0, 0], rayon: 4.1, polys: [], segs: [], points: [], centreEtiquettes: [0, 0, 0] }
    ajouterAxes(scene, 3.4, false)
    var noms = ['α', 'β', 'γ']
    cas.plans.forEach(function (p, k) {
      var poly = planScene(p.slice(0, 3), p[3], B)
      if (poly.length >= 3) {
        scene.polys.push({ pts: poly, cls: CLASSES[k] })
        scene.points.push({ X: poly[k % poly.length], nom: noms[k], cls: 'pt-cache', r: 0.1, etiq: 'etiq etiq-p', decalage: 12 })
      }
    })
    if (cas.sol.type !== 'plan') {
      for (var a = 0; a < 3; a++) for (var b = a + 1; b < 3; b++) {
        var pa = cas.plans[a], pb = cas.plans[b]
        var dr = droitePlans(pa.slice(0, 3), pa[3], pb.slice(0, 3), pb[3])
        if (!dr) continue
        var s = droiteScene(dr.P, dr.u, B)
        if (s) scene.segs.push({ a: s[0], b: s[1], cls: cas.sol.type === 'droite' ? 'inter' : 'trace-paire' })
      }
    }
    if (cas.sol.type === 'point') scene.points.push({ X: R3(cas.sol.P[0], cas.sol.P[1], cas.sol.P[2]), nom: 'I', cls: 'pt-inter', r: 5.5, etiq: 'etiq etiq-m', decalage: 15 })
    EC.dessiner(this._svg, this._vue, scene, LARG, HAUT)

    var i = this._i
    sh.querySelectorAll('[data-cas]').forEach(function (bt) { bt.setAttribute('aria-pressed', +bt.getAttribute('data-cas') === i ? 'true' : 'false') })
    var systeme = texSysteme(cas.plans.map(function (p) { return texCombinaison(p.slice(0, 3), ['x', 'y', 'z']) + ' = ' + p[3] }))
    sh.getElementById('carte').innerHTML =
      '<div class="verdict">' + cas.nom + '</div>' +
      '<div>' + tex(systeme) + '</div>' +
      '<div class="matrice">Méthode de Gauss : ' + tex(cas.ops) + '</div>' +
      '<div class="matrice">' + tex(texMatrice(cas.plans)) + ' devient ' + tex(texMatrice(cas.ech)) + '</div>' +
      '<div>' + cas.conclusion + '</div>'
  }
}

export var CAS_TROIS_PLANS = CAS

if (!customElements.get('systeme-trois-plans-widget')) customElements.define('systeme-trois-plans-widget', SystemeTroisPlansWidget)
