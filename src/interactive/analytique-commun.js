/* ================================================================
 * Outils partagés des ateliers 3D de « Géométrie analytique de l'espace »
 * (5e 6h) : droite-espace-widget, traces-plan-widget,
 * distance-point-plan-widget, systeme-trois-plans-widget. Moteur 3D de la 4e
 * (window.EspaceCommun, importé AVANT chaque atelier par son
 * register-*.js) et repère de « Géométrie vectorielle »
 * (`vectorielle-commun.js` : axe Ox vers l'observateur, Oy vers la
 * droite, Oz vers le haut ; R3(x, y, z) → scène (y ; −x ; z)).
 * Ajouts : plan d'équation ax + by + cz = d et droite découpés par une
 * boîte du repère, écritures LaTeX (termes signés, fractions exactes,
 * racines simplifiées, systèmes), angle de fuite 30°.
 * ================================================================ */
import { R3, ajouterAxes, dessinerFleches, curseur, tex, styleKatex, brancherRotation, carreAngleDroit, CSS_VECTORIELLE, EC } from './vectorielle-commun.js'

export { R3, ajouterAxes, dessinerFleches, curseur, tex, styleKatex, brancherRotation, carreAngleDroit, CSS_VECTORIELLE, EC }

/** Boîte cubique [−b ; b]³ (symétrique : la même dans le repère et dans la scène). */
export function boite(b) { return { lo: [-b, -b, -b], hi: [b, b, b] } }

/** Polygone (scène) du plan n · X = d (n, d dans le REPÈRE) découpé par la boîte [−b ; b]³ ; [] s'il ne la coupe pas. */
export function planScene(n, d, b) {
  var nn = n[0] * n[0] + n[1] * n[1] + n[2] * n[2]
  if (nn < 1e-12) return []
  var V = [n[0] * d / nn, n[1] * d / nn, n[2] * d / nn]
  return EC.planBoite(R3(V[0], V[1], V[2]), R3(n[0], n[1], n[2]), boite(b))
}

/** Segment (scène) de la droite P + t·u (repère) découpé par la boîte [−b ; b]³, ou null. */
export function droiteScene(P, u, b) {
  return EC.segmentDroite(R3(P[0], P[1], P[2]), R3(u[0], u[1], u[2]), boite(b))
}

export function produitVectoriel(u, v) { return [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]] }
export function scalaire(u, v) { return u[0] * v[0] + u[1] * v[1] + u[2] * v[2] }

/** Droite commune aux plans n1 · X = d1 et n2 · X = d2 (repère) : { P, u } ou null s'ils sont parallèles. */
export function droitePlans(n1, d1, n2, d2) {
  var u = produitVectoriel(n1, n2), uu = scalaire(u, u)
  if (uu < 1e-12) return null
  var a = scalaire(n1, n1), c = scalaire(n2, n2), m = scalaire(n1, n2)
  var k1 = (d1 * c - d2 * m) / (a * c - m * m), k2 = (d2 * a - d1 * m) / (a * c - m * m)
  return { P: [k1 * n1[0] + k2 * n2[0], k1 * n1[1] + k2 * n2[1], k1 * n1[2] + k2 * n2[2]], u: u }
}

function pgcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = b; b = a % b; a = t } return a || 1 }

/** Entier en LaTeX, « − » compris. */
export function texEntier(n) { return String(n) }

/** Fraction exacte p ⁄ q (entiers) en LaTeX : « 3 », « -\dfrac{5}{2} ». */
export function texFraction(p, q) {
  if (q < 0) { p = -p; q = -q }
  var g = pgcd(p, q)
  p /= g; q /= g
  if (q === 1) return String(p)
  return (p < 0 ? '-' : '') + '\\dfrac{' + Math.abs(p) + '}{' + q + '}'
}

/** |k| ⁄ √N simplifié (k entier, N entier > 0) en LaTeX : « 3 », « \dfrac{3\sqrt{14}}{7} », « \sqrt{5} ». */
export function texDistance(k, N) {
  k = Math.abs(k)
  if (k === 0) return '0'
  var s = 1, m = N
  for (var f = 2; f * f <= m; f++) while (m % (f * f) === 0) { m /= f * f; s *= f }
  // k ⁄ (s √m) = k √m ⁄ (s m)
  var num = k, den = s * m, g = pgcd(num, den)
  num /= g; den /= g
  var rac = m === 1 ? '' : '\\sqrt{' + m + '}'
  var haut = (num === 1 && rac ? '' : String(num)) + rac
  return den === 1 ? haut : '\\dfrac{' + haut + '}{' + den + '}'
}

/** Somme a·x + b·y + c·z écrite proprement (« 2x - y + 2z », « z ») ; lettres au choix. */
export function texCombinaison(coefs, lettres) {
  var s = ''
  coefs.forEach(function (c, i) {
    if (c === 0) return
    var abs = Math.abs(c), mot = (abs === 1 ? '' : String(abs)) + lettres[i]
    if (s === '') s = (c < 0 ? '-' : '') + mot
    else s += (c < 0 ? ' - ' : ' + ') + mot
  })
  return s === '' ? '0' : s
}

/** « a + b·λ » : x = 1 - 2\lambda, y = 3\lambda, z = 2. */
export function texAffine(a, b, lettre) {
  if (b === 0) return String(a)
  var L = (Math.abs(b) === 1 ? '' : String(Math.abs(b))) + lettre
  if (a === 0) return (b < 0 ? '-' : '') + L
  return a + (b < 0 ? ' - ' : ' + ') + L
}

/** Système de lignes LaTeX : \begin{cases} … \end{cases}. */
export function texSysteme(lignes) { return '\\begin{cases} ' + lignes.join(' \\\\ ') + ' \\end{cases}' }

/** Coordonnées « (1\,;-2\,;3) ». */
export function texPoint(p) { return '(' + p.join('\\,;') + ')' }

export var CSS_ANALYTIQUE =
  CSS_VECTORIELLE +
  '.pt-q{fill:var(--good,#2f7a4f);stroke:var(--surface-2,#f7f9fb);stroke-width:1.5;}' +
  '.trace-plan{stroke:var(--accent,#b65c1f);stroke-width:2.6;stroke-linecap:round;}' +
  '.trace-paire{stroke:var(--ink-soft,#51626f);stroke-width:1.6;stroke-dasharray:6 4;}' +
  '.choix{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:0 auto 12px;max-width:620px;}' +
  '.calcul .katex-display,.calcul{overflow-x:auto;}'
