/* ================================================================
 * <perpendiculaire-commune-widget> — atelier « La perpendiculaire
 * commune pas à pas » (5e (6h), « Orthogonalité dans l'espace »,
 * point 5 ; manuel : synthèse 5, construction 9.7, exercice 4).
 * Deux droites a et b par deux sommets du cube chacune. Si elles sont
 * gauches, la construction du cours se déroule étape par étape
 * (« Étape suivante » ⁄ « Étape précédente », « Tout montrer ») :
 * 1) par un point de b, a′ ∥ a ; plan β = (a′, b) ;
 * 2) par un point de a, d ⊥ β, de pied D′ ; plan α = (a, d) ;
 * 3) droite commune e = α ∩ β (parallèle à a) ; b perce α en C′ ;
 * 4) par C′, dans α, la perpendiculaire p à a, qui coupe a en E′ :
 *    p = (E′C′), longueur exacte |E′C′| en fonction de l'arête a.
 * Les lettres du cours sont prises par les sommets : D′, C′, E′ jouent
 * les rôles de D, C, E. Droites parallèles ou sécantes : message (pas
 * de perpendiculaire commune unique). Cube qu'on tourne (glisser,
 * boutons, flèches du clavier). Dépend de window.EspaceCommun.
 * ================================================================ */
import { styleKatex } from './katex-shadow.js'
import { brancherRotation, carreAngleDroit, distanceExacte, texApproche, tex, enLieu, CSS_ORTHO } from './orthogonalite-commun.js'

var EC = window.EspaceCommun
var LARG = 340, HAUT = 300
var NB_ETAPES = 4

var EXEMPLES = [
  { a: ['E', 'F'], b: ['C', 'H'], txt: '(EF) et (CH)' },
  { a: ['D', 'H'], b: ['C', 'E'], txt: '(DH) et (CE)' },
  { a: ['D', 'E'], b: ['C', 'H'], txt: '(DE) et (CH)' },
  { a: ['C', 'E'], b: ['B', 'G'], txt: '(CE) et (BG)' },
  { a: ['B', 'C'], b: ['E', 'H'], txt: '(BC) et (EH)' },
]

var TEMPLATE = document.createElement('template')
TEMPLATE.innerHTML =
  '<style>' + EC.CSS + CSS_ORTHO + '</style>' +
  '<div class="graphe-zone"><svg id="svg" viewBox="0 0 ' + LARG + ' ' + HAUT + '" role="img" aria-label="Cube, deux droites gauches et la construction de leur perpendiculaire commune ; flèches du clavier pour tourner"></svg></div>' +
  EC.boutonsRotation() +
  '<div class="etapes" role="group" aria-label="Étapes de la construction">' +
  '<button class="btn" type="button" id="prec">◀ Étape précédente</button>' +
  '<span class="compteur" id="compteur" aria-live="polite"></span>' +
  '<button class="btn" type="button" id="suiv">Étape suivante ▶</button>' +
  '<button class="btn" type="button" id="tout">Tout montrer</button>' +
  '</div>' +
  '<div class="carte" id="carte" aria-live="polite"></div>' +
  '<div class="selection">' +
  '<div class="ligne"><span class="libelle c1">Droite a : (</span>' + EC.select('a1', EC.SOMMETS, 'Premier sommet de a') + EC.select('a2', EC.SOMMETS, 'Second sommet de a') + '<span class="libelle c1">)</span></div>' +
  '<div class="ligne"><span class="libelle c2">Droite b : (</span>' + EC.select('b1', EC.SOMMETS, 'Premier sommet de b') + EC.select('b2', EC.SOMMETS, 'Second sommet de b') + '<span class="libelle c2">)</span></div>' +
  '</div>' +
  '<div class="etapes" role="group" aria-label="Exemples">' +
  EXEMPLES.map(function (e, i) { return '<button class="btn" type="button" data-ex="' + i + '">' + e.txt + '</button>' }).join('') +
  '</div>' +
  '<div class="message" id="message" aria-live="polite"></div>' +
  '<div class="bas"><button class="btn btn-reset" type="button" id="reset">Réinitialiser</button></div>'

class PerpendiculaireCommuneWidget extends HTMLElement {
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
    this._a = ['D', 'E']
    this._b = ['C', 'H']
    this._etape = 0
  }

  connectedCallback() {
    if (this._pret) return
    this._pret = true
    var self = this, sh = this._sh
    var rendre = function () { self._rendre() }
    brancherRotation(sh, this._svg, this._vue, rendre)
    ;['a1', 'a2'].forEach(function (id, k) { sh.getElementById(id).addEventListener('change', function (e) { self._a[k] = e.target.value; self._etape = 0; rendre() }) })
    ;['b1', 'b2'].forEach(function (id, k) { sh.getElementById(id).addEventListener('change', function (e) { self._b[k] = e.target.value; self._etape = 0; rendre() }) })
    sh.getElementById('prec').addEventListener('click', function () { self._etape = Math.max(0, self._etape - 1); rendre() })
    sh.getElementById('suiv').addEventListener('click', function () { self._etape = Math.min(NB_ETAPES, self._etape + 1); rendre() })
    sh.getElementById('tout').addEventListener('click', function () { self._etape = NB_ETAPES; rendre() })
    sh.querySelectorAll('[data-ex]').forEach(function (bt) {
      bt.addEventListener('click', function () {
        var ex = EXEMPLES[+bt.getAttribute('data-ex')]
        self._a = ex.a.slice(); self._b = ex.b.slice(); self._etape = 0
        self._majSelects(); rendre()
      })
    })
    sh.getElementById('reset').addEventListener('click', function () { self._defauts(); self._vue.cav = true; self._majSelects(); rendre() })
    this._majSelects()
    this._rendre()
  }

  _majSelects() {
    var sh = this._sh
    sh.getElementById('a1').value = this._a[0]; sh.getElementById('a2').value = this._a[1]
    sh.getElementById('b1').value = this._b[0]; sh.getElementById('b2').value = this._b[1]
  }

  /** Construction complète (exposée pour les tests). */
  _analyse() {
    var a = this._a, b = this._b
    if (a[0] === a[1] || b[0] === b[1]) return { msg: 'Choisis deux sommets différents pour chaque droite.' }
    var La = EC.droite(a[0], a[1]), Lb = EC.droite(b[0], b[1])
    var u = La.u, v = Lb.u, n = EC.cross(u, v), w = EC.sub(Lb.P, La.P)
    var res = { La: La, Lb: Lb }
    if (EC.memeDroite(La, Lb)) { res.refus = 'Les deux droites sont confondues : choisis deux droites gauches.'; return res }
    if (EC.nul(n)) { res.refus = La.nom + ' et ' + Lb.nom + ' sont parallèles. Toute droite de leur plan perpendiculaire à l\'une coupe aussi l\'autre à angle droit : il y en a une infinité. Le théorème parle de droites gauches.'; return res }
    if (EC.dot(n, w) === 0) { res.refus = La.nom + ' et ' + Lb.nom + ' sont sécantes : elles sont coplanaires. La perpendiculaire commune se construit pour deux droites gauches.'; return res }
    var A = La.P, B = Lb.P
    var nn = EC.dot(n, n)
    var Dp = EC.sub(A, EC.mul(EC.dot(n, EC.sub(A, B)) / nn, n)) // pied de d sur β
    var m = EC.cross(u, n) // normale de α
    var t = EC.dot(m, EC.sub(A, B)) / EC.dot(m, v)
    var Cp = EC.add(B, EC.mul(t, v)) // b perce α
    var Ep = EC.add(A, EC.mul(EC.dot(EC.sub(Cp, A), u) / EC.dot(u, u), u)) // sur a
    var nw = EC.dot(n, w)
    var dist = distanceExacte(nw * nw, 4 * nn, 'ℓ')
    var loc = function (X, nom) { var R = EC.versRat(X); return R ? EC.localiser(R, nom) : { nom: nom, txt: nom } }
    res.A = A; res.B = B; res.n = n; res.m = m; res.Dp = Dp; res.Cp = Cp; res.Ep = Ep; res.dist = dist
    res.locC = loc(Cp, 'C′'); res.locE = loc(Ep, 'E′'); res.locD = loc(Dp, 'D′')
    return res
  }

  _rendre() {
    var sh = this._sh, r = this._analyse(), k = this._etape
    var msg = sh.getElementById('message'), carte = sh.getElementById('carte')
    msg.textContent = r.msg || r.refus || ''
    var ok = !r.msg && !r.refus
    sh.getElementById('prec').disabled = !ok || k === 0
    sh.getElementById('suiv').disabled = !ok || k === NB_ETAPES
    sh.getElementById('tout').disabled = !ok || k === NB_ETAPES
    sh.getElementById('compteur').textContent = ok ? 'Étape ' + k + ' / ' + NB_ETAPES : ''
    var scene = { polys: [], segs: [], points: [] }
    var a = this._a, b = this._b
    var extra = []
    if (ok) {
      ;[r.Dp, r.Cp, r.Ep].forEach(function (X) { if (X.every(function (c) { return c > -2 && c < 4 })) extra.push(X) })
    }
    var bx = EC.boite(extra)
    if (r.La) {
      if (ok && k >= 1) scene.polys.push({ pts: EC.planBoite(r.B, r.n, bx), cls: 'plan2' })
      if (ok && k >= 2) scene.polys.push({ pts: EC.planBoite(r.A, r.m, bx), cls: 'plan' })
      var sa = EC.segmentDroite(r.La.P, r.La.u, bx), sb = EC.segmentDroite(r.Lb.P, r.Lb.u, bx)
      if (sa) scene.segs.push({ a: sa[0], b: sa[1], cls: 'd1x' })
      if (sb) scene.segs.push({ a: sb[0], b: sb[1], cls: 'd2x' })
      scene.segs.push({ a: r.La.P, b: EC.add(r.La.P, r.La.u), cls: 'd1' })
      scene.segs.push({ a: r.Lb.P, b: EC.add(r.Lb.P, r.Lb.u), cls: 'd2' })
    }
    if (ok && k >= 1) {
      var sa2 = EC.segmentDroite(r.B, r.La.u, bx)
      if (sa2) scene.segs.push({ a: sa2[0], b: sa2[1], cls: 'd1x' })
    }
    if (ok && k >= 2) {
      scene.segs.push({ a: r.A, b: r.Dp, cls: 'd3' })
      carreAngleDroit(r.Dp, r.La.u, EC.sub(r.A, r.Dp), 0.26, 'angle').forEach(function (s) { scene.segs.push(s) })
    }
    if (ok && k >= 3) {
      var se = EC.segmentDroite(r.Dp, r.La.u, bx)
      if (se) scene.segs.push({ a: se[0], b: se[1], cls: 'trace' })
    }
    if (ok && k >= 4) {
      var sp = EC.segmentDroite(r.Cp, r.n, bx)
      if (sp) scene.segs.push({ a: sp[0], b: sp[1], cls: 'aide' })
      scene.segs.push({ a: r.Ep, b: r.Cp, cls: 'perp' })
      carreAngleDroit(r.Ep, r.La.u, r.n, 0.26, 'angle-ok').forEach(function (s) { scene.segs.push(s) })
      carreAngleDroit(r.Cp, r.Lb.u, EC.mul(-1, r.n), 0.26, 'angle-ok').forEach(function (s) { scene.segs.push(s) })
    }
    EC.SOMMETS.forEach(function (nm) {
      var enA = a.indexOf(nm) >= 0, enB = b.indexOf(nm) >= 0
      scene.points.push({ X: EC.PTS[nm], nom: nm, cls: enA ? 'pt-a' : enB ? 'pt-b' : 'pt', r: enA || enB ? 4.4 : 2.6, etiq: 'etiq' })
    })
    if (ok && k >= 2) scene.points.push({ X: r.Dp, nom: 'D′', cls: 'pt', r: 4, etiq: 'etiq etiq-p', decalage: 16 })
    if (ok && k >= 3) scene.points.push({ X: r.Cp, nom: 'C′', cls: 'pt-ok', r: 4.6, etiq: 'etiq etiq-ok', decalage: 16 })
    if (ok && k >= 4) scene.points.push({ X: r.Ep, nom: 'E′', cls: 'pt-perp', r: 4.6, etiq: 'etiq etiq-m', decalage: 16 })
    EC.dessiner(this._svg, this._vue, scene, LARG, HAUT)

    if (!ok) { carte.hidden = !r.refus; carte.innerHTML = r.refus ? '<div class="refus">Pas de construction</div><div>' + r.refus + '</div>' : ''; return }
    carte.hidden = false
    var na = r.La.nom, nb = r.Lb.nom
    var lignes = ['<li>' + na + ' et ' + nb + ' sont gauches : elles ne se coupent pas et ne sont pas parallèles.</li>']
    if (k >= 1) lignes.push('<li><b>Étape 1.</b> Par le point ' + b[0] + ' de b, on mène a′ parallèle à a. Le plan β (bleu), formé par a′ et b, contient b et il est parallèle à a.</li>')
    if (k >= 2) lignes.push('<li><b>Étape 2.</b> Par le point ' + a[0] + ' de a, on mène d perpendiculaire à β (violet foncé) ; elle perce β en D′. Le plan α (violet), formé par a et d, est perpendiculaire à β.</li>')
    if (k >= 3) lignes.push('<li><b>Étape 3.</b> α et β se coupent suivant une droite e (tirets gris), parallèle à a. La droite b perce α ' + enLieu(r.locC) + '.</li>')
    if (k >= 4) lignes.push('<li><b>Étape 4.</b> Par C′, on mène dans α la perpendiculaire p à a. Elle coupe a ' + enLieu(r.locE) + '. La droite (E′C′), en rouge, coupe a et b à angle droit : c\'est la perpendiculaire commune.</li>')
    var fin = k >= 4
      ? '<div class="verdict">Distance entre a et b : ' + tex('|E\'C\'| = ' + r.dist.tex) + ' ' + tex(texApproche(r.dist.valeur, 'ℓ')) + '</div><div class="note">ℓ est l\'arête du cube. Les primes évitent la confusion avec les sommets D, C et E.</div>'
      : '<div class="note">Clique sur « Étape suivante ».</div>'
    carte.innerHTML = '<ol>' + lignes.join('') + '</ol>' + fin
  }
}

if (!customElements.get('perpendiculaire-commune-widget')) customElements.define('perpendiculaire-commune-widget', PerpendiculaireCommuneWidget)
