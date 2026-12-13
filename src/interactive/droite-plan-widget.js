/* ================================================================
 * <droite-plan-widget> — atelier « Deux équerres suffisent »
 * (5e (6h), « Orthogonalité dans l'espace », point 2 ; manuel :
 * exploration 2 (la porte), critère 9.3).
 * Un plan α (horizontal), son point P, deux droites sécantes a et b de α
 * par P (angle de 60° entre elles) et une troisième droite c de α par P,
 * qu'on fait tourner. La droite d part de P : on règle son inclinaison
 * (angle avec la verticale) et son orientation. L'atelier mesure les
 * angles de d avec a, b et c. Quand les deux premiers sont droits, d est
 * verticale et le troisième l'est toujours ; un seul angle droit ne
 * suffit pas (boutons « d ⊥ a seulement », « d ⊥ b seulement »).
 * Fenêtre FIXE (centre et rayon fixes : la figure ne se recadre pas
 * quand on tourne). Rotation au doigt, aux boutons, aux flèches.
 * Dépend de window.EspaceCommun (moteur 3D de la 4e).
 * ================================================================ */
import { brancherRotation, carreAngleDroit, angleDroites, CSS_ORTHO } from './orthogonalite-commun.js'

var EC = window.EspaceCommun
var LARG = 340, HAUT = 300
var DEG = Math.PI / 180
var COTE = 2.6
var DIR_A = [1, 0, 0]
var DIR_B = [Math.cos(60 * DEG), Math.sin(60 * DEG), 0]

function curseur(id, libelle, min, max, pas) {
  return '<div class="curseur"><label for="' + id + '">' + libelle + '</label>' +
    '<input type="range" id="' + id + '" min="' + min + '" max="' + max + '" step="' + pas + '">' +
    '<output id="' + id + '-v"></output></div>'
}

var TEMPLATE = document.createElement('template')
TEMPLATE.innerHTML =
  '<style>' + EC.CSS + CSS_ORTHO + '</style>' +
  '<div class="graphe-zone"><svg id="svg" viewBox="0 0 ' + LARG + ' ' + HAUT + '" role="img" aria-label="Plan alpha, droites a, b, c et droite d ; flèches du clavier pour tourner"></svg></div>' +
  EC.boutonsRotation(false) +
  '<div class="mesures" aria-live="polite">' +
  '<div class="mesure" id="m-a">angle (d, a)<b id="v-a"></b></div>' +
  '<div class="mesure" id="m-b">angle (d, b)<b id="v-b"></b></div>' +
  '<div class="mesure" id="m-c">angle (d, c)<b id="v-c"></b></div>' +
  '</div>' +
  '<div class="carte" id="carte" aria-live="polite"></div>' +
  '<div class="curseurs">' +
  curseur('phi', 'Inclinaison de d', 0, 70, 1) +
  curseur('psi', 'Orientation de d', 0, 355, 5) +
  curseur('gam', 'Direction de c', 0, 175, 5) +
  '</div>' +
  '<div class="etapes" role="group" aria-label="Positions de d">' +
  '<button class="btn" type="button" id="seul-a">d ⊥ a seulement</button>' +
  '<button class="btn" type="button" id="seul-b">d ⊥ b seulement</button>' +
  '<button class="btn" type="button" id="verticale">d ⊥ a et d ⊥ b</button>' +
  '</div>' +
  '<div class="legende">Inclinaison : angle de d avec la verticale. Les angles entre droites sont mesurés entre 0° et 90°.</div>' +
  '<div class="bas"><button class="btn btn-reset" type="button" id="reset">Réinitialiser</button></div>'

class DroitePlanWidget extends HTMLElement {
  constructor() {
    super()
    var sh = this.attachShadow({ mode: 'open' })
    sh.appendChild(TEMPLATE.content.cloneNode(true))
    this._sh = sh
    this._svg = sh.getElementById('svg')
    this._vue = { cav: false, fuite: 30, yaw: 24, pitch: 22 }
    this._defauts()
  }

  _defauts() {
    this._phi = 25
    this._psi = 30
    this._gam = 120
  }

  connectedCallback() {
    if (this._pret) return
    this._pret = true
    var self = this, sh = this._sh
    var rendre = function () { self._rendre() }
    brancherRotation(sh, this._svg, this._vue, rendre)
    ;[['phi', '_phi'], ['psi', '_psi'], ['gam', '_gam']].forEach(function (c) {
      sh.getElementById(c[0]).addEventListener('input', function (e) { self[c[1]] = +e.target.value; rendre() })
    })
    sh.getElementById('seul-a').addEventListener('click', function () { self._phi = 35; self._psi = 90; self._majCurseurs(); rendre() })
    sh.getElementById('seul-b').addEventListener('click', function () { self._phi = 35; self._psi = 150; self._majCurseurs(); rendre() })
    sh.getElementById('verticale').addEventListener('click', function () { self._phi = 0; self._majCurseurs(); rendre() })
    sh.getElementById('reset').addEventListener('click', function () {
      self._defauts(); self._vue.cav = false; self._vue.yaw = 24; self._vue.pitch = 22
      self._majCurseurs(); rendre()
    })
    this._majCurseurs()
    this._rendre()
  }

  _majCurseurs() {
    var sh = this._sh
    sh.getElementById('phi').value = this._phi
    sh.getElementById('psi').value = this._psi
    sh.getElementById('gam').value = this._gam
  }

  /** Directions et angles (exposé pour les tests). */
  _analyse() {
    var ph = this._phi * DEG, ps = this._psi * DEG, g = this._gam * DEG
    var w = [Math.sin(ph) * Math.cos(ps), Math.sin(ph) * Math.sin(ps), Math.cos(ph)]
    var c = [Math.cos(g), Math.sin(g), 0]
    var an = { a: angleDroites(w, DIR_A), b: angleDroites(w, DIR_B), c: angleDroites(w, c) }
    var droit = function (x) { return Math.abs(x - 90) < 0.05 }
    return { w: w, c: c, an: an, droitA: droit(an.a), droitB: droit(an.b), droitC: droit(an.c) }
  }

  _rendre() {
    var sh = this._sh, r = this._analyse()
    var P = [0, 0, 0]
    var scene = { cube: false, centre: [0, 0, 0.7], rayon: 3.1, polys: [], segs: [], points: [] }
    scene.polys.push({ pts: [[-COTE, -COTE, 0], [COTE, -COTE, 0], [COTE, COTE, 0], [-COTE, COTE, 0]], cls: 'plan' })
    var L = 2.3
    var seg = function (dir, cls) { scene.segs.push({ a: EC.mul(-L, dir), b: EC.mul(L, dir), cls: cls }) }
    seg(DIR_A, 'arete')
    seg(DIR_B, 'd2')
    seg(r.c, 'ok')
    // d : au-dessus du plan en trait plein, en dessous en pointillés
    scene.segs.push({ a: P, b: EC.mul(2.6, r.w), cls: 'd1' })
    scene.segs.push({ a: P, b: EC.mul(-1.1, r.w), cls: 'd1x' })
    if (r.droitA) carreAngleDroit(P, DIR_A, r.w, 0.32, 'angle-ok').forEach(function (s) { scene.segs.push(s) })
    if (r.droitB) carreAngleDroit(P, DIR_B, r.w, 0.32, 'angle-ok').forEach(function (s) { scene.segs.push(s) })
    if (r.droitC) carreAngleDroit(P, r.c, r.w, 0.32, 'angle-ok').forEach(function (s) { scene.segs.push(s) })
    scene.points.push({ X: P, nom: 'P', cls: 'pt', r: 3.6, etiq: 'etiq', decalage: 16 })
    scene.points.push({ X: EC.mul(L, DIR_A), nom: 'a', cls: 'pt', r: 0.1, etiq: 'etiq', decalage: 12 })
    scene.points.push({ X: EC.mul(L, DIR_B), nom: 'b', cls: 'pt', r: 0.1, etiq: 'etiq etiq-d2', decalage: 12 })
    scene.points.push({ X: EC.mul(L, r.c), nom: 'c', cls: 'pt', r: 0.1, etiq: 'etiq etiq-ok', decalage: 12 })
    scene.points.push({ X: EC.mul(2.6, r.w), nom: 'd', cls: 'pt', r: 0.1, etiq: 'etiq etiq-d', decalage: 12 })
    scene.points.push({ X: [-COTE, -COTE, 0], nom: 'α', cls: 'pt', r: 0.1, etiq: 'etiq etiq-p', decalage: 14 })
    EC.dessiner(this._svg, this._vue, scene, LARG, HAUT)

    var fmt = function (x) { return Math.abs(x - 90) < 0.05 ? '90°' : String(Math.round(x * 10) / 10).replace('.', ',') + '°' }
    ;['a', 'b', 'c'].forEach(function (k) {
      sh.getElementById('v-' + k).textContent = fmt(r.an[k])
      sh.getElementById('m-' + k).classList.toggle('ok', r['droit' + k.toUpperCase()])
    })
    sh.getElementById('phi-v').textContent = this._phi + '°'
    sh.getElementById('psi-v').textContent = this._psi + '°'
    sh.getElementById('gam-v').textContent = this._gam + '°'
    var carte = sh.getElementById('carte')
    var html
    if (r.droitA && r.droitB) {
      html = '<div class="verdict">d ⊥ α</div><div>d est orthogonale à a et à b, deux droites sécantes de α. Par le critère, d est perpendiculaire à α. Fais tourner c : l\'angle reste droit, pour toutes les directions.</div>'
    } else if (r.droitA || r.droitB) {
      html = '<div class="verdict">Un seul angle droit ne suffit pas</div><div>d est orthogonale à ' + (r.droitA ? 'a' : 'b') + ', mais pas à ' + (r.droitA ? 'b' : 'a') + '. Elle n\'est pas perpendiculaire à α : fais tourner c, son angle avec d change. C\'est la porte de Boris, vérifiée avec une seule équerre.</div>'
    } else {
      html = '<div class="verdict">d n\'est pas perpendiculaire à α</div><div>Une droite de α qui n\'est pas orthogonale à d suffit pour le dire. Règle l\'inclinaison et l\'orientation de d pour obtenir deux angles droits.</div>'
    }
    carte.innerHTML = html
  }
}

if (!customElements.get('droite-plan-widget')) customElements.define('droite-plan-widget', DroitePlanWidget)
