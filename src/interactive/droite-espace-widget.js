/* ================================================================
 * <droite-espace-widget> — atelier « Une droite de l'espace »
 * (5e (6h), « Géométrie analytique de l'espace », point « Équations
 * paramétriques » ; manuel : explorations 1 et 2, synthèses 1 à 3).
 * On règle le point A et le vecteur directeur u (entiers de −2 à 2), puis
 * le paramètre λ (de −2 à 2, pas de 0,1) : P = A + λu parcourt la droite.
 * Le panneau donne les équations paramétriques, les coordonnées de P et
 * des équations cartésiennes (trois cas selon les composantes nulles de u).
 * u nul : refus motivé (ce n'est pas un vecteur directeur). Fenêtre FIXE.
 * Rotation au doigt, aux boutons, aux flèches ; « C » = vue cavalière.
 * ================================================================ */
import { R3, ajouterAxes, dessinerFleches, curseur, tex, styleKatex, brancherRotation, CSS_ANALYTIQUE, EC, droiteScene, texAffine, texSysteme, texPoint } from './analytique-commun.js'
import { texNombre } from './katex-shadow.js'

var LARG = 340, HAUT = 320, B = 3.4

var TEMPLATE = document.createElement('template')
TEMPLATE.innerHTML =
  '<style>' + EC.CSS + CSS_ANALYTIQUE + '</style>' +
  '<div class="graphe-zone"><svg id="svg" viewBox="0 0 ' + LARG + ' ' + HAUT + '" role="img" aria-label="Repère de l\'espace, droite d, point A, vecteur directeur u et point P ; flèches du clavier pour tourner"></svg></div>' +
  EC.boutonsRotation(true) +
  '<div class="carte calcul" id="carte" aria-live="polite"></div>' +
  '<div class="curseurs">' +
  '<div class="titre-curseurs c-v2">Le paramètre</div>' +
  curseur('l', 'λ', -2, 2, 0.1) +
  '<div class="titre-curseurs">Le point A</div>' +
  curseur('ax', 'x de A', -2, 2, 1) + curseur('ay', 'y de A', -2, 2, 1) + curseur('az', 'z de A', -2, 2, 1) +
  '<div class="titre-curseurs c-v1">Le vecteur directeur u</div>' +
  curseur('ux', 'x de u', -2, 2, 1) + curseur('uy', 'y de u', -2, 2, 1) + curseur('uz', 'z de u', -2, 2, 1) +
  '</div>' +
  '<div class="etapes">' +
  '<button class="btn" type="button" data-pre="cours">Exemple du cours</button>' +
  '<button class="btn" type="button" data-pre="oz">Parallèle à Oz</button>' +
  '<button class="btn" type="button" data-pre="zero">Une composante nulle</button>' +
  '</div>' +
  '<div class="bas"><button class="btn btn-reset" type="button" id="reset">Réinitialiser</button></div>'

var PRE = { cours: [[1, -1, 1], [1, 2, -1]], oz: [[2, 1, -1], [0, 0, 2]], zero: [[1, 1, 1], [2, 0, 1]] }

class DroiteEspaceWidget extends HTMLElement {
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

  _defauts() { this._A = PRE.cours[0].slice(); this._u = PRE.cours[1].slice(); this._l = 1 }

  connectedCallback() {
    if (this._pret) return
    this._pret = true
    var self = this, sh = this._sh
    var rendre = function () { self._rendre() }
    brancherRotation(sh, this._svg, this._vue, rendre)
    sh.getElementById('l').addEventListener('input', function (e) { self._l = Math.round(+e.target.value * 10) / 10; rendre() })
    ;['x', 'y', 'z'].forEach(function (c, k) {
      sh.getElementById('a' + c).addEventListener('input', function (e) { self._A[k] = Math.round(+e.target.value); rendre() })
      sh.getElementById('u' + c).addEventListener('input', function (e) { self._u[k] = Math.round(+e.target.value); rendre() })
    })
    sh.querySelectorAll('[data-pre]').forEach(function (b) {
      b.addEventListener('click', function () { var p = PRE[b.getAttribute('data-pre')]; self._A = p[0].slice(); self._u = p[1].slice(); self._majCurseurs(); rendre() })
    })
    sh.getElementById('reset').addEventListener('click', function () { self._defauts(); self._vue.cav = true; self._majCurseurs(); rendre() })
    this._majCurseurs()
    this._rendre()
  }

  _majCurseurs() {
    var sh = this._sh
    sh.getElementById('l').value = this._l
    ;['x', 'y', 'z'].forEach(function (c, k) { sh.getElementById('a' + c).value = this._A[k]; sh.getElementById('u' + c).value = this._u[k] }, this)
  }

  /** P, nullité de u, équations (exposé pour les tests). */
  _analyse() {
    var A = this._A, u = this._u, l = this._l
    var nul = u.every(function (c) { return c === 0 })
    var P = [A[0] + l * u[0], A[1] + l * u[1], A[2] + l * u[2]].map(function (v) { return Math.round(v * 100) / 100 })
    return { nul: nul, P: P, zeros: u.filter(function (c) { return c === 0 }).length }
  }

  _cartesiennes() {
    var A = this._A, u = this._u, L = ['x', 'y', 'z']
    var ecart = function (k) { return A[k] === 0 ? L[k] : L[k] + (A[k] < 0 ? ' + ' + (-A[k]) : ' - ' + A[k]) }
    var quotient = function (k) { return u[k] === 1 ? ecart(k) : '\\dfrac{' + ecart(k) + '}{' + u[k] + '}' }
    var fixes = [], libres = []
    for (var k = 0; k < 3; k++) (u[k] === 0 ? fixes : libres).push(k)
    var lignes = fixes.map(function (k) { return L[k] + ' = ' + A[k] })
    if (libres.length >= 2) lignes.push(libres.map(quotient).join(' = '))
    return lignes.length === 1 ? lignes[0] : texSysteme(lignes)
  }

  _rendre() {
    var sh = this._sh, A = this._A, u = this._u, r = this._analyse()
    var scene = { cube: false, centre: [0, 0, 0], rayon: 4.2, polys: [], segs: [], points: [], centreEtiquettes: [0, 0, 0] }
    ajouterAxes(scene, 3.4)
    var As = R3(A[0], A[1], A[2])
    var fl = []
    if (!r.nul) {
      var seg = droiteScene(A, u, B)
      if (seg) scene.segs.push({ a: seg[0], b: seg[1], cls: 'd2' })
      var Ps = R3(r.P[0], r.P[1], r.P[2])
      fl.push({ a: As, b: EC.add(As, R3(u[0], u[1], u[2])), cls: 'v1', nom: 'u⃗', etiq: 'etiq-v1', decalage: -14 })
      if (Math.abs(this._l) > 0.05) scene.segs.push({ a: As, b: Ps, cls: 'vx' })
      scene.points.push({ X: Ps, nom: 'P', cls: 'pt-inter', r: 5, etiq: 'etiq etiq-m', decalage: 15 })
      if (seg) scene.points.push({ X: seg[1], nom: 'd', cls: 'pt-cache', r: 0.1, etiq: 'etiq etiq-d2', decalage: 10 })
    }
    scene.points.push({ X: As, nom: 'A', cls: 'pt-a', r: 4, etiq: 'etiq', decalage: 14 })
    var rendu = EC.dessiner(this._svg, this._vue, scene, LARG, HAUT)
    dessinerFleches(this._svg, rendu.P2, fl)

    sh.getElementById('l-v').textContent = String(this._l).replace('.', ',').replace('-', '−')
    ;['x', 'y', 'z'].forEach(function (c, k) {
      sh.getElementById('a' + c + '-v').textContent = String(A[k]).replace('-', '−')
      sh.getElementById('u' + c + '-v').textContent = String(u[k]).replace('-', '−')
    })
    var carte = sh.getElementById('carte')
    if (r.nul) {
      carte.innerHTML = '<div class="verdict">u est le vecteur nul</div><div>Un vecteur directeur n\'est jamais nul : avec ' + tex('\\vec{u} = \\vec{0}') + ', le point P reste en A, quel que soit λ. Il n\'y a pas de droite. Change une composante de u.</div>'
      return
    }
    var para = texSysteme([0, 1, 2].map(function (k) { return 'xyz'[k] + ' = ' + texAffine(A[k], u[k], '\\lambda') }))
    var cas = r.zeros === 0 ? 'Aucune composante de u n\'est nulle : on égale les trois quotients.' : r.zeros === 1 ? 'Une composante de u est nulle : la coordonnée correspondante reste fixe.' : 'Deux composantes de u sont nulles : la droite est parallèle à un axe.'
    carte.innerHTML = '<div class="verdict">' + tex('d \\equiv ' + para) + '</div>' +
      '<div>Pour ' + tex('\\lambda = ' + texNombre(this._l, 1)) + ' : ' + tex('P' + texPoint(r.P.map(function (v) { return texNombre(v, 2) }))) + '. ' +
      (Math.abs(this._l) < 0.05 ? 'C\'est le point A.' : 'On part de A et on avance de ' + tex(texNombre(this._l, 1) + '\\,\\vec{u}') + '.') + '</div>' +
      '<div>Équations cartésiennes : ' + tex(this._cartesiennes()) + '. ' + cas + '</div>'
  }
}

if (!customElements.get('droite-espace-widget')) customElements.define('droite-espace-widget', DroiteEspaceWidget)
