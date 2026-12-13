/* ================================================================
 * <angle-vecteurs-espace-widget> — atelier « Le produit scalaire avec
 * les composantes » (5e (6h), « Géométrie vectorielle du plan et de
 * l'espace », points 13 à 15 ; manuel : 10.14 à 10.19). Composantes de u
 * et de v (entiers de −3 à 3). Calcul de u · v composante par composante,
 * des normes, de cos θ et de θ (degrés) ; arc de l'angle en 3D, carré
 * d'angle droit quand u · v = 0 ; verdicts « orthogonaux », « colinéaires
 * (même sens ⁄ sens contraires) », angle aigu ⁄ obtus. Préréglages des
 * exemples du cours. Fenêtre FIXE. Rotation au doigt, boutons, flèches.
 * ================================================================ */
import { R3, ajouterAxes, dessinerFleches, arcAngle, curseur, tex, styleKatex, brancherRotation, carreAngleDroit, texColonne, texFacteur, texRacine, nb, CSS_VECTORIELLE, EC } from './vectorielle-commun.js'

var LARG = 340, HAUT = 320

var TEMPLATE = document.createElement('template')
TEMPLATE.innerHTML =
  '<style>' + EC.CSS + CSS_VECTORIELLE + '</style>' +
  '<div class="graphe-zone"><svg id="svg" viewBox="0 0 ' + LARG + ' ' + HAUT + '" role="img" aria-label="Vecteurs u et v de l\'espace et l\'angle qu\'ils forment ; flèches du clavier pour tourner"></svg></div>' +
  EC.boutonsRotation(true) +
  '<div class="mesures" aria-live="polite">' +
  '<div class="mesure" id="m-ps">u · v<b id="v-ps"></b></div>' +
  '<div class="mesure" id="m-angle">angle θ<b id="v-angle"></b></div>' +
  '</div>' +
  '<div class="carte calcul" id="carte" aria-live="polite"></div>' +
  '<div class="curseurs">' +
  '<div class="titre-curseurs c-v1">Composantes de u</div>' +
  curseur('ux', 'x de u', -3, 3, 1) + curseur('uy', 'y de u', -3, 3, 1) + curseur('uz', 'z de u', -3, 3, 1) +
  '<div class="titre-curseurs c-v2">Composantes de v</div>' +
  curseur('vx', 'x de v', -3, 3, 1) + curseur('vy', 'y de v', -3, 3, 1) + curseur('vz', 'z de v', -3, 3, 1) +
  '</div>' +
  '<div class="etapes">' +
  '<button class="btn" type="button" data-pre="ortho">Orthogonaux</button>' +
  '<button class="btn" type="button" data-pre="obtus">Angle obtus</button>' +
  '<button class="btn" type="button" data-pre="methane">Méthane</button>' +
  '</div>' +
  '<div class="bas"><button class="btn btn-reset" type="button" id="reset">Réinitialiser</button></div>'

class AngleVecteursEspaceWidget extends HTMLElement {
  constructor() {
    super()
    var sh = this.attachShadow({ mode: 'open' })
    sh.appendChild(styleKatex())
    sh.appendChild(TEMPLATE.content.cloneNode(true))
    this._sh = sh
    this._svg = sh.getElementById('svg')
    this._vue = { cav: false, fuite: 30, yaw: 26, pitch: 18 }
    this._defauts()
  }

  _defauts() { this._u = [1, -1, 2]; this._v = [2, 3, -1] }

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
    var PRE = { ortho: [[1, 1, 1], [1, -2, 1]], obtus: [[-2, 0, 3], [1, 2, -3]], methane: [[1, 1, 1], [1, -1, -1]] }
    sh.querySelectorAll('[data-pre]').forEach(function (b) {
      b.addEventListener('click', function () {
        var p = PRE[b.getAttribute('data-pre')]
        self._u = p[0].slice(); self._v = p[1].slice(); self._majCurseurs(); rendre()
      })
    })
    sh.getElementById('reset').addEventListener('click', function () {
      self._defauts(); self._vue.cav = false; self._vue.yaw = 26; self._vue.pitch = 18; self._majCurseurs(); rendre()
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
  }

  /** Produit scalaire, normes, angle (exposé pour les tests). */
  _analyse() {
    var u = this._u, v = this._v
    var ps = u[0] * v[0] + u[1] * v[1] + u[2] * v[2]
    var n2u = u[0] * u[0] + u[1] * u[1] + u[2] * u[2], n2v = v[0] * v[0] + v[1] * v[1] + v[2] * v[2]
    var c = EC.cross(u, v)
    var colineaires = c[0] === 0 && c[1] === 0 && c[2] === 0
    var angle = n2u && n2v ? (Math.acos(Math.max(-1, Math.min(1, ps / Math.sqrt(n2u * n2v)))) * 180) / Math.PI : null
    return { ps: ps, n2u: n2u, n2v: n2v, angle: angle, orthogonaux: ps === 0, colineaires: colineaires }
  }

  _rendre() {
    var sh = this._sh, u = this._u, v = this._v, a = this._analyse()
    var O = [0, 0, 0], Us = R3(u[0], u[1], u[2]), Vs = R3(v[0], v[1], v[2])
    var scene = { cube: false, centre: [0, 0, 0], rayon: 5.4, polys: [], segs: [], points: [], centreEtiquettes: [0, 0, 0] }
    ajouterAxes(scene, 4.2)
    if (a.n2u && a.n2v) {
      if (a.orthogonaux) carreAngleDroit(O, Us, Vs, 0.45, 'angle-ok').forEach(function (s) { scene.segs.push(s) })
      else arcAngle(O, Us, Vs, 0.8, 'arc').forEach(function (s) { scene.segs.push(s) })
    }
    var rendu = EC.dessiner(this._svg, this._vue, scene, LARG, HAUT)
    var fl = []
    if (a.n2u) fl.push({ a: O, b: Us, cls: 'v1', nom: 'u⃗', etiq: 'etiq-v1' })
    if (a.n2v) fl.push({ a: O, b: Vs, cls: 'v2', nom: 'v⃗', etiq: 'etiq-v2', decalage: -13 })
    dessinerFleches(this._svg, rendu.P2, fl)

    ;['x', 'y', 'z'].forEach(function (c, i) {
      sh.getElementById('u' + c + '-v').textContent = String(u[i]).replace('-', '−')
      sh.getElementById('v' + c + '-v').textContent = String(v[i]).replace('-', '−')
    })
    sh.getElementById('v-ps').textContent = String(a.ps).replace('-', '−')
    sh.getElementById('v-angle').textContent = a.angle === null ? '—' : (Number.isInteger(Math.round(a.angle * 100) / 100) ? Math.round(a.angle) + '°' : '≈ ' + nb(a.angle, 2) + '°')
    sh.getElementById('m-ps').classList.toggle('ok', a.orthogonaux)
    sh.getElementById('m-angle').classList.toggle('ok', a.orthogonaux)

    var calc = tex('\\vec{u} \\cdot \\vec{v} = ' + u.map(function (c, i) { return texFacteur(c) + ' \\cdot ' + texFacteur(v[i]) }).join(' + ') + ' = ' + a.ps)
    var normes = tex('\\|\\vec{u}\\| = \\sqrt{' + a.n2u + '}' + (texRacine(a.n2u).indexOf('sqrt{' + a.n2u + '}') < 0 ? ' = ' + texRacine(a.n2u) : '')) + ' et ' +
      tex('\\|\\vec{v}\\| = \\sqrt{' + a.n2v + '}' + (texRacine(a.n2v).indexOf('sqrt{' + a.n2v + '}') < 0 ? ' = ' + texRacine(a.n2v) : ''))
    var verdict, expl
    if (!a.n2u || !a.n2v) {
      verdict = 'Un des vecteurs est nul'
      expl = 'Le produit scalaire vaut 0, et l\'angle n\'est pas défini. Le vecteur nul est orthogonal à tous les vecteurs.'
    } else {
      var cos = tex('\\cos\\theta = \\dfrac{' + a.ps + '}{\\sqrt{' + a.n2u + '} \\cdot \\sqrt{' + a.n2v + '}} \\approx ' + nb(a.ps / Math.sqrt(a.n2u * a.n2v), 4).replace('−', '-').replace(',', '{,}'))
      if (a.orthogonaux) { verdict = 'u et v sont orthogonaux'; expl = 'Le produit scalaire est nul : ' + tex('\\cos\\theta = 0') + ', l\'angle est droit.' }
      else if (a.colineaires) { verdict = 'u et v sont colinéaires'; expl = cos + ' : ' + (a.ps > 0 ? 'même sens, θ = 0°.' : 'sens contraires, θ = 180°.') + ' Ils ne peuvent pas être orthogonaux.' }
      else { verdict = a.ps > 0 ? 'Angle aigu' : 'Angle obtus'; expl = cos + ' ; ' + (a.ps > 0 ? 'cosinus positif : l\'angle est aigu.' : 'cosinus négatif : l\'angle est obtus.') }
    }
    sh.getElementById('carte').innerHTML = '<div class="verdict">' + verdict + '</div><div>' + tex('\\vec{u}' + texColonne(u)) + ' ' + tex('\\vec{v}' + texColonne(v)) + '</div><div>' + calc + '</div><div>' + normes + '</div><div>' + expl + '</div>'
  }
}

if (!customElements.get('angle-vecteurs-espace-widget')) customElements.define('angle-vecteurs-espace-widget', AngleVecteursEspaceWidget)
