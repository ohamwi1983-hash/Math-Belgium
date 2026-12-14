/* ================================================================
 * <traces-plan-widget> — atelier « Les traces d'un plan »
 * (5e (6h), « Géométrie analytique de l'espace », point « Traces d'un
 * plan » ; manuel : explorations 4 et 6, synthèse 15, exercice 3).
 * On règle a, b, c (entiers de −6 à 6) et d (de −12 à 12) du plan
 * ax + by + cz = d. Le plan est dessiné dans une boîte, avec ses points
 * sur les axes (A, B, C) et ses traces sur les plans xOy, yOz, xOz. Un
 * coefficient nul : plan parallèle à un axe ; deux : parallèle à un plan
 * du repère ; d = 0 : le plan passe par O. a = b = c = 0 : refus motivé.
 * Fenêtre FIXE. Rotation au doigt, aux boutons, aux flèches.
 * ================================================================ */
import { R3, ajouterAxes, curseur, tex, styleKatex, brancherRotation, CSS_ANALYTIQUE, EC, planScene, droiteScene, texCombinaison, texFraction } from './analytique-commun.js'

var LARG = 340, HAUT = 320, B = 4.6

var TEMPLATE = document.createElement('template')
TEMPLATE.innerHTML =
  '<style>' + EC.CSS + CSS_ANALYTIQUE + '</style>' +
  '<div class="graphe-zone"><svg id="svg" viewBox="0 0 ' + LARG + ' ' + HAUT + '" role="img" aria-label="Repère de l\'espace et plan d\'équation ax + by + cz = d avec ses traces ; flèches du clavier pour tourner"></svg></div>' +
  EC.boutonsRotation(true) +
  '<div class="carte calcul" id="carte" aria-live="polite"></div>' +
  '<div class="curseurs">' +
  curseur('a', 'Coefficient a', -6, 6, 1) + curseur('b', 'Coefficient b', -6, 6, 1) + curseur('c', 'Coefficient c', -6, 6, 1) + curseur('d', 'Second nombre d', -12, 12, 1) +
  '</div>' +
  '<div class="etapes">' +
  '<button class="btn" type="button" data-pre="t1">4x + 6y + 3z = 12</button>' +
  '<button class="btn" type="button" data-pre="t2">4x + 3z = 12</button>' +
  '<button class="btn" type="button" data-pre="t3">z = 2</button>' +
  '<button class="btn" type="button" data-pre="t4">x + y + z = 4</button>' +
  '</div>' +
  '<div class="bas"><button class="btn btn-reset" type="button" id="reset">Réinitialiser</button></div>'

var PRE = { t1: [4, 6, 3, 12], t2: [4, 0, 3, 12], t3: [0, 0, 1, 2], t4: [1, 1, 1, 4] }
var AXES = ['Ox', 'Oy', 'Oz'], PLANS = ['yOz', 'xOz', 'xOy'], NOMS = ['A', 'B', 'C']

class TracesPlanWidget extends HTMLElement {
  constructor() {
    super()
    var sh = this.attachShadow({ mode: 'open' })
    sh.appendChild(styleKatex())
    sh.appendChild(TEMPLATE.content.cloneNode(true))
    this._sh = sh
    this._svg = sh.getElementById('svg')
    this._vue = { cav: true, fuite: 30, yaw: 30, pitch: 20 }
    this._defauts()
  }

  _defauts() { this._p = PRE.t1.slice() }

  connectedCallback() {
    if (this._pret) return
    this._pret = true
    var self = this, sh = this._sh
    var rendre = function () { self._rendre() }
    brancherRotation(sh, this._svg, this._vue, rendre)
    ;['a', 'b', 'c', 'd'].forEach(function (id, k) {
      sh.getElementById(id).addEventListener('input', function (e) { self._p[k] = Math.round(+e.target.value); rendre() })
    })
    sh.querySelectorAll('[data-pre]').forEach(function (b) {
      b.addEventListener('click', function () { self._p = PRE[b.getAttribute('data-pre')].slice(); self._majCurseurs(); rendre() })
    })
    sh.getElementById('reset').addEventListener('click', function () { self._defauts(); self._vue.cav = true; self._majCurseurs(); rendre() })
    this._majCurseurs()
    this._rendre()
  }

  _majCurseurs() {
    var sh = this._sh
    ;['a', 'b', 'c', 'd'].forEach(function (id, k) { sh.getElementById(id).value = this._p[k] }, this)
  }

  /** Points sur les axes et nature du plan (exposé pour les tests). */
  _analyse() {
    var p = this._p, n = p.slice(0, 3), d = p[3]
    var nuls = n.filter(function (c) { return c === 0 }).length
    var axes = n.map(function (c, k) { return c === 0 ? null : { k: k, num: d, den: c, val: d / c } })
    return { nul: nuls === 3, nuls: nuls, axes: axes }
  }

  _rendre() {
    var sh = this._sh, p = this._p, n = p.slice(0, 3), d = p[3], r = this._analyse()
    var scene = { cube: false, centre: [0, 0, 0], rayon: 5.6, polys: [], segs: [], points: [], centreEtiquettes: [0, 0, 0] }
    ajouterAxes(scene, 5, false)
    if (!r.nul) {
      var poly = planScene(n, d, B)
      if (poly.length >= 3) scene.polys.push({ pts: poly, cls: 'plan' })
      // traces sur les trois plans du repère : plan ∩ {coordonnée k = 0}
      for (var k = 0; k < 3; k++) {
        var e = [0, 0, 0]; e[k] = 1
        var u = [n[1] * e[2] - n[2] * e[1], n[2] * e[0] - n[0] * e[2], n[0] * e[1] - n[1] * e[0]]
        if (u[0] * u[0] + u[1] * u[1] + u[2] * u[2] < 1e-9) continue
        // un point de la trace : dans le plan coordonnée k = 0, résoudre les deux autres coordonnées
        var i = (k + 1) % 3, j = (k + 2) % 3, P0 = [0, 0, 0]
        if (n[i] !== 0) P0[i] = d / n[i]; else P0[j] = d / n[j]
        var s = droiteScene(P0, u, B)
        if (s) scene.segs.push({ a: s[0], b: s[1], cls: 'trace-plan' })
      }
      r.axes.forEach(function (ax) {
        if (!ax || Math.abs(ax.val) > B) return
        var X = [0, 0, 0]; X[ax.k] = ax.val
        scene.points.push({ X: R3(X[0], X[1], X[2]), nom: NOMS[ax.k], cls: 'pt-a', r: 4.2, etiq: 'etiq etiq-d', decalage: 14 })
      })
      if (poly.length >= 3) scene.points.push({ X: poly[0], nom: 'π', cls: 'pt-cache', r: 0.1, etiq: 'etiq etiq-p', decalage: 12 })
    }
    EC.dessiner(this._svg, this._vue, scene, LARG, HAUT)

    ;['a', 'b', 'c', 'd'].forEach(function (id, k) { sh.getElementById(id + '-v').textContent = String(p[k]).replace('-', '−') })
    var carte = sh.getElementById('carte')
    if (r.nul) {
      carte.innerHTML = '<div class="verdict">a, b et c sont nuls</div><div>L\'équation devient ' + tex('0 = ' + d) + '. ' +
        (d === 0 ? 'Tous les points de l\'espace la vérifient.' : 'Aucun point ne la vérifie.') + ' Ce n\'est pas l\'équation d\'un plan.</div>'
      return
    }
    var eq = texCombinaison(n, ['x', 'y', 'z']) + ' = ' + d
    var lignes = r.axes.map(function (ax, k) {
      if (!ax) return 'Pas de terme en ' + 'xyz'[k] + ' : le plan ne coupe pas l\'axe ' + AXES[k] + ' (sauf s\'il le contient).'
      var X = ['0', '0', '0']; X[k] = texFraction(ax.num, ax.den)
      return 'Sur l\'axe ' + AXES[k] + ' : ' + tex(NOMS[k] + '(' + X.join('\\,;') + ')') + (Math.abs(ax.val) > B ? ' (hors de la figure)' : '') + '.'
    })
    var nature
    if (r.nuls === 2) {
      var k2 = n.findIndex(function (c) { return c !== 0 })
      nature = 'Deux coefficients sont nuls : le plan est parallèle au plan ' + PLANS[k2] + (d === 0 ? ' — c\'est le plan ' + PLANS[k2] + ' lui-même.' : '.')
    } else if (r.nuls === 1) {
      var k1 = n.indexOf(0)
      nature = 'Un coefficient est nul : le plan est parallèle à l\'axe ' + AXES[k1] + (d === 0 ? ', et il contient cet axe.' : '.')
    } else nature = d === 0 ? 'Le plan passe par l\'origine O : ses trois points sur les axes sont confondus en O.' : 'Le plan coupe les trois axes : le triangle ABC le représente, ses côtés sont les traces.'
    carte.innerHTML = '<div class="verdict">' + tex('\\pi \\equiv ' + eq) + '</div>' +
      '<div>' + lignes.join('<br>') + '</div><div>' + nature + '</div>'
  }
}

if (!customElements.get('traces-plan-widget')) customElements.define('traces-plan-widget', TracesPlanWidget)
