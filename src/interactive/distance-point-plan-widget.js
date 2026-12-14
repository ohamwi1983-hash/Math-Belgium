/* ================================================================
 * <distance-point-plan-widget> — atelier « Vecteur normal et distance
 * d'un point à un plan » (5e (6h), « Géométrie analytique de l'espace »,
 * point « Vecteur normal » ; manuel : synthèses 13, 14 et 19, exercices
 * 4 b et 16). On choisit un plan ax + by + cz = d (quatre plans) et on
 * déplace P (entiers de −3 à 3). Le vecteur normal n(a ; b ; c) part de
 * Q, pied de la perpendiculaire issue de P ; l'angle droit est marqué.
 * Le panneau calcule t, Q (fractions exactes) et la distance par la
 * formule |ax + by + cz − d| ⁄ √(a² + b² + c²), valeur exacte simplifiée.
 * Fenêtre FIXE. Rotation au doigt, aux boutons, aux flèches.
 * ================================================================ */
import { R3, ajouterAxes, dessinerFleches, curseur, tex, styleKatex, brancherRotation, carreAngleDroit, CSS_ANALYTIQUE, EC, planScene, texCombinaison, texFraction, texDistance, texPoint } from './analytique-commun.js'

var LARG = 340, HAUT = 320, B = 3.6

var PLANS = [
  { n: [2, -1, 2], d: -3, nom: '2x − y + 2z = −3' },
  { n: [1, 2, 2], d: 4, nom: 'x + 2y + 2z = 4' },
  { n: [1, 1, 1], d: 2, nom: 'x + y + z = 2' },
  { n: [0, 0, 1], d: 1, nom: 'z = 1' },
]

var TEMPLATE = document.createElement('template')
TEMPLATE.innerHTML =
  '<style>' + EC.CSS + CSS_ANALYTIQUE + '</style>' +
  '<div class="graphe-zone"><svg id="svg" viewBox="0 0 ' + LARG + ' ' + HAUT + '" role="img" aria-label="Plan, vecteur normal, point P et pied Q de la perpendiculaire ; flèches du clavier pour tourner"></svg></div>' +
  EC.boutonsRotation(true) +
  '<div class="carte calcul" id="carte" aria-live="polite"></div>' +
  '<div class="choix" role="group" aria-label="Choisir le plan">' +
  PLANS.map(function (p, i) { return '<button class="btn" type="button" data-plan="' + i + '" aria-pressed="false">' + p.nom + '</button>' }).join('') +
  '</div>' +
  '<div class="curseurs">' +
  '<div class="titre-curseurs">Le point P</div>' +
  curseur('px', 'x de P', -3, 3, 1) + curseur('py', 'y de P', -3, 3, 1) + curseur('pz', 'z de P', -3, 3, 1) +
  '</div>' +
  '<div class="bas"><button class="btn btn-reset" type="button" id="reset">Réinitialiser</button></div>'

class DistancePointPlanWidget extends HTMLElement {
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

  _defauts() { this._i = 0; this._P = [-2, -3, 3] }

  connectedCallback() {
    if (this._pret) return
    this._pret = true
    var self = this, sh = this._sh
    var rendre = function () { self._rendre() }
    brancherRotation(sh, this._svg, this._vue, rendre)
    ;['x', 'y', 'z'].forEach(function (c, k) {
      sh.getElementById('p' + c).addEventListener('input', function (e) { self._P[k] = Math.round(+e.target.value); rendre() })
    })
    sh.querySelectorAll('[data-plan]').forEach(function (b) {
      b.addEventListener('click', function () { self._i = +b.getAttribute('data-plan'); rendre() })
    })
    sh.getElementById('reset').addEventListener('click', function () { self._defauts(); self._vue.cav = true; self._majCurseurs(); rendre() })
    this._majCurseurs()
    this._rendre()
  }

  _majCurseurs() {
    var sh = this._sh
    ;['x', 'y', 'z'].forEach(function (c, k) { sh.getElementById('p' + c).value = this._P[k] }, this)
  }

  /** Valeur du membre de gauche, t, Q et distance (exposé pour les tests). */
  _analyse() {
    var pl = PLANS[this._i], n = pl.n, P = this._P
    var v = n[0] * P[0] + n[1] * P[1] + n[2] * P[2]
    var N = n[0] * n[0] + n[1] * n[1] + n[2] * n[2]
    var tNum = pl.d - v // t = tNum ⁄ N
    return { v: v, N: N, tNum: tNum, Q: [0, 1, 2].map(function (k) { return P[k] + (tNum * n[k]) / N }), distance: Math.abs(v - pl.d) / Math.sqrt(N), dans: v === pl.d }
  }

  _rendre() {
    var sh = this._sh, pl = PLANS[this._i], n = pl.n, P = this._P, r = this._analyse()
    var scene = { cube: false, centre: [0, 0, 0], rayon: 4.4, polys: [], segs: [], points: [], centreEtiquettes: [0, 0, 0] }
    ajouterAxes(scene, 3.6, false)
    var poly = planScene(n, pl.d, B)
    if (poly.length >= 3) scene.polys.push({ pts: poly, cls: 'plan' })
    var Ps = R3(P[0], P[1], P[2]), Qs = R3(r.Q[0], r.Q[1], r.Q[2]), ns = R3(n[0], n[1], n[2])
    var ln = Math.sqrt(r.N), nU = EC.mul(1.3 / ln, ns)
    var fl = [{ a: Qs, b: EC.add(Qs, r.tNum > 0 ? EC.mul(-1, nU) : nU), cls: 'v2', nom: 'n⃗', etiq: 'etiq-v2', decalage: 14 }]
    if (!r.dans) {
      scene.segs.push({ a: Ps, b: Qs, cls: 'perp' })
      var dans = EC.sub(poly[0], Qs)
      if (EC.dot(dans, dans) < 1e-6 && poly[1]) dans = EC.sub(poly[1], Qs)
      carreAngleDroit(Qs, EC.sub(Ps, Qs), dans, 0.28, 'angle').forEach(function (s) { scene.segs.push(s) })
      scene.points.push({ X: Qs, nom: 'Q', cls: 'pt-q', r: 4, etiq: 'etiq etiq-ok', decalage: 14 })
    }
    scene.points.push({ X: Ps, nom: 'P', cls: 'pt-inter', r: 5, etiq: 'etiq etiq-m', decalage: 15 })
    var rendu = EC.dessiner(this._svg, this._vue, scene, LARG, HAUT)
    dessinerFleches(this._svg, rendu.P2, fl)

    var i = this._i
    sh.querySelectorAll('[data-plan]').forEach(function (b) { b.setAttribute('aria-pressed', +b.getAttribute('data-plan') === i ? 'true' : 'false') })
    ;['x', 'y', 'z'].forEach(function (c, k) { sh.getElementById('p' + c + '-v').textContent = String(P[k]).replace('-', '−') })
    var eq = texCombinaison(n, ['x', 'y', 'z'])
    var gauche = texCombinaison(n, ['x', 'y', 'z']).replace(/x/g, '(' + P[0] + ')').replace(/y/g, '(' + P[1] + ')').replace(/z/g, '(' + P[2] + ')')
    var carte = sh.getElementById('carte')
    var Qtex = 'Q' + texPoint(r.Q.map(function (_, k) { return texFraction(P[k] * r.N + r.tNum * n[k], r.N) }))
    if (r.dans) {
      carte.innerHTML = '<div class="verdict">P est dans le plan</div><div>' + tex(gauche + ' = ' + r.v) + ' : les coordonnées de P vérifient ' + tex(eq + ' = ' + pl.d) + '. La distance de P au plan vaut 0.</div>' +
        '<div>Le vecteur normal ' + tex('\\vec{n}' + texPoint(n)) + ' est perpendiculaire au plan en P.</div>'
      return
    }
    carte.innerHTML = '<div class="verdict">' + tex('d(P\\,;\\pi) = ' + texDistance(r.v - pl.d, r.N)) + '</div>' +
      '<div>Formule : ' + tex('\\dfrac{|' + gauche + ' - (' + pl.d + ')|}{\\sqrt{' + r.N + '}} = \\dfrac{' + Math.abs(r.v - pl.d) + '}{\\sqrt{' + r.N + '}}') + '.</div>' +
      '<div>Pied de la perpendiculaire : on part de P dans la direction de ' + tex('\\vec{n}' + texPoint(n)) + ', avec ' + tex('t = ' + texFraction(r.tNum, r.N)) + ' : ' + tex(Qtex) + '. Alors ' + tex('|PQ| = |t| \\cdot \\|\\vec{n}\\|') + ', le même nombre.</div>'
  }
}

if (!customElements.get('distance-point-plan-widget')) customElements.define('distance-point-plan-widget', DistancePointPlanWidget)
