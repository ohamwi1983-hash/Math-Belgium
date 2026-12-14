/* ================================================================
 * <somme-vecteurs-espace-widget> — atelier « Additionner des vecteurs
 * dans l'espace » (5e (6h), « Géométrie vectorielle du plan et de
 * l'espace », point 3 ; copie 3D des ateliers 4e somme-vecteurs et
 * multiplication-k). Composantes de u et de v (entiers de −2 à 2) ;
 * opération : somme bout à bout, somme par le parallélogramme (le
 * parallélogramme est teinté : tout se passe dans un plan), différence
 * u − v (= u + (−v)), produit k·u (k de −2 à 2, pas 0,5). Résultat en
 * bleu, calcul composante par composante en KaTeX. Fenêtre FIXE.
 * ================================================================ */
import { R3, ajouterAxes, dessinerFleches, curseur, tex, styleKatex, brancherRotation, texColonne, texFacteur, texNombre, CSS_VECTORIELLE, EC } from './vectorielle-commun.js'

var LARG = 340, HAUT = 320
var OPS = [['bout', 'Somme bout à bout'], ['para', 'Somme : parallélogramme'], ['diff', 'Différence u − v'], ['k', 'Produit k·u']]

var TEMPLATE = document.createElement('template')
TEMPLATE.innerHTML =
  '<style>' + EC.CSS + CSS_VECTORIELLE + '</style>' +
  '<div class="modes" role="group" aria-label="Opération">' +
  OPS.map(function (o) { return '<button class="btn" type="button" data-op="' + o[0] + '" aria-pressed="false">' + o[1] + '</button>' }).join('') +
  '</div>' +
  '<div class="graphe-zone"><svg id="svg" viewBox="0 0 ' + LARG + ' ' + HAUT + '" role="img" aria-label="Vecteurs u, v et leur combinaison dans un repère de l\'espace ; flèches du clavier pour tourner"></svg></div>' +
  EC.boutonsRotation(true) +
  '<div class="carte calcul" id="carte" aria-live="polite"></div>' +
  '<div class="curseurs">' +
  '<div class="titre-curseurs c-v1">Composantes de u</div>' +
  curseur('ux', 'x de u', -2, 2, 1) + curseur('uy', 'y de u', -2, 2, 1) + curseur('uz', 'z de u', -2, 2, 1) +
  '<div class="titre-curseurs c-v2" id="titre-v">Composantes de v</div>' +
  '<div id="bloc-v">' + curseur('vx', 'x de v', -2, 2, 1) + curseur('vy', 'y de v', -2, 2, 1) + curseur('vz', 'z de v', -2, 2, 1) + '</div>' +
  '<div id="bloc-k">' + curseur('k', 'Nombre k', -2, 2, 0.5) + '</div>' +
  '</div>' +
  '<div class="bas"><button class="btn btn-reset" type="button" id="reset">Réinitialiser</button></div>'

class SommeVecteursEspaceWidget extends HTMLElement {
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
    this._u = [0, 2, 1]
    this._v = [1, -1, 2]
    this._k = 1.5
    this._op = 'bout'
  }

  connectedCallback() {
    if (this._pret) return
    this._pret = true
    var self = this, sh = this._sh
    var rendre = function () { self._rendre() }
    brancherRotation(sh, this._svg, this._vue, rendre)
    ;['x', 'y', 'z'].forEach(function (c, i) {
      sh.getElementById('u' + c).addEventListener('input', function (e) { self._u[i] = Math.round(+e.target.value); rendre() })
      sh.getElementById('v' + c).addEventListener('input', function (e) { self._v[i] = Math.round(+e.target.value); rendre() })
    })
    sh.getElementById('k').addEventListener('input', function (e) { self._k = Math.round(+e.target.value * 2) / 2; rendre() })
    sh.querySelectorAll('[data-op]').forEach(function (b) {
      b.addEventListener('click', function () { self._op = b.getAttribute('data-op'); rendre() })
    })
    sh.getElementById('reset').addEventListener('click', function () {
      self._defauts(); self._vue.cav = true; self._majCurseurs(); rendre()
    })
    this._majCurseurs()
    this._rendre()
  }

  _majCurseurs() {
    var sh = this._sh
    ;['x', 'y', 'z'].forEach(function (c, i) {
      sh.getElementById('u' + c).value = this._u[i]
      sh.getElementById('v' + c).value = this._v[i]
    }, this)
    sh.getElementById('k').value = this._k
  }

  /** Résultat de l'opération (exposé pour les tests). */
  _resultat() {
    var u = this._u, v = this._v, k = this._k
    if (this._op === 'k') return u.map(function (c) { return k * c })
    if (this._op === 'diff') return u.map(function (c, i) { return c - v[i] })
    return u.map(function (c, i) { return c + v[i] })
  }

  _rendre() {
    var sh = this._sh, u = this._u, v = this._v, k = this._k, op = this._op
    var w = this._resultat()
    var O = [0, 0, 0], U = R3(u[0], u[1], u[2]), V = R3(v[0], v[1], v[2]), W = R3(w[0], w[1], w[2])
    var scene = { cube: false, centre: [0, 0, 0.3], rayon: 5.2, polys: [], segs: [], points: [], centreEtiquettes: [0, 0, 0] }
    ajouterAxes(scene, 4.2)
    var fl = []
    if (op === 'para') {
      if (EC.dot(EC.cross(U, V), EC.cross(U, V)) > 1e-9) scene.polys.push({ pts: [O, U, W, V], cls: 'plan' })
      scene.segs.push({ a: U, b: W, cls: 'trace' }, { a: V, b: W, cls: 'trace' })
      fl.push({ a: O, b: U, cls: 'v1', nom: 'u⃗', etiq: 'etiq-v1' }, { a: O, b: V, cls: 'v2', nom: 'v⃗', etiq: 'etiq-v2' })
    } else if (op === 'bout') {
      fl.push({ a: O, b: U, cls: 'v1', nom: 'u⃗', etiq: 'etiq-v1' }, { a: U, b: W, cls: 'v2', nom: 'v⃗', etiq: 'etiq-v2' })
    } else if (op === 'diff') {
      fl.push({ a: O, b: U, cls: 'v1', nom: 'u⃗', etiq: 'etiq-v1', decalage: -13 }, { a: U, b: W, cls: 'v5', nom: '−v⃗', etiq: 'etiq-v5' })
      fl.push({ a: O, b: V, cls: 'v2', nom: 'v⃗', etiq: 'etiq-v2', position: 0.7 })
    } else {
      fl.push({ a: O, b: U, cls: 'vx', nom: 'u⃗', etiq: 'etiq-v1', decalage: -13 })
    }
    var nomW = op === 'k' ? 'k·u⃗' : op === 'diff' ? 'u⃗ − v⃗' : 'u⃗ + v⃗'
    // u − v : étiquette de l'autre côté, pour ne pas croiser celle de u (au-dessus de u)
    fl.push({ a: O, b: W, cls: 'v3', nom: nomW, etiq: 'etiq-v3', position: 0.62, decalage: op === 'diff' ? 16 : -15 })
    var rendu = EC.dessiner(this._svg, this._vue, scene, LARG, HAUT)
    dessinerFleches(this._svg, rendu.P2, fl.filter(function (f) { return EC.dot(EC.sub(f.b, f.a), EC.sub(f.b, f.a)) > 1e-9 }))

    sh.querySelectorAll('[data-op]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-op') === op ? 'true' : 'false') })
    ;['x', 'y', 'z'].forEach(function (c, i) {
      sh.getElementById('u' + c + '-v').textContent = String(u[i]).replace('-', '−')
      sh.getElementById('v' + c + '-v').textContent = String(v[i]).replace('-', '−')
    })
    sh.getElementById('k-v').textContent = String(k).replace('.', ',').replace('-', '−')
    sh.getElementById('bloc-v').hidden = op === 'k'
    sh.getElementById('titre-v').hidden = op === 'k'
    sh.getElementById('bloc-k').hidden = op !== 'k'

    var carte = sh.getElementById('carte'), calc
    var nul = w.every(function (c) { return c === 0 })
    if (op === 'k') {
      calc = tex(texNombre(k, 1) + '\\cdot' + texColonne(u) + '=' + '\\begin{pmatrix} ' + u.map(function (c) { return texNombre(k, 1) + '\\cdot ' + texFacteur(c) }).join(' \\\\ ') + ' \\end{pmatrix}') + ' ' + tex('=' + texColonne(w))
      carte.innerHTML = '<div class="verdict">Produit par un réel</div><div>' + calc + '</div><div>' +
        (k === 0 || u.every(function (c) { return c === 0 }) ? 'Le résultat est le vecteur nul.' : k > 0 ? 'k > 0 : même direction et même sens que u, norme multipliée par ' + String(k).replace('.', ',') + '.' : 'k < 0 : même direction que u, sens contraire, norme multipliée par ' + String(-k).replace('.', ',') + '.') + '</div>'
      return
    }
    var signe = op === 'diff' ? '-' : '+'
    calc = tex(texColonne(u) + signe + texColonne(v) + '=' + '\\begin{pmatrix} ' + u.map(function (c, i) { return texNombre(c, 0) + signe + texFacteur(v[i]) }).join(' \\\\ ') + ' \\end{pmatrix}') + ' ' + tex('=' + texColonne(w))
    var titre = op === 'diff' ? 'Différence : on ajoute l\'opposé de v' : op === 'para' ? 'Somme : diagonale du parallélogramme' : 'Somme : v placé au bout de u'
    var expl = op === 'diff'
      ? 'u − v = u + (−v) : on part de O, on suit u, puis −v.'
      : op === 'para'
        ? 'u et v partent de O : la somme est la diagonale du parallélogramme construit sur eux. Fais tourner la figure : ce parallélogramme est plat, dans un plan.'
        : 'On suit u, puis v à partir du bout de u : la somme va de O au point d\'arrivée (relation de Chasles).'
    carte.innerHTML = '<div class="verdict">' + titre + '</div><div>' + calc + '</div><div>' + expl + (nul ? ' Ici, le résultat est le vecteur nul.' : '') + '</div>'
  }
}

if (!customElements.get('somme-vecteurs-espace-widget')) customElements.define('somme-vecteurs-espace-widget', SommeVecteursEspaceWidget)
