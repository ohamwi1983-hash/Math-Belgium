/* ================================================================
 * <plan-mediateur-widget> — atelier « Le plan médiateur »
 * (5e (6h), « Orthogonalité dans l'espace », point 7 ; manuel :
 * exploration 5, synthèse 7, théorème 9.11, définition 9.12).
 * Deux points A et B fixes, leur milieu M. On déplace un point P dans
 * l'espace avec trois curseurs (gauche–droite, avant–arrière, bas–haut,
 * pas 0,1). L'atelier affiche |PA| et |PB| : ils sont égaux exactement
 * quand P est dans le plan médiateur de [AB] (le plan perpendiculaire à
 * (AB) en M), que l'on peut afficher. Bouton « Placer P sur le plan
 * médiateur ». Angle droit en M quand P est sur le plan. Pointillé
 * vertical de P à son ombre sur le plan horizontal de (AB), pour lire
 * la profondeur. Fenêtre FIXE. Rotation au doigt, aux boutons, aux
 * flèches. Dépend de window.EspaceCommun.
 * ================================================================ */
import { brancherRotation, carreAngleDroit, CSS_ORTHO } from './orthogonalite-commun.js'

var EC = window.EspaceCommun
var LARG = 340, HAUT = 300
var A = [-1.3, 0, 0], B = [1.3, 0, 0], M = [0, 0, 0]

function curseur(id, libelle) {
  return '<div class="curseur"><label for="' + id + '">' + libelle + '</label>' +
    '<input type="range" id="' + id + '" min="-1.2" max="1.2" step="0.1">' +
    '<output id="' + id + '-v"></output></div>'
}

var TEMPLATE = document.createElement('template')
TEMPLATE.innerHTML =
  '<style>' + EC.CSS + CSS_ORTHO + '</style>' +
  '<div class="graphe-zone"><svg id="svg" viewBox="0 0 ' + LARG + ' ' + HAUT + '" role="img" aria-label="Points A, B, M et P, plan médiateur ; flèches du clavier pour tourner"></svg></div>' +
  EC.boutonsRotation(false) +
  '<div class="mesures" aria-live="polite">' +
  '<div class="mesure" id="m-a">|PA|<b id="v-a"></b></div>' +
  '<div class="mesure" id="m-b">|PB|<b id="v-b"></b></div>' +
  '</div>' +
  '<div class="carte" id="carte" aria-live="polite"></div>' +
  '<div class="curseurs">' +
  curseur('x', 'Gauche – droite') +
  curseur('y', 'Avant – arrière') +
  curseur('z', 'Bas – haut') +
  '</div>' +
  '<div class="etapes">' +
  '<button class="btn" type="button" id="plan" aria-pressed="false">Montrer le plan médiateur</button>' +
  '<button class="btn" type="button" id="placer">Placer P sur le plan médiateur</button>' +
  '</div>' +
  '<div class="bas"><button class="btn btn-reset" type="button" id="reset">Réinitialiser</button></div>'

class PlanMediateurWidget extends HTMLElement {
  constructor() {
    super()
    var sh = this.attachShadow({ mode: 'open' })
    sh.appendChild(TEMPLATE.content.cloneNode(true))
    this._sh = sh
    this._svg = sh.getElementById('svg')
    this._vue = { cav: false, fuite: 30, yaw: 28, pitch: 18 }
    this._defauts()
  }

  _defauts() {
    this._P = [0.7, 0.5, 1.0]
    this._plan = false
  }

  connectedCallback() {
    if (this._pret) return
    this._pret = true
    var self = this, sh = this._sh
    var rendre = function () { self._rendre() }
    brancherRotation(sh, this._svg, this._vue, rendre)
    ;['x', 'y', 'z'].forEach(function (id, k) {
      sh.getElementById(id).addEventListener('input', function (e) { self._P[k] = Math.round(+e.target.value * 10) / 10; rendre() })
    })
    sh.getElementById('plan').addEventListener('click', function () { self._plan = !self._plan; rendre() })
    sh.getElementById('placer').addEventListener('click', function () { self._P[0] = 0; self._majCurseurs(); rendre() })
    sh.getElementById('reset').addEventListener('click', function () {
      self._defauts(); self._vue.cav = false; self._vue.yaw = 28; self._vue.pitch = 18
      self._majCurseurs(); rendre()
    })
    this._majCurseurs()
    this._rendre()
  }

  _majCurseurs() {
    var sh = this._sh
    ;['x', 'y', 'z'].forEach(function (id, k) { sh.getElementById(id).value = this._P[k] }, this)
  }

  /** Distances (exposé pour les tests). */
  _analyse() {
    var P = this._P
    var dA = Math.sqrt(EC.dot(EC.sub(P, A), EC.sub(P, A)))
    var dB = Math.sqrt(EC.dot(EC.sub(P, B), EC.sub(P, B)))
    return { dA: dA, dB: dB, surPlan: P[0] === 0, enM: P[0] === 0 && P[1] === 0 && P[2] === 0 }
  }

  _rendre() {
    var sh = this._sh, r = this._analyse(), P = this._P
    var scene = { cube: false, centre: [0, 0, 0.1], rayon: 2.0, polys: [], segs: [], points: [] }
    if (this._plan) scene.polys.push({ pts: [[0, -1.7, -1.6], [0, 1.7, -1.6], [0, 1.7, 1.8], [0, -1.7, 1.8]], cls: 'plan' })
    scene.segs.push({ a: [-2.1, 0, 0], b: [2.1, 0, 0], cls: 'trace' })
    scene.segs.push({ a: A, b: B, cls: 'arete' })
    var ombre = [P[0], P[1], 0]
    if (P[2] !== 0) scene.segs.push({ a: P, b: ombre, cls: 'aide' })
    if (P[1] !== 0) scene.segs.push({ a: ombre, b: [P[0], 0, 0], cls: 'aide' })
    scene.segs.push({ a: P, b: A, cls: 'd1' })
    scene.segs.push({ a: P, b: B, cls: 'd2' })
    if (r.surPlan && !r.enM) {
      scene.segs.push({ a: P, b: M, cls: 'd3x' })
      carreAngleDroit(M, [1, 0, 0], P, 0.28, 'angle-ok').forEach(function (s) { scene.segs.push(s) })
    }
    scene.points.push({ X: A, nom: 'A', cls: 'pt', r: 4, etiq: 'etiq', decalage: 14 })
    scene.points.push({ X: B, nom: 'B', cls: 'pt', r: 4, etiq: 'etiq', decalage: 14 })
    scene.points.push({ X: M, nom: 'M', cls: 'pt', r: 3.4, etiq: 'etiq etiq-n', decalage: 16 })
    scene.points.push({ X: P, nom: 'P', cls: r.surPlan ? 'pt-ok' : 'pt-inter', r: 5, etiq: r.surPlan ? 'etiq etiq-ok' : 'etiq etiq-m', decalage: 14 })
    if (P[2] !== 0) scene.points.push({ X: ombre, cls: 'pt', r: 2.2 })
    if (this._plan) scene.points.push({ X: [0, -1.7, 1.8], nom: 'π', cls: 'pt', r: 0.1, etiq: 'etiq etiq-p', decalage: 12 })
    EC.dessiner(this._svg, this._vue, scene, LARG, HAUT)

    var f = function (x) { return x.toFixed(2).replace('.', ',') }
    sh.getElementById('v-a').textContent = f(r.dA)
    sh.getElementById('v-b').textContent = f(r.dB)
    sh.getElementById('m-a').classList.toggle('ok', r.surPlan)
    sh.getElementById('m-b').classList.toggle('ok', r.surPlan)
    ;['x', 'y', 'z'].forEach(function (id, k) { sh.getElementById(id + '-v').textContent = String(P[k]).replace('.', ',') })
    sh.getElementById('plan').setAttribute('aria-pressed', this._plan ? 'true' : 'false')
    sh.getElementById('plan').textContent = this._plan ? 'Cacher le plan médiateur' : 'Montrer le plan médiateur'
    var carte = sh.getElementById('carte')
    if (r.surPlan) {
      carte.innerHTML = '<div class="verdict">|PA| = |PB|</div><div>' + (r.enM
        ? 'P est le milieu M de [AB] : il est sur le plan médiateur.'
        : 'P est dans le plan médiateur de [AB] : (PM) est perpendiculaire à (AB) en M. Déplace P avec « Avant – arrière » et « Bas – haut » : l\'égalité reste vraie.') + '</div>'
    } else {
      carte.innerHTML = '<div class="verdict">|PA| ≠ |PB|</div><div>P est plus près de ' + (r.dA < r.dB ? 'A' : 'B') + '. Il n\'est pas dans le plan médiateur de [AB]. Cherche une position où les deux longueurs sont égales.</div>'
    }
  }
}

if (!customElements.get('plan-mediateur-widget')) customElements.define('plan-mediateur-widget', PlanMediateurWidget)
