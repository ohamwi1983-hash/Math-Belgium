/* ================================================================
 * <repere-espace-widget> — atelier « Placer un point dans l'espace »
 * (5e (6h), « Géométrie vectorielle du plan et de l'espace », point 1 ;
 * manuel : explorations 1 et 2, synthèse 1).
 * Trois curseurs (abscisse, ordonnée, cote, entiers de −3 à 3) placent
 * le point P. On voit P′ (projeté de P sur le plan xOy, parallèlement à
 * Oz), le chemin O → P′ → P et le parallélépipède construit sur les
 * coordonnées. Le panneau dit où est P (au-dessus ⁄ en dessous du sol,
 * dans un plan de coordonnées, sur un axe) et donne |OP|. Fenêtre FIXE.
 * Rotation au doigt, aux boutons, aux flèches ; « C » = vue cavalière.
 * ================================================================ */
import { R3, ajouterAxes, curseur, tex, styleKatex, brancherRotation, texRacine, CSS_VECTORIELLE, EC } from './vectorielle-commun.js'

var LARG = 340, HAUT = 320

var TEMPLATE = document.createElement('template')
TEMPLATE.innerHTML =
  '<style>' + EC.CSS + CSS_VECTORIELLE + '</style>' +
  '<div class="graphe-zone"><svg id="svg" viewBox="0 0 ' + LARG + ' ' + HAUT + '" role="img" aria-label="Repère de l\'espace, point P et son parallélépipède ; flèches du clavier pour tourner"></svg></div>' +
  EC.boutonsRotation(true) +
  '<div class="carte" id="carte" aria-live="polite"></div>' +
  '<div class="curseurs">' +
  curseur('x', 'Abscisse x', -3, 3, 1) +
  curseur('y', 'Ordonnée y', -3, 3, 1) +
  curseur('z', 'Cote z', -3, 3, 1) +
  '</div>' +
  '<div class="etapes">' +
  '<button class="btn" type="button" id="pave" aria-pressed="true">Cacher le parallélépipède</button>' +
  '</div>' +
  '<div class="bas"><button class="btn btn-reset" type="button" id="reset">Réinitialiser</button></div>'

class RepereEspaceWidget extends HTMLElement {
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

  _defauts() {
    this._P = [1, 2, 3]
    this._pave = true
  }

  connectedCallback() {
    if (this._pret) return
    this._pret = true
    var self = this, sh = this._sh
    var rendre = function () { self._rendre() }
    brancherRotation(sh, this._svg, this._vue, rendre)
    ;['x', 'y', 'z'].forEach(function (id, k) {
      sh.getElementById(id).addEventListener('input', function (e) { self._P[k] = Math.round(+e.target.value); rendre() })
    })
    sh.getElementById('pave').addEventListener('click', function () { self._pave = !self._pave; rendre() })
    sh.getElementById('reset').addEventListener('click', function () {
      self._defauts(); self._vue.cav = true
      self._majCurseurs(); rendre()
    })
    this._majCurseurs()
    this._rendre()
  }

  _majCurseurs() {
    var sh = this._sh
    ;['x', 'y', 'z'].forEach(function (id, k) { sh.getElementById(id).value = this._P[k] }, this)
  }

  /** Où est P ? (exposé pour les tests) */
  _analyse() {
    var x = this._P[0], y = this._P[1], z = this._P[2]
    var nuls = [x, y, z].filter(function (c) { return c === 0 }).length
    var ou
    if (nuls === 3) ou = 'P est l\'origine O du repère.'
    else if (nuls === 2) ou = 'P est sur l\'axe ' + (x !== 0 ? 'Ox (des abscisses)' : y !== 0 ? 'Oy (des ordonnées)' : 'Oz (des cotes)') + ' : ses deux autres coordonnées sont nulles.'
    else if (nuls === 1) ou = 'P est dans le plan ' + (z === 0 ? 'xOy : sa cote est nulle, il est sur le « sol ».' : x === 0 ? 'yOz : son abscisse est nulle.' : 'zOx : son ordonnée est nulle.')
    else ou = 'P est ' + (z > 0 ? 'au-dessus' : 'en dessous') + ' du plan xOy. C\'est un sommet du parallélépipède construit sur ses coordonnées, d\'arêtes ' + Math.abs(x) + ', ' + Math.abs(y) + ' et ' + Math.abs(z) + '.'
    return { nuls: nuls, texte: ou, carre: x * x + y * y + z * z }
  }

  _rendre() {
    var sh = this._sh, P = this._P, r = this._analyse()
    var x = P[0], y = P[1], z = P[2]
    var scene = { cube: false, centre: [0, 0, 0], rayon: 4.3, polys: [], segs: [], points: [], centreEtiquettes: [0.3, -0.3, 0.6] }
    ajouterAxes(scene, 3.6)
    var S = [R3(0, 0, 0), R3(x, 0, 0), R3(x, y, 0), R3(0, y, 0), R3(0, 0, z), R3(x, 0, z), R3(x, y, z), R3(0, y, z)]
    if (this._pave && r.nuls < 3) {
      ;[[1, 2], [2, 3], [4, 5], [5, 6], [6, 7], [7, 4], [1, 5], [2, 6], [3, 7]].forEach(function (a) {
        if (EC.dot(EC.sub(S[a[0]], S[a[1]]), EC.sub(S[a[0]], S[a[1]])) > 1e-9) scene.segs.push({ a: S[a[0]], b: S[a[1]], cls: 'trace' })
      })
    }
    var Pp = R3(x, y, 0), PP = R3(x, y, z)
    if (x !== 0 || y !== 0) scene.segs.push({ a: [0, 0, 0], b: Pp, cls: 'd1x' })
    if (z !== 0) scene.segs.push({ a: Pp, b: PP, cls: 'd1' })
    if (z !== 0 && (x !== 0 || y !== 0)) scene.points.push({ X: Pp, nom: "P′", cls: 'pt-a', r: 3.4, etiq: 'etiq etiq-d', decalage: 14 })
    scene.points.push({ X: PP, nom: 'P', cls: 'pt-inter', r: 5, etiq: 'etiq etiq-m', decalage: 15 })
    EC.dessiner(this._svg, this._vue, scene, LARG, HAUT)

    ;['x', 'y', 'z'].forEach(function (id, k) { sh.getElementById(id + '-v').textContent = String(P[k]).replace('-', '−') })
    var coord = function (a, b, c) { return '(' + [a, b, c].join('\\,;') + ')' }
    var carte = sh.getElementById('carte')
    carte.innerHTML = '<div class="verdict">' + tex('P' + coord(x, y, z)) + '</div>' +
      '<div>' + r.texte + '</div>' +
      (z !== 0 && (x !== 0 || y !== 0) ? '<div>Son projeté sur le sol est ' + tex("P'" + coord(x, y, 0)) + ' : on part de O, on va jusqu\'à P′, puis on ' + (z > 0 ? 'monte' : 'descend') + ' de ' + Math.abs(z) + '.</div>' : '') +
      (r.nuls < 3 ? '<div>Distance à l\'origine : ' + tex('|OP| = \\sqrt{' + r.carre + '}' + (texRacine(r.carre) !== '\\sqrt{' + r.carre + '}' ? ' = ' + texRacine(r.carre) : '')) + '</div>' : '')
    var bp = sh.getElementById('pave')
    bp.setAttribute('aria-pressed', this._pave ? 'true' : 'false')
    bp.textContent = this._pave ? 'Cacher le parallélépipède' : 'Montrer le parallélépipède'
  }
}

if (!customElements.get('repere-espace-widget')) customElements.define('repere-espace-widget', RepereEspaceWidget)
