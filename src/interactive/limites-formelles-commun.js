/* ================================================================
 * Outils partagés par les ateliers nouveaux de la 5e (6h) « Limites et
 * asymptotes » (chantier G1 : suites-approchent, bande-epsilon-delta,
 * gendarmes). Le repère à fenêtre FIXE, les courbes, les curseurs et les
 * rangées de choix viennent de `limites-commun.js` (ateliers de la 5e (4h),
 * jamais modifié ici) ; KaTeX de `katex-shadow.js`.
 * Ici : écriture d'une valeur de tableau (« = » ou « ≈ », virgule, espace
 * fine des milliers), courbe qui oscille de plus en plus vite près d'un
 * point (x sin(1⁄x)…), surlignage d'une courbe en vert ⁄ rouge selon une
 * condition, flèche « hors du cadre », styles des bandes ε ⁄ δ.
 * ================================================================ */
import { svgEl } from './katex-shadow.js'
import { nb, exposant } from './nombres-reels-suites-commun.js'

/** Valeur d'un tableau : { txt, exact } — à partir de 10⁹, en puissance de 10 ; — exacte si elle s'écrit avec au plus 6 décimales
 * (tolérance relative 2·10⁻¹⁵ pour le bruit des flottants, et seulement si ces chiffres tiennent dans un flottant : calculer v sans soustraction de nombres proches), sinon « ≈ » avec 4 chiffres significatifs. */
export function valeurTableau(v) {
  // à partir d'un milliard : « −10¹² », « ≈ −3,7 · 10¹⁰ » (le tableau tient sur un téléphone)
  if (Math.abs(v) >= 1e9 * (1 - 1e-12)) {
    var e = Math.floor(Math.log10(Math.abs(v)) + 1e-12), m = v / Math.pow(10, e)
    var neg = m < 0 ? '−' : ''
    if (Math.abs(Math.abs(m) - Math.round(Math.abs(m))) < 1e-12) return { txt: neg + (Math.round(Math.abs(m)) === 1 ? '' : Math.round(Math.abs(m)) + '\u202f·\u202f') + '10' + exposant(e), exact: true }
    return { txt: neg + nb(Math.abs(m), 1) + '\u202f·\u202f10' + exposant(e), exact: false }
  }
  for (var d = 0; d <= 6; d++) {
    var f = Math.pow(10, d), r = Math.round(v * f) / f
    if (Math.abs(v) * f >= 1e13) break // au plus 13 chiffres significatifs : au-delà, le flottant ne tranche plus
    if (Math.abs(v - r) <= 2e-15 * Math.max(1, Math.abs(v))) return { txt: nb(r, d), exact: true }
  }
  var dec = Math.max(0, 3 - Math.floor(Math.log10(Math.abs(v))))
  return { txt: nb(v, dec), exact: false }
}

/** Courbe y = f(x) sur [u ; v] qui oscille vite près de c (f contient sin(1⁄(x − c)) ou cos(π⁄x)) :
 * échantillonnage serré près de c (pas proportionnel à (x − c)²), jusqu'à |x − c| = rmin ; rognée par
 * `R.zone`. Renvoie le chemin SVG (attribut d). */
export function cheminOscillant(R, f, u, v, c, rmin) {
  var pts = []
  function ajoute(x) {
    var y = f(x)
    if (!isFinite(y)) return
    var h = R.y1 - R.y0, yc = Math.max(R.y0 - 2 * h, Math.min(R.y1 + 2 * h, y))
    pts.push(R.px(x).toFixed(2) + ',' + R.py(yc).toFixed(2))
  }
  var d = ''
  // côté gauche (u → c − rmin) et côté droit (c + rmin → v), pas ≈ (x − c)² ⁄ 12, au plus 1⁄400 de la fenêtre
  var pasMax = (R.x1 - R.x0) / 400
  if (u < c) {
    pts = []
    for (var x = u; x < c - rmin; ) { ajoute(x); var e = c - x; x += Math.max(1e-7, Math.min(pasMax, (e * e) / 12)) }
    ajoute(c - rmin)
    if (pts.length) d += 'M' + pts.join('L')
  }
  if (v > c) {
    pts = []
    for (var y = v; y > c + rmin; ) { ajoute(y); var e2 = y - c; y -= Math.max(1e-7, Math.min(pasMax, (e2 * e2) / 12)) }
    ajoute(c + rmin)
    if (pts.length) d += 'M' + pts.join('L')
  }
  return d
}

/** Surligne la courbe de f sur [u ; v] (sauf les points `trous`) : vert là où `dedans(x, y)` est vrai, rouge
 * sinon. `n` échantillons ; morceaux coupés aux changements et aux valeurs non finies. */
export function surligner(R, f, u, v, dedans, n, trous) {
  if (!(v > u)) return
  var N = n || 600, morceau = null, etat = null
  function fin() {
    if (morceau && morceau.length > 1) R.zone.appendChild(svgEl('path', { d: 'M' + morceau.join('L'), class: etat ? 'courbe-ok' : 'courbe-ko' }))
    morceau = null
  }
  for (var i = 0; i <= N; i++) {
    var x = u + ((v - u) * i) / N
    if ((trous || []).some(function (t) { return Math.abs(x - t) < 1e-12 })) { fin(); etat = null; continue }
    var y = f(x)
    if (!isFinite(y)) { fin(); etat = null; continue }
    var h = R.y1 - R.y0, yc = Math.max(R.y0 - 2 * h, Math.min(R.y1 + 2 * h, y))
    var p = R.px(x).toFixed(2) + ',' + R.py(yc).toFixed(2)
    var e = !!dedans(x, y)
    if (morceau && e !== etat) { var dernier = morceau[morceau.length - 1]; fin(); morceau = [dernier] }
    if (!morceau) morceau = []
    morceau.push(p)
    etat = e
  }
  fin()
}

/** Petite flèche (triangle) au bord haut (sens > 0) ou bas (sens < 0) du cadre, à l'abscisse x. */
export function flecheHorsCadre(R, x, sens, cls) {
  var X = R.px(x)
  var d = sens > 0
    ? 'M' + X.toFixed(1) + ',' + (R.py(R.y1) + 1).toFixed(1) + ' l-5,9 h10 z'
    : 'M' + X.toFixed(1) + ',' + (R.py(R.y0) - 1).toFixed(1) + ' l-5,-9 h10 z'
  R.svg.appendChild(svgEl('path', { d: d, class: cls || 'fleche-hors' }))
}

/** Styles communs des trois ateliers (en plus de CSS_LIMITES). */
export var CSS_FORMELLES =
  '.figure svg{max-width:460px;touch-action:none;user-select:none;}' +
  '.bande-eps{fill:var(--attn,#96650c);fill-opacity:0.17;}' +
  '.bande-delta{fill:var(--sky,#2f6fb0);fill-opacity:0.15;}' +
  '.bord-eps{stroke:var(--attn,#96650c);stroke-width:1.3;stroke-dasharray:5 3;}' +
  '.bord-delta{stroke:var(--sky,#2f6fb0);stroke-width:1.3;stroke-dasharray:5 3;}' +
  '.guide{stroke:var(--ink-soft,#51626f);stroke-width:1;stroke-dasharray:3 3;}' +
  '.guide-ok{stroke:var(--good,#2f7a4f);stroke-width:1.6;stroke-dasharray:6 4;}' +
  '.fleche-hors{fill:var(--sky,#2f6fb0);}' +
  '.fleche-hors-2{fill:var(--plan,#6b4fa0);}' +
  '.etiq-sky{fill:var(--sky-ink,#1f4e7d);}.etiq-attn{fill:var(--attn,#96650c);}' +
  '.etiq-gras{font-weight:700;}' +
  '.pt-2{fill:var(--plan,#6b4fa0);stroke:var(--surface,#fff);stroke-width:1.5;}' +
  '.pt-axe{fill:var(--sky,#2f6fb0);}'+
  '.pt-u{fill:var(--sky,#2f6fb0);stroke:var(--surface,#fff);stroke-width:1.5;}' +
  '.pt-axe-2{fill:var(--plan,#6b4fa0);}' +
  '.proj{stroke:var(--sky,#2f6fb0);stroke-width:1;stroke-dasharray:3 3;opacity:0.75;}' +
  '.proj-2{stroke:var(--plan,#6b4fa0);stroke-width:1;stroke-dasharray:3 3;opacity:0.75;}' +
  '.bande-osc{fill:var(--accent,#b65c1f);fill-opacity:0.22;}' +
  '.titre-panneau{font-weight:700;font-size:0.82rem;color:var(--ink-soft,#51626f);margin:0 0 4px;}' +
  '.consigne{font-size:0.86rem;color:var(--ink-soft,#51626f);margin:0 0 8px;text-align:center;}' +
  '.note{font-size:0.86rem;color:var(--ink-soft,#51626f);}' +
  '.c-acc{color:var(--accent-ink,#7a3c11);font-weight:700;}.c-plan{color:var(--plan-ink,#443a80);font-weight:700;}' +
  '.c-sky{color:var(--sky-ink,#1f4e7d);font-weight:700;}.c-attn{color:var(--attn,#96650c);font-weight:700;}' +
  '.c-good{color:var(--good,#2f7a4f);font-weight:700;}.c-bad{color:var(--bad,#b23a3a);font-weight:700;}' +
  '.choix-titre{font-size:0.82rem;font-weight:600;color:var(--ink-soft,#51626f);text-align:center;margin:0 0 4px;}' +
  '.legende i.leps{border-top:9px solid var(--attn,#96650c);opacity:0.4;}' +
  '.legende i.ldelta{border-top:9px solid var(--sky,#2f6fb0);opacity:0.4;}' +
  '.legende i.lplan{border-top-color:var(--plan,#6b4fa0);}' +
  '.legende i.lsky{border-top-color:var(--sky,#2f6fb0);}' +
  '.formule{min-height:40px;display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:0 6px;}' +
  '.verdict{font-weight:700;padding:8px 12px;border-radius:var(--radius,3px);margin:0 0 8px;font-size:0.92rem;line-height:1.5;}' +
  '.verdict.ok{color:var(--good,#2f7a4f);background:var(--good-soft,#dcefe2);}' +
  '.verdict.ko{color:var(--bad,#b23a3a);background:var(--bad-soft,#f6dede);}' +
  '.verdict.neutre{color:var(--ink,#182430);background:var(--surface-2,#f7f9fb);border:1px solid var(--line,#ccd8e0);}' +
  '[hidden]{display:none !important;}'
