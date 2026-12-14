/* ================================================================
 * <sarrus-widget> — atelier « La règle de Sarrus pas à pas »
 * (5e (6h), « Géométrie analytique de l'espace », point « Matrices et
 * déterminants » ; manuel : synthèse 9, exercice 8).
 * On écrit les neuf termes d'une matrice d'ordre 3 (champs libres, jamais
 * de blocage de la frappe ; « − » accepté, virgule décimale) ou on choisit
 * un exemple. Les deux premières colonnes sont recopiées à droite ; on
 * avance diagonale par diagonale : les trois qui descendent (ajoutées),
 * puis les trois qui montent (retirées), et le total. Un terme illisible
 * est signalé, sans calcul. Figure SVG seule dans son conteneur.
 * ================================================================ */
import { tex, styleKatex } from './katex-shadow.js'
import { CSS_ANALYTIQUE, EC } from './analytique-commun.js'

var LARG = 340, HAUT = 200
var SVGNS = 'http://www.w3.org/2000/svg'
var EX = {
  cours: [[3, 0, 1], [4, 2, -1], [2, 1, -2]],
  b: [[2, 1, 0], [1, 2, 3], [2, 1, 4]],
  a7: [[2, 6, 3], [1, 4, 1], [0, 5, 1]],
  nul: [[1, 2, 3], [2, 4, 6], [5, 1, 7]],
}
// diagonales : 0–2 descendent (colonne de départ 0, 1, 2), 3–5 montent
var DIAG = [[[0, 0], [1, 1], [2, 2]], [[0, 1], [1, 2], [2, 3]], [[0, 2], [1, 3], [2, 4]], [[2, 0], [1, 1], [0, 2]], [[2, 1], [1, 2], [0, 3]], [[2, 2], [1, 3], [0, 4]]]

var champs = ''
for (var i = 0; i < 3; i++) for (var j = 0; j < 3; j++) champs += '<input class="terme" type="text" id="m' + i + j + '" aria-label="Terme de la ligne ' + (i + 1) + ', colonne ' + (j + 1) + '" autocomplete="off" spellcheck="false">'

var TEMPLATE = document.createElement('template')
TEMPLATE.innerHTML =
  '<style>' + EC.CSS + CSS_ANALYTIQUE +
  '.grille-m{display:grid;grid-template-columns:repeat(3,64px);gap:6px;justify-content:center;margin:0 auto 12px;}' +
  '.terme{min-height:44px;width:64px;font:inherit;font-size:1rem;text-align:center;border:1px solid var(--line,#ccd8e0);border-radius:var(--radius,3px);background:var(--surface,#fff);color:var(--ink,#182430);}' +
  '.terme:focus-visible{outline:2px solid var(--accent,#b65c1f);outline-offset:2px;}' +
  '.cel{font:600 17px var(--sans,system-ui,sans-serif);fill:var(--ink,#182430);}' +
  '.cel-copie{fill:var(--ink-soft,#51626f);}' +
  '.barre{stroke:var(--ink,#182430);stroke-width:1.6;}' +
  '.barre-copie{stroke:var(--ink-soft,#51626f);stroke-width:1.2;stroke-dasharray:4 3;}' +
  '.diag-plus{stroke:var(--good,#2f7a4f);stroke-width:7;stroke-opacity:0.35;stroke-linecap:round;}' +
  '.diag-moins{stroke:var(--bad,#b23a3a);stroke-width:7;stroke-opacity:0.35;stroke-linecap:round;}' +
  '.diag-vue-plus{stroke:var(--good,#2f7a4f);stroke-width:1.4;stroke-opacity:0.5;}' +
  '.diag-vue-moins{stroke:var(--bad,#b23a3a);stroke-width:1.4;stroke-opacity:0.5;}' +
  '</style>' +
  '<div class="graphe-zone"><svg id="svg" viewBox="0 0 ' + LARG + ' ' + HAUT + '" role="img" aria-label="Le déterminant, les deux premières colonnes recopiées à droite et la diagonale en cours"></svg></div>' +
  '<div class="carte calcul" id="carte" aria-live="polite"></div>' +
  '<div class="etapes"><button class="btn" type="button" id="prec">◀ Étape précédente</button><span class="compteur" id="compteur"></span><button class="btn" type="button" id="suiv">Étape suivante ▶</button><button class="btn" type="button" id="tout">Tout montrer</button></div>' +
  '<div class="legende">Les neuf termes (une ligne de la matrice par rangée) :</div>' +
  '<div class="grille-m">' + champs + '</div>' +
  '<div class="message" id="message" aria-live="polite"></div>' +
  '<div class="etapes">' +
  '<button class="btn" type="button" data-ex="cours">Exemple du cours</button>' +
  '<button class="btn" type="button" data-ex="b">Une autre matrice</button>' +
  '<button class="btn" type="button" data-ex="a7">Pour les cofacteurs</button>' +
  '<button class="btn" type="button" data-ex="nul">Deux lignes proportionnelles</button>' +
  '</div>' +
  '<div class="bas"><button class="btn btn-reset" type="button" id="reset">Réinitialiser</button></div>'

/** Lecture d'un terme : « − » et « – » acceptés, virgule décimale, fraction a/b ; null si illisible. */
function lire(s) {
  var t = String(s).trim().replace(/[−–—]/g, '-').replace(',', '.')
  if (t === '') return null
  var f = t.match(/^(-?\d+(?:\.\d+)?)\/(-?\d+(?:\.\d+)?)$/)
  if (f) { var q = +f[2]; return q === 0 ? null : +f[1] / q }
  if (!/^-?\d+(?:\.\d+)?$/.test(t) && !/^-?\.\d+$/.test(t)) return null
  return +t
}

function nb(n) {
  var r = Math.round(n * 1000) / 1000
  var s = String(r).replace('.', '{,}')
  return s
}

function facteur(n) { return n < 0 ? '(' + nb(n) + ')' : nb(n) }

class SarrusWidget extends HTMLElement {
  constructor() {
    super()
    var sh = this.attachShadow({ mode: 'open' })
    sh.appendChild(styleKatex())
    sh.appendChild(TEMPLATE.content.cloneNode(true))
    this._sh = sh
    this._svg = sh.getElementById('svg')
    this._defauts()
  }

  _defauts() { this._saisie = EX.cours.map(function (l) { return l.map(String) }); this._etape = 0 }

  connectedCallback() {
    if (this._pret) return
    this._pret = true
    var self = this, sh = this._sh
    for (var i = 0; i < 3; i++) for (var j = 0; j < 3; j++) {
      (function (i, j) {
        sh.getElementById('m' + i + j).addEventListener('input', function (e) { self._saisie[i][j] = e.target.value; self._etape = 0; self._rendre() })
      })(i, j)
    }
    sh.getElementById('prec').addEventListener('click', function () { self._etape = Math.max(0, self._etape - 1); self._rendre() })
    sh.getElementById('suiv').addEventListener('click', function () { self._etape = Math.min(7, self._etape + 1); self._rendre() })
    sh.getElementById('tout').addEventListener('click', function () { self._etape = 7; self._rendre() })
    sh.querySelectorAll('[data-ex]').forEach(function (b) {
      b.addEventListener('click', function () { self._saisie = EX[b.getAttribute('data-ex')].map(function (l) { return l.map(String) }); self._etape = 0; self._majChamps(); self._rendre() })
    })
    sh.getElementById('reset').addEventListener('click', function () { self._defauts(); self._majChamps(); self._rendre() })
    this._majChamps()
    this._rendre()
  }

  _majChamps() {
    var sh = this._sh
    for (var i = 0; i < 3; i++) for (var j = 0; j < 3; j++) sh.getElementById('m' + i + j).value = this._saisie[i][j].replace('-', '−')
  }

  /** Matrice lue, produits des six diagonales et déterminant (exposé pour les tests). */
  _analyse() {
    var M = this._saisie.map(function (l) { return l.map(lire) })
    var illisible = M.some(function (l) { return l.some(function (v) { return v === null }) })
    if (illisible) return { illisible: true }
    var etendue = M.map(function (l) { return [l[0], l[1], l[2], l[0], l[1]] })
    var prods = DIAG.map(function (dg) { return dg.reduce(function (p, c) { return p * etendue[c[0]][c[1]] }, 1) })
    var det = prods[0] + prods[1] + prods[2] - prods[3] - prods[4] - prods[5]
    return { illisible: false, M: M, etendue: etendue, prods: prods, det: Math.round(det * 1e9) / 1e9 }
  }

  _rendre() {
    var sh = this._sh, svg = this._svg, r = this._analyse(), et = this._etape
    while (svg.firstChild) svg.removeChild(svg.firstChild)
    var x0 = 40, dx = 58, y0 = 50, dy = 50
    var px = function (c) { return x0 + c * dx }, py = function (l) { return y0 + l * dy }
    var ligne = function (x1, y1, x2, y2, cls) { var e = document.createElementNS(SVGNS, 'line'); e.setAttribute('x1', x1); e.setAttribute('y1', y1); e.setAttribute('x2', x2); e.setAttribute('y2', y2); e.setAttribute('class', cls); svg.appendChild(e) }
    ligne(px(0) - 26, py(0) - 30, px(0) - 26, py(2) + 22, 'barre')
    ligne(px(2) + 26, py(0) - 30, px(2) + 26, py(2) + 22, 'barre')
    ligne(px(3) - 26, py(0) - 30, px(3) - 26, py(2) + 22, 'barre-copie')
    if (!r.illisible) {
      for (var k = 0; k < 6; k++) {
        var dg = DIAG[k], vue = k < Math.min(et, 6)
        if (vue || k === et - 1) ligne(px(dg[0][1]), py(dg[0][0]) - 6, px(dg[2][1]), py(dg[2][0]) - 6, k === et - 1 ? (k < 3 ? 'diag-plus' : 'diag-moins') : (k < 3 ? 'diag-vue-plus' : 'diag-vue-moins'))
      }
    }
    for (var l = 0; l < 3; l++) for (var c = 0; c < 5; c++) {
      var t = document.createElementNS(SVGNS, 'text')
      t.setAttribute('x', px(c)); t.setAttribute('y', py(l)); t.setAttribute('text-anchor', 'middle')
      t.setAttribute('class', 'cel' + (c >= 3 ? ' cel-copie' : ''))
      var v = this._saisie[l][c % 3]
      t.textContent = (v === '' ? '?' : String(v)).replace('-', '−').replace('.', ',')
      svg.appendChild(t)
    }

    var msg = sh.getElementById('message'), carte = sh.getElementById('carte')
    sh.getElementById('compteur').textContent = 'Étape ' + et + ' / 7'
    sh.getElementById('prec').disabled = et === 0
    sh.getElementById('suiv').disabled = et === 7 || r.illisible
    sh.getElementById('tout').disabled = r.illisible
    if (r.illisible) {
      msg.textContent = 'Un terme n\'est pas reconnu : écris un nombre, par exemple −3, 2,5 ou 1/2.'
      carte.innerHTML = '<div>Complète les neuf termes pour calculer le déterminant.</div>'
      return
    }
    msg.textContent = ''
    var morceaux = []
    for (var q = 0; q < Math.min(et, 6); q++) {
      var dgq = DIAG[q], f = dgq.map(function (cc) { return facteur(r.etendue[cc[0]][cc[1]]) })
      morceaux.push((q < 3 ? '+' : '-') + f.join(' \\cdot ') + ' = ' + (q < 3 ? '+' : '-') + facteur(r.prods[q]))
    }
    var texte
    if (et === 0) texte = 'On recopie les deux premières colonnes à droite du déterminant. Avance diagonale par diagonale.'
    else if (et <= 3) texte = 'Diagonale qui <b>descend</b> : son produit est <b>ajouté</b>.'
    else if (et <= 6) texte = 'Diagonale qui <b>monte</b> : son produit est <b>retiré</b>.'
    else texte = 'Somme des trois produits qui descendent, moins les trois produits qui montent.'
    carte.innerHTML = '<div>' + texte + '</div>' +
      (morceaux.length ? '<div>' + morceaux.map(function (m) { return tex(m) }).join('<br>') + '</div>' : '') +
      (et === 7 ? '<div class="verdict">' + tex('\\det = ' + nb(r.prods[0] + r.prods[1] + r.prods[2]) + ' - ' + facteur(r.prods[3] + r.prods[4] + r.prods[5]) + ' = ' + nb(r.det)) + '</div>' +
        (r.det === 0 ? '<div>Le déterminant est nul.</div>' : '') : '')
  }
}

if (!customElements.get('sarrus-widget')) customElements.define('sarrus-widget', SarrusWidget)
