/* ================================================================
 * <distances-cube-widget> — atelier « Distances dans un cube »
 * (5e (6h), « Orthogonalité dans l'espace », point 6 ; manuel :
 * synthèse 6, définitions 9.8, 9.9, 9.10).
 * Trois modes : un point et un plan (trois points), un point et une
 * droite, deux droites. L'atelier trace la perpendiculaire, marque son
 * pied H (ou les points E et C de la perpendiculaire commune) et donne
 * la distance EXACTE en fonction de l'arête a (cube de côté 2 en
 * interne : coordonnées entières, calcul exact a√m ⁄ q, jamais de
 * coordonnée affichée), avec une valeur approchée. Cas particuliers :
 * point dans le plan ou sur la droite (distance 0), droites sécantes
 * (0), droites parallèles (distance d'un point de l'une à l'autre).
 * Rotation au doigt, aux boutons, aux flèches. Dépend de
 * window.EspaceCommun (moteur 3D de la 4e).
 * ================================================================ */
import { styleKatex } from './katex-shadow.js'
import { brancherRotation, carreAngleDroit, distanceExacte, texApproche, tex, enLieu, CSS_ORTHO } from './orthogonalite-commun.js'

var EC = window.EspaceCommun
var LARG = 340, HAUT = 300

var TEMPLATE = document.createElement('template')
TEMPLATE.innerHTML =
  '<style>' + EC.CSS + CSS_ORTHO + '</style>' +
  '<div class="modes" role="group" aria-label="Type de distance">' +
  '<button class="btn" type="button" data-mode="plan">Point et plan</button>' +
  '<button class="btn" type="button" data-mode="droite">Point et droite</button>' +
  '<button class="btn" type="button" data-mode="droites">Deux droites</button>' +
  '</div>' +
  '<div class="graphe-zone"><svg id="svg" viewBox="0 0 ' + LARG + ' ' + HAUT + '" role="img" aria-label="Cube, perpendiculaire et son pied ; flèches du clavier pour tourner"></svg></div>' +
  EC.boutonsRotation() +
  '<div class="carte" id="carte" aria-live="polite"></div>' +
  '<div class="selection">' +
  '<div class="ligne" id="g-point"><span class="libelle c1">Point :</span>' + EC.select('x', null, 'Point') + '</div>' +
  '<div class="ligne" id="g-plan"><span class="libelle cp">Plan : (</span>' + EC.select('p1', null, 'Premier point du plan') + EC.select('p2', null, 'Deuxième point du plan') + EC.select('p3', null, 'Troisième point du plan') + '<span class="libelle cp">)</span></div>' +
  '<div class="ligne" id="g-l"><span class="libelle c2">Droite : (</span>' + EC.select('l1', null, 'Premier point de la droite') + EC.select('l2', null, 'Second point de la droite') + '<span class="libelle c2">)</span></div>' +
  '<div class="ligne" id="g-m"><span class="libelle c1">Autre droite : (</span>' + EC.select('m1', null, 'Premier point de l\'autre droite') + EC.select('m2', null, 'Second point de l\'autre droite') + '<span class="libelle c1">)</span></div>' +
  '<div class="note">' + EC.NOTE_POINTS + '</div>' +
  '</div>' +
  '<div class="message" id="message" aria-live="polite"></div>' +
  '<div class="bas"><button class="btn btn-reset" type="button" id="reset">Réinitialiser</button></div>'

var DEFAUTS = {
  plan: { x: 'A', p: ['B', 'D', 'E'] },
  droite: { x: 'B', l: ['A', 'G'] },
  droites: { m: ['D', 'E'], l: ['C', 'H'] },
}

class DistancesCubeWidget extends HTMLElement {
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
    this._mode = 'plan'
    this._x = 'A'
    this._p = ['B', 'D', 'E']
    this._l = ['A', 'G']
    this._m = ['D', 'E']
  }

  connectedCallback() {
    if (this._pret) return
    this._pret = true
    var self = this, sh = this._sh
    var rendre = function () { self._rendre() }
    brancherRotation(sh, this._svg, this._vue, rendre)
    sh.querySelectorAll('[data-mode]').forEach(function (bt) {
      bt.addEventListener('click', function () {
        var m = bt.getAttribute('data-mode')
        self._mode = m
        var d = DEFAUTS[m]
        if (d.x) self._x = d.x
        if (d.p) self._p = d.p.slice()
        if (d.l) self._l = d.l.slice()
        if (d.m) self._m = d.m.slice()
        self._majSelects(); rendre()
      })
    })
    sh.getElementById('x').addEventListener('change', function (e) { self._x = e.target.value; rendre() })
    ;['p1', 'p2', 'p3'].forEach(function (id, k) { sh.getElementById(id).addEventListener('change', function (e) { self._p[k] = e.target.value; rendre() }) })
    ;['l1', 'l2'].forEach(function (id, k) { sh.getElementById(id).addEventListener('change', function (e) { self._l[k] = e.target.value; rendre() }) })
    ;['m1', 'm2'].forEach(function (id, k) { sh.getElementById(id).addEventListener('change', function (e) { self._m[k] = e.target.value; rendre() }) })
    sh.getElementById('reset').addEventListener('click', function () { self._defauts(); self._vue.cav = true; self._majSelects(); rendre() })
    this._majSelects()
    this._rendre()
  }

  _majSelects() {
    var sh = this._sh
    sh.getElementById('x').value = this._x
    ;['p1', 'p2', 'p3'].forEach(function (id, k) { sh.getElementById(id).value = this._p[k] }, this)
    ;['l1', 'l2'].forEach(function (id, k) { sh.getElementById(id).value = this._l[k] }, this)
    ;['m1', 'm2'].forEach(function (id, k) { sh.getElementById(id).value = this._m[k] }, this)
  }

  /** Pied(s), distance exacte et justification (exposé pour les tests). */
  _analyse() {
    var mode = this._mode, X = EC.PTS[this._x]
    var loc = function (R, nom) { return EC.localiser(R, nom) }
    if (mode === 'plan') {
      var p = this._p
      if (p[0] === p[1] || p[0] === p[2] || p[1] === p[2]) return { msg: 'Choisis trois points différents pour le plan.' }
      var pl = EC.plan(p)
      if (!pl) return { msg: 'Ces trois points sont alignés : ils ne déterminent pas un plan.' }
      var k = EC.dot(pl.n, EC.sub(X, pl.V)), nn = EC.dot(pl.n, pl.n)
      var res = { mode: mode, pl: pl, X: X }
      if (k === 0) { res.zero = true; res.titre = 'Le point ' + this._x + ' est dans le plan ' + pl.nom + ' : la distance vaut 0.'; return res }
      res.H = EC.ptRat(X, -k, nn, pl.n)
      res.locH = loc(res.H, 'H')
      res.dist = distanceExacte(k * k, 4 * nn)
      res.titre = 'Distance de ' + this._x + ' au plan ' + pl.nom
      res.lignes = ['On mène par ' + this._x + ' la perpendiculaire au plan ' + pl.nom + '. Son pied est ' + res.locH.txt + '.', 'La distance est la longueur du segment [' + this._x + 'H].']
      res.nomH = res.locH.nom
      return res
    }
    var l = this._l
    if (l[0] === l[1]) return { msg: 'Choisis deux points différents pour la droite.' }
    var L = EC.droite(l[0], l[1])
    if (mode === 'droite') {
      var w = EC.sub(X, L.P), cr = EC.cross(L.u, w), uu = EC.dot(L.u, L.u)
      var r = { mode: mode, L: L, X: X }
      if (EC.nul(cr)) { r.zero = true; r.titre = 'Le point ' + this._x + ' est sur la droite ' + L.nom + ' : la distance vaut 0.'; return r }
      r.H = EC.ptRat(L.P, EC.dot(L.u, w), uu, L.u)
      r.locH = loc(r.H, 'H')
      r.dist = distanceExacte(EC.dot(cr, cr), 4 * uu)
      r.titre = 'Distance de ' + this._x + ' à la droite ' + L.nom
      r.lignes = ['Le plan perpendiculaire à ' + L.nom + ' qui passe par ' + this._x + ' est percé par ' + L.nom + ' ' + enLieu(r.locH) + '.', 'La distance est la longueur du segment [' + this._x + 'H], perpendiculaire à ' + L.nom + '.']
      r.nomH = r.locH.nom
      return r
    }
    var m = this._m
    if (m[0] === m[1]) return { msg: 'Choisis deux points différents pour l\'autre droite.' }
    var Mv = EC.droite(m[0], m[1])
    var s = { mode: mode, L: L, M: Mv }
    if (EC.memeDroite(L, Mv)) { s.zero = true; s.titre = 'Les deux droites sont confondues : la distance vaut 0.'; return s }
    var u = Mv.u, v = L.u, n = EC.cross(u, v), ww = EC.sub(L.P, Mv.P)
    if (EC.nul(n)) {
      var c2 = EC.cross(u, ww), u2 = EC.dot(u, u)
      s.para = true
      s.E = { n: Mv.P.slice(), d: 1 }
      s.C = EC.ptRat(L.P, -EC.dot(v, ww), EC.dot(v, v), v)
      s.dist = distanceExacte(EC.dot(c2, c2), 4 * u2)
      s.titre = 'Distance entre deux droites parallèles'
      s.lignes = [Mv.nom + ' et ' + L.nom + ' sont parallèles : leur distance est celle de n\'importe quel point de l\'une à l\'autre.', 'Depuis ' + m[0] + ', le pied de la perpendiculaire sur ' + L.nom + ' est ' + loc(s.C, 'C').txt + '.']
      return s
    }
    var k2 = EC.dot(n, ww), nn2 = EC.dot(n, n)
    if (k2 === 0) { s.zero = true; s.titre = Mv.nom + ' et ' + L.nom + ' sont sécantes : la distance vaut 0.'; return s }
    // E sur la première droite (Mv), C sur la seconde (L)
    s.E = EC.ptRat(Mv.P, EC.dot(EC.cross(ww, v), n), nn2, u)
    s.C = EC.ptRat(L.P, EC.dot(EC.cross(ww, u), n), nn2, v)
    s.dist = distanceExacte(k2 * k2, 4 * nn2)
    s.titre = 'Distance entre deux droites gauches'
    s.lignes = [Mv.nom + ' et ' + L.nom + ' sont gauches. Leur perpendiculaire commune les coupe ' + enLieu(loc(s.E, 'E')) + ' et ' + enLieu(loc(s.C, 'C')) + '.', 'La distance est la longueur du segment [EC].']
    return s
  }

  _rendre() {
    var sh = this._sh, r = this._analyse(), mode = this._mode
    sh.querySelectorAll('[data-mode]').forEach(function (bt) { bt.setAttribute('aria-pressed', bt.getAttribute('data-mode') === mode ? 'true' : 'false') })
    sh.getElementById('g-point').hidden = mode === 'droites'
    sh.getElementById('g-plan').hidden = mode !== 'plan'
    sh.getElementById('g-l').hidden = mode === 'plan'
    sh.getElementById('g-m').hidden = mode !== 'droites'
    sh.getElementById('message').textContent = r.msg || ''
    var scene = { polys: [], segs: [], points: [] }
    var bx = EC.boite([])
    var choisis = []
    if (r.pl) {
      scene.polys.push({ pts: EC.planBoite(r.pl.V, r.pl.n, bx), cls: 'plan' })
      choisis = choisis.concat(this._p)
    }
    if (r.L) {
      var sl = EC.segmentDroite(r.L.P, r.L.u, bx)
      if (sl) scene.segs.push({ a: sl[0], b: sl[1], cls: 'd2x' })
      scene.segs.push({ a: r.L.P, b: EC.add(r.L.P, r.L.u), cls: 'd2' })
      choisis = choisis.concat(this._l)
    }
    if (r.M) {
      var sm = EC.segmentDroite(r.M.P, r.M.u, bx)
      if (sm) scene.segs.push({ a: sm[0], b: sm[1], cls: 'd1x' })
      scene.segs.push({ a: r.M.P, b: EC.add(r.M.P, r.M.u), cls: 'd1' })
      choisis = choisis.concat(this._m)
    }
    var pointX = mode !== 'droites' ? this._x : null
    if (r.H && r.X) {
      var Hv = EC.ratVal(r.H)
      scene.segs.push({ a: r.X, b: Hv, cls: 'perp' })
      var dirX = EC.sub(r.X, Hv)
      var dirPied = r.pl ? EC.sub(EC.PTS[this._p[1]], EC.PTS[this._p[0]]) : r.L.u
      carreAngleDroit(Hv, dirPied, dirX, 0.26, 'angle-ok').forEach(function (s) { scene.segs.push(s) })
      scene.points.push({ X: Hv, nom: r.nomH === 'H' ? 'H' : null, cls: 'pt-perp', r: 4.8, etiq: 'etiq etiq-m', decalage: 16 })
    }
    if (r.E && r.C) {
      var Ev = EC.ratVal(r.E), Cv = EC.ratVal(r.C)
      scene.segs.push({ a: Ev, b: Cv, cls: 'perp' })
      var dEC = EC.sub(Cv, Ev)
      carreAngleDroit(Ev, r.M.u, dEC, 0.24, 'angle-ok').forEach(function (s) { scene.segs.push(s) })
      carreAngleDroit(Cv, r.L.u, EC.mul(-1, dEC), 0.24, 'angle-ok').forEach(function (s) { scene.segs.push(s) })
      var nE = EC.nomPoint(r.E), nC = EC.nomPoint(r.C)
      scene.points.push({ X: Ev, nom: nE ? null : 'E', cls: 'pt-perp', r: 4.6, etiq: 'etiq etiq-m', decalage: 16 })
      scene.points.push({ X: Cv, nom: nC ? null : 'C', cls: 'pt-perp', r: 4.6, etiq: 'etiq etiq-m', decalage: 16 })
    }
    EC.NOMS.forEach(function (nm) {
      var estSommet = EC.SOMMETS.indexOf(nm) >= 0
      var estX = nm === pointX, choisi = choisis.indexOf(nm) >= 0
      if (!estSommet && !estX && !choisi) return
      scene.points.push({ X: EC.PTS[nm], nom: nm, cls: estX ? 'pt-a' : choisi ? 'pt-choisi' : 'pt', r: estX ? 5 : choisi ? 4 : 2.6, etiq: estSommet ? 'etiq' : 'etiq etiq-n' })
    })
    EC.dessiner(this._svg, this._vue, scene, LARG, HAUT)
    var carte = sh.getElementById('carte')
    if (r.msg) { carte.hidden = true; carte.innerHTML = ''; return }
    carte.hidden = false
    if (r.zero) { carte.innerHTML = '<div class="verdict">' + r.titre + '</div>'; return }
    carte.innerHTML = '<div class="verdict">' + r.titre + ' : ' + tex(r.dist.tex) + ' ' + tex(texApproche(r.dist.valeur)) + '</div><ol>' +
      r.lignes.map(function (x) { return '<li>' + x + '</li>' }).join('') + '</ol><div class="note">a est l\'arête du cube.</div>'
  }
}

if (!customElements.get('distances-cube-widget')) customElements.define('distances-cube-widget', DistancesCubeWidget)
