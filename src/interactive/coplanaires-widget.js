/* ================================================================
 * <coplanaires-widget> — atelier « Trois vecteurs coplanaires ou non ? »
 * (5e (6h), « Géométrie vectorielle du plan et de l'espace », point 8 ;
 * manuel : 10.8, 10.9, exercices 3 et 11). u(2 ; 1 ; 0) et v(0 ; 1 ; 2)
 * partent de O et définissent un plan π (dessiné en violet). On règle w
 * (entiers de −4 à 4). w est dans π exactement quand x − 2y + z = 0 :
 * alors w = r·u + s·v avec r = x ⁄ 2 et s = z ⁄ 2, montrés et vérifiés.
 * Sinon, on dessine la « hauteur » de w au-dessus du plan (pointillés).
 * Préréglages : u + v, 2u − v, w hors du plan, « Rendre coplanaire ».
 * Fenêtre FIXE. Rotation au doigt, aux boutons, aux flèches.
 * ================================================================ */
import { R3, ajouterAxes, dessinerFleches, curseur, tex, styleKatex, brancherRotation, texColonne, texNombre, CSS_VECTORIELLE, EC } from './vectorielle-commun.js'

var LARG = 340, HAUT = 320
var U = [2, 1, 0], V = [0, 1, 2]

var TEMPLATE = document.createElement('template')
TEMPLATE.innerHTML =
  '<style>' + EC.CSS + CSS_VECTORIELLE + '</style>' +
  '<div class="graphe-zone"><svg id="svg" viewBox="0 0 ' + LARG + ' ' + HAUT + '" role="img" aria-label="Vecteurs u, v, w et le plan de u et v ; flèches du clavier pour tourner"></svg></div>' +
  EC.boutonsRotation(true) +
  '<div class="carte calcul" id="carte" aria-live="polite"></div>' +
  '<div class="curseurs">' +
  '<div class="titre-curseurs c-v3">Composantes de w</div>' +
  curseur('wx', 'x de w', -4, 4, 1) + curseur('wy', 'y de w', -4, 4, 1) + curseur('wz', 'z de w', -4, 4, 1) +
  '</div>' +
  '<div class="etapes">' +
  '<button class="btn" type="button" data-pre="somme">w = u + v</button>' +
  '<button class="btn" type="button" data-pre="combi">w = 2u − v</button>' +
  '<button class="btn" type="button" data-pre="hors">w hors du plan</button>' +
  '<button class="btn" type="button" id="rendre">Rendre coplanaire</button>' +
  '</div>' +
  '<div class="bas"><button class="btn btn-reset" type="button" id="reset">Réinitialiser</button></div>'

class CoplanairesWidget extends HTMLElement {
  constructor() {
    super()
    var sh = this.attachShadow({ mode: 'open' })
    sh.appendChild(styleKatex())
    sh.appendChild(TEMPLATE.content.cloneNode(true))
    this._sh = sh
    this._svg = sh.getElementById('svg')
    this._vue = { cav: false, fuite: 30, yaw: 0, pitch: 15 }
    this._defauts()
  }

  _defauts() { this._w = [1, 3, 2] }

  connectedCallback() {
    if (this._pret) return
    this._pret = true
    var self = this, sh = this._sh
    var rendre = function () { self._rendre() }
    brancherRotation(sh, this._svg, this._vue, rendre)
    ;['x', 'y', 'z'].forEach(function (c, i) {
      sh.getElementById('w' + c).addEventListener('input', function (e) { self._w[i] = Math.round(+e.target.value); rendre() })
    })
    var PRE = { somme: [2, 2, 2], combi: [4, 1, -2], hors: [1, 3, 2] }
    sh.querySelectorAll('[data-pre]').forEach(function (b) {
      b.addEventListener('click', function () { self._w = PRE[b.getAttribute('data-pre')].slice(); self._majCurseurs(); rendre() })
    })
    sh.getElementById('rendre').addEventListener('click', function () { self._rendreCoplanaire(); self._majCurseurs(); rendre() })
    sh.getElementById('reset').addEventListener('click', function () {
      self._defauts(); self._vue.cav = false; self._vue.yaw = 0; self._vue.pitch = 15; self._majCurseurs(); rendre()
    })
    this._majCurseurs()
    this._rendre()
  }

  _majCurseurs() {
    var sh = this._sh
    ;['x', 'y', 'z'].forEach(function (c, i) { sh.getElementById('w' + c).value = this._w[i] }, this)
  }

  /** Change la cote (puis, si besoin, l'ordonnée) de w pour qu'il soit dans le plan : x − 2y + z = 0. */
  _rendreCoplanaire() {
    var w = this._w
    var z = 2 * w[1] - w[0]
    if (z >= -4 && z <= 4) { w[2] = z; return }
    // sinon : garder x et z, choisir y = (x + z) ⁄ 2 si c'est un entier du curseur, sinon ajuster z d'une unité
    if ((w[0] + w[2]) % 2 !== 0) w[2] += w[2] < 4 ? 1 : -1
    w[1] = (w[0] + w[2]) / 2
  }

  /** Coplanarité et coefficients (exposé pour les tests). */
  _analyse() {
    var w = this._w
    var n = [1, -2, 1] // u × v = (2 ; −4 ; 2), au facteur 2 près
    var ecart = n[0] * w[0] + n[1] * w[1] + n[2] * w[2]
    return { coplanaires: ecart === 0, r: w[0] / 2, s: w[2] / 2, ecart: ecart }
  }

  _rendre() {
    var sh = this._sh, w = this._w, a = this._analyse()
    var O = [0, 0, 0], Us = R3(U[0], U[1], U[2]), Vs = R3(V[0], V[1], V[2]), Ws = R3(w[0], w[1], w[2])
    var scene = { cube: false, centre: [0, 0, 0.4], rayon: 5.6, polys: [], segs: [], points: [], centreEtiquettes: [0, 0, 0] }
    ajouterAxes(scene, 4.4, false)
    var c = 1.75
    var coin = function (p, q) { return EC.add(EC.mul(p * c, Us), EC.mul(q * c, Vs)) }
    scene.polys.push({ pts: [coin(-1, -1), coin(1, -1), coin(1, 1), coin(-1, 1)], cls: 'plan' })
    var fl = [{ a: O, b: Us, cls: 'v1', nom: 'u⃗', etiq: 'etiq-v1' }, { a: O, b: Vs, cls: 'v2', nom: 'v⃗', etiq: 'etiq-v2', decalage: -14 }]
    var nul = w.every(function (k) { return k === 0 })
    if (a.coplanaires && !nul) {
      var Ru = EC.mul(a.r, Us)
      if (a.r !== 0 && a.s !== 0) {
        scene.segs.push({ a: Ru, b: Ws, cls: 'trace' })
        fl.push({ a: O, b: Ru, cls: 'vx', nom: 'r·u⃗', etiq: 'etiq-v1', decalage: -13, position: 0.75 })
      }
    } else if (!nul) {
      // pied de w sur le plan : w − ((w·n) ⁄ (n·n)) n, n = normale de la scène
      var nS = EC.cross(Us, Vs)
      var pied = EC.sub(Ws, EC.mul(EC.dot(Ws, nS) / EC.dot(nS, nS), nS))
      scene.segs.push({ a: Ws, b: pied, cls: 'ko' })
      scene.points.push({ X: pied, cls: 'pt', r: 2.4 })
    }
    if (!nul) fl.push({ a: O, b: Ws, cls: 'v3', nom: 'w⃗', etiq: 'etiq-v3', decalage: -14 })
    scene.points.push({ X: coin(1, 1), nom: 'π', cls: 'pt-cache', r: 0.1, etiq: 'etiq etiq-p', decalage: 10 })
    var rendu = EC.dessiner(this._svg, this._vue, scene, LARG, HAUT)
    dessinerFleches(this._svg, rendu.P2, fl)

    ;['x', 'y', 'z'].forEach(function (k, i) { sh.getElementById('w' + k + '-v').textContent = String(w[i]).replace('-', '−') })
    var carte = sh.getElementById('carte')
    var donnees = '<div>' + tex('\\vec{u}' + texColonne(U)) + ' ' + tex('\\vec{v}' + texColonne(V)) + ' ' + tex('\\vec{w}' + texColonne(w)) + '</div>'
    if (nul) {
      carte.innerHTML = '<div class="verdict">w est le vecteur nul</div>' + donnees + '<div>Le vecteur nul est dans tous les plans : ' + tex('\\vec{0} = 0\\,\\vec{u} + 0\\,\\vec{v}') + '.</div>'
    } else if (a.coplanaires) {
      var r = texNombre(a.r, 1), s = texNombre(a.s, 1)
      carte.innerHTML = '<div class="verdict">u, v, w sont coplanaires</div>' + donnees +
        '<div>' + tex('\\vec{w} = ' + r + '\\,\\vec{u} ' + (a.s < 0 ? '' : '+') + s + '\\,\\vec{v}') + ' : ces trois vecteurs sont linéairement dépendants. ' +
        'Contrôle : ' + tex(r + '\\cdot 2 + ' + (a.s < 0 ? '(' + s + ')' : s) + '\\cdot 0 = ' + texNombre(w[0], 0)) + ', ' +
        tex(r + '+' + (a.s < 0 ? '(' + s + ')' : s) + '=' + texNombre(w[1], 0)) + ', ' + tex('0 + ' + (a.s < 0 ? '(' + s + ')' : s) + '\\cdot 2 = ' + texNombre(w[2], 0)) + '.</div>'
    } else {
      carte.innerHTML = '<div class="verdict">u, v, w ne sont pas coplanaires</div>' + donnees +
        '<div>Il n\'existe pas de réels r et s tels que ' + tex('\\vec{w} = r\\,\\vec{u} + s\\,\\vec{v}') + ' : la première et la troisième composante imposeraient ' +
        tex('r = ' + texNombre(a.r, 1)) + ' et ' + tex('s = ' + texNombre(a.s, 1)) + ', mais alors la deuxième vaudrait ' + tex(texNombre(a.r + a.s, 1)) + ' et non ' + tex(texNombre(w[1], 0)) + '. ' +
        'w « sort » du plan π : les trois vecteurs sont linéairement indépendants.</div>'
    }
  }
}

if (!customElements.get('coplanaires-widget')) customElements.define('coplanaires-widget', CoplanairesWidget)
