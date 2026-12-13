/* ================================================================
 * <orthogonalite-cube-widget> — atelier « Deux droites dans un cube »
 * (5e (6h), « Orthogonalité dans l'espace », point 1 ; manuel :
 * exploration 1, synthèse 1, exercice 1).
 * On choisit deux droites par deux points nommés chacune (sommets,
 * milieux I, J, K, centres O, O′ du moteur de la 4e). L'atelier dit si
 * elles sont confondues, parallèles, sécantes et perpendiculaires,
 * sécantes sans être perpendiculaires, gauches et orthogonales, ou
 * gauches sans être orthogonales, avec la justification du cours. Pour
 * deux droites gauches, il trace la parallèle à la seconde menée par un
 * point de la première (définition des droites orthogonales) et marque
 * l'angle droit. Cube qu'on tourne (glisser, boutons, flèches du
 * clavier). Calculs EXACTS (coordonnées entières, jamais affichées).
 * Dépend de window.EspaceCommun (importé avant par le register).
 * ================================================================ */
import { brancherRotation, carreAngleDroit, angleDroites, texteAngle, enLieu, CSS_ORTHO } from './orthogonalite-commun.js'

var EC = window.EspaceCommun
var LARG = 340, HAUT = 300

var EXEMPLES = [
  { a: ['A', 'B'], b: ['C', 'G'], txt: '(AB) et (CG)' },
  { a: ['A', 'B'], b: ['B', 'G'], txt: '(AB) et (BG)' },
  { a: ['D', 'C'], b: ['E', 'B'], txt: '(DC) et (EB)' },
  { a: ['E', 'D'], b: ['B', 'G'], txt: '(ED) et (BG)' },
  { a: ['A', 'G'], b: ['B', 'D'], txt: '(AG) et (BD)' },
]

var TEMPLATE = document.createElement('template')
TEMPLATE.innerHTML =
  '<style>' + EC.CSS + CSS_ORTHO + '</style>' +
  '<div class="graphe-zone"><svg id="svg" viewBox="0 0 ' + LARG + ' ' + HAUT + '" role="img" aria-label="Cube et deux droites ; flèches du clavier pour tourner"></svg></div>' +
  EC.boutonsRotation() +
  '<div class="selection">' +
  '<div class="ligne"><span class="libelle c1">Droite a : (</span>' + EC.select('a1', null, 'Premier point de a') + EC.select('a2', null, 'Second point de a') + '<span class="libelle c1">)</span></div>' +
  '<div class="ligne"><span class="libelle c2">Droite b : (</span>' + EC.select('b1', null, 'Premier point de b') + EC.select('b2', null, 'Second point de b') + '<span class="libelle c2">)</span></div>' +
  '<div class="note">' + EC.NOTE_POINTS + '</div>' +
  '</div>' +
  '<div class="etapes" role="group" aria-label="Exemples du cours">' +
  EXEMPLES.map(function (e, i) { return '<button class="btn" type="button" data-ex="' + i + '">' + e.txt + '</button>' }).join('') +
  '</div>' +
  '<div class="message" id="message" aria-live="polite"></div>' +
  '<div class="carte" id="carte" aria-live="polite"></div>' +
  '<div class="bas"><button class="btn btn-reset" type="button" id="reset">Réinitialiser</button></div>'

class OrthogonaliteCubeWidget extends HTMLElement {
  constructor() {
    super()
    var sh = this.attachShadow({ mode: 'open' })
    sh.appendChild(TEMPLATE.content.cloneNode(true))
    this._sh = sh
    this._svg = sh.getElementById('svg')
    this._vue = { cav: true, fuite: 30, yaw: 30, pitch: 20 }
    this._defauts()
  }

  _defauts() {
    this._a = ['A', 'B']
    this._b = ['C', 'G']
  }

  connectedCallback() {
    if (this._pret) return
    this._pret = true
    var self = this, sh = this._sh
    brancherRotation(sh, this._svg, this._vue, function () { self._rendre() })
    ;['a1', 'a2'].forEach(function (id, k) { sh.getElementById(id).addEventListener('change', function (e) { self._a[k] = e.target.value; self._rendre() }) })
    ;['b1', 'b2'].forEach(function (id, k) { sh.getElementById(id).addEventListener('change', function (e) { self._b[k] = e.target.value; self._rendre() }) })
    sh.querySelectorAll('[data-ex]').forEach(function (bt) {
      bt.addEventListener('click', function () {
        var ex = EXEMPLES[+bt.getAttribute('data-ex')]
        self._a = ex.a.slice(); self._b = ex.b.slice()
        self._majSelects(); self._rendre()
      })
    })
    sh.getElementById('reset').addEventListener('click', function () {
      self._defauts(); self._vue.cav = true
      self._majSelects(); self._rendre()
    })
    this._majSelects()
    this._rendre()
  }

  _majSelects() {
    var sh = this._sh
    sh.getElementById('a1').value = this._a[0]; sh.getElementById('a2').value = this._a[1]
    sh.getElementById('b1').value = this._b[0]; sh.getElementById('b2').value = this._b[1]
  }

  /** Position des deux droites et justification (exposé pour les tests). */
  _analyse() {
    var a = this._a, b = this._b
    if (a[0] === a[1] || b[0] === b[1]) return { msg: 'Choisis deux points différents pour chaque droite.' }
    var La = EC.droite(a[0], a[1]), Lb = EC.droite(b[0], b[1])
    var na = La.nom, nb = Lb.nom
    var res = { La: La, Lb: Lb }
    var u = La.u, v = Lb.u, w = EC.sub(Lb.P, La.P), n = EC.cross(u, v)
    var ang = angleDroites(u, v)
    res.angle = ang
    if (EC.memeDroite(La, Lb)) {
      res.type = 'confondues'; res.titre = 'Droites confondues'
      res.lignes = ['Les quatre points sont alignés : ' + na + ' et ' + nb + ' sont la même droite.']
      return res
    }
    if (EC.nul(n)) {
      res.type = 'paralleles'; res.titre = 'Droites parallèles'
      res.lignes = [na + ' et ' + nb + ' ont la même direction et sont distinctes : elles sont parallèles, donc coplanaires.', 'Deux droites parallèles ne sont jamais orthogonales.']
      return res
    }
    var perp = EC.dot(u, v) === 0
    if (EC.dot(n, w) === 0) {
      // sécantes : La.P + t·u avec t = ((w × v) · n) ⁄ (n · n)
      var M = EC.ptRat(La.P, EC.dot(EC.cross(w, v), n), EC.dot(n, n), u)
      var loc = EC.localiser(M, 'M')
      res.type = perp ? 'perpendiculaires' : 'secantes'
      res.M = M; res.loc = loc
      res.titre = perp ? 'Sécantes et perpendiculaires' : 'Sécantes, pas perpendiculaires'
      res.lignes = [
        na + ' et ' + nb + ' se coupent ' + enLieu(loc) + '.',
        perp ? 'Elles y forment un angle droit : elles sont perpendiculaires, donc aussi orthogonales.' : 'Elles y forment un angle de ' + texteAngle(ang) + ' : elles ne sont pas perpendiculaires, ni orthogonales.',
      ]
      if (loc.dehors) res.lignes.push('Le point commun est hors du cube : prolonge les droites.')
      return res
    }
    res.type = perp ? 'orthogonales' : 'gauches'
    res.titre = perp ? 'Gauches et orthogonales' : 'Gauches, pas orthogonales'
    var X = null
    for (var i = 0; i < EC.NOMS.length; i++) {
      var c = EC.NOMS[i]
      if (c === a[0]) continue
      if (EC.nul(EC.cross(EC.sub(EC.PTS[c], La.P), v))) { X = c; break }
    }
    res.X = X
    var par = X ? '(' + a[0] + X + ')' : 'la parallèle à ' + nb + ' menée par ' + a[0]
    res.lignes = [
      na + ' et ' + nb + ' ne se coupent pas et ne sont pas parallèles : aucun plan ne les contient, elles sont gauches.',
      'Fais glisser ' + nb + ' jusqu\'au point ' + a[0] + ' de ' + na + ' : la parallèle à ' + nb + ' menée par ' + a[0] + (X ? ' est ' + par : '') + '.',
      perp ? 'Elle coupe ' + na + ' à angle droit en ' + a[0] + ' : ' + na + ' et ' + nb + ' sont orthogonales.' : 'Elle forme avec ' + na + ' un angle de ' + texteAngle(ang) + ' : ' + na + ' et ' + nb + ' ne sont pas orthogonales.',
    ]
    return res
  }

  _rendre() {
    var sh = this._sh, r = this._analyse()
    sh.getElementById('message').textContent = r.msg || ''
    var scene = { polys: [], segs: [], points: [] }
    var extra = []
    var Mv = r.M ? EC.ratVal(r.M) : null
    var loin = Mv && Mv.some(function (c) { return c < -3 || c > 5 })
    if (Mv && !loin) extra.push(Mv)
    var bx = EC.boite(extra)
    if (r.La) {
      var sa = EC.segmentDroite(r.La.P, r.La.u, bx), sb = EC.segmentDroite(r.Lb.P, r.Lb.u, bx)
      if (sa) scene.segs.push({ a: sa[0], b: sa[1], cls: 'd1x' })
      if (sb) scene.segs.push({ a: sb[0], b: sb[1], cls: 'd2x' })
      if (r.type === 'orthogonales' || r.type === 'gauches') {
        var sp = EC.segmentDroite(r.La.P, r.Lb.u, bx)
        if (sp) scene.segs.push({ a: sp[0], b: sp[1], cls: 'aide' })
        if (r.type === 'orthogonales') carreAngleDroit(r.La.P, r.La.u, r.Lb.u, 0.32, 'angle-ok').forEach(function (s) { scene.segs.push(s) })
      }
      scene.segs.push({ a: r.La.P, b: EC.add(r.La.P, r.La.u), cls: 'd1' })
      scene.segs.push({ a: r.Lb.P, b: EC.add(r.Lb.P, r.Lb.u), cls: 'd2' })
      if (r.type === 'perpendiculaires' && Mv) carreAngleDroit(Mv, r.La.u, r.Lb.u, 0.32, 'angle-ok').forEach(function (s) { scene.segs.push(s) })
    }
    var choisisA = this._a, choisisB = this._b
    EC.NOMS.forEach(function (nm) {
      var estSommet = EC.SOMMETS.indexOf(nm) >= 0
      var enA = choisisA.indexOf(nm) >= 0, enB = choisisB.indexOf(nm) >= 0
      if (!estSommet && !enA && !enB) return
      scene.points.push({ X: EC.PTS[nm], nom: nm, cls: enA ? 'pt-a' : enB ? 'pt-b' : 'pt', r: enA || enB ? 4.4 : 2.6, etiq: estSommet ? 'etiq' : 'etiq etiq-n' })
    })
    if (Mv && !loin) scene.points.push({ X: Mv, nom: r.loc && r.loc.nom === 'M' ? 'M' : null, cls: 'pt-inter', r: 5.2, etiq: 'etiq etiq-m' })
    EC.dessiner(this._svg, this._vue, scene, LARG, HAUT)
    var carte = sh.getElementById('carte')
    if (r.msg) { carte.hidden = true; carte.innerHTML = ''; return }
    carte.hidden = false
    carte.innerHTML = '<div class="verdict">' + r.titre + '</div><ol>' + r.lignes.map(function (l) { return '<li>' + l + '</li>' }).join('') + '</ol>' +
      (r.type === 'orthogonales' || r.type === 'gauches' ? '<div class="note">En tirets gris : la parallèle à b menée par ' + this._a[0] + '.</div>' : '')
  }
}

if (!customElements.get('orthogonalite-cube-widget')) customElements.define('orthogonalite-cube-widget', OrthogonaliteCubeWidget)
