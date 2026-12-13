/* ================================================================
 * Outils partagés des cinq ateliers de « Orthogonalité dans l'espace »
 * (5e 6h) : orthogonalite-cube-widget, droite-plan-widget,
 * perpendiculaire-commune-widget, distances-cube-widget,
 * plan-mediateur-widget. Ils reposent sur le moteur 3D de la 4e
 * (window.EspaceCommun, `espace-commun.js` : cube ABCDEFGH de côté 2,
 * projection cavalière ou vue tournée, rotation au doigt ⁄ à la souris,
 * styles), importé AVANT chaque atelier par son register-*.js.
 * Ajouts : rotation au clavier (flèches sur la figure), petit carré
 * d'angle droit en 3D, valeurs exactes de distances (a√m ⁄ q), angle
 * entre deux directions, styles communs (légende, étapes).
 * Aucun radian, aucun repère affiché (le cours raisonne sans repère).
 * ================================================================ */
import { tex } from './katex-shadow.js'

var EC = window.EspaceCommun

/** Rotation au clavier : la figure prend le focus (Tab) ; flèches = tourner, « C » = vue cavalière. */
export function rotationClavier(svg, vue, rendre) {
  svg.setAttribute('tabindex', '0')
  svg.setAttribute('focusable', 'true')
  svg.addEventListener('keydown', function (e) {
    var sens = { ArrowLeft: 'g', ArrowRight: 'd', ArrowUp: 'h', ArrowDown: 'b' }[e.key]
    if (sens) {
      e.preventDefault()
      EC.tourner(vue, sens)
      rendre()
    } else if (e.key === 'c' || e.key === 'C') {
      e.preventDefault()
      vue.cav = true
      rendre()
    }
  })
}

/** Branche les boutons de rotation (◀ ▲ ▼ ▶, « Vue cavalière ») d'une racine d'ombre. */
export function brancherRotation(sh, svg, vue, rendre) {
  sh.querySelectorAll('[data-rot]').forEach(function (b) {
    b.addEventListener('click', function () { EC.tourner(vue, b.getAttribute('data-rot')); rendre() })
  })
  var cav = sh.querySelector('[data-cav]')
  if (cav) cav.addEventListener('click', function () { vue.cav = true; rendre() })
  EC.installerRotation(svg, vue, rendre)
  rotationClavier(svg, vue, rendre)
}

/** Petit carré d'angle droit au sommet S, le long des directions u et v (vecteurs de l'espace), côté t. */
export function carreAngleDroit(S, u, v, t, cls) {
  var lu = Math.sqrt(EC.dot(u, u)), lv = Math.sqrt(EC.dot(v, v))
  var U = EC.mul((t || 0.22) / lu, u), V = EC.mul((t || 0.22) / lv, v)
  var P1 = EC.add(S, U), P2 = EC.add(EC.add(S, U), V), P3 = EC.add(S, V)
  return [{ a: P1, b: P2, cls: cls || 'angle' }, { a: P2, b: P3, cls: cls || 'angle' }]
}

/** Angle (en degrés, entre 0 et 90) entre deux directions de droites. */
export function angleDroites(u, v) {
  var c = Math.abs(EC.dot(u, v)) / Math.sqrt(EC.dot(u, u) * EC.dot(v, v))
  return (Math.acos(Math.min(1, c)) * 180) / Math.PI
}

/** Texte d'un angle : « 90° », « 45° », « environ 54,7° ». */
export function texteAngle(deg) {
  var r = Math.round(deg * 10) / 10
  if (Math.abs(deg - Math.round(deg)) < 1e-6) return Math.round(deg) + '°'
  return 'environ ' + String(r).replace('.', ',') + '°'
}

function pgcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = b; b = a % b; a = t; } return a }

/**
 * Distance exacte : d = a · √(num ⁄ den), num et den entiers positifs (den > 0).
 * Renvoie { tex, texte, valeur } — tex : « \dfrac{a\sqrt{6}}{3} », texte : « a√6 ⁄ 3 », valeur : d ⁄ a.
 */
export function distanceExacte(num, den, lettre) {
  var L = lettre || 'a', Ltex = lettre === 'ℓ' ? '\\ell' : L
  if (num === 0) return { tex: '0', texte: '0', valeur: 0 }
  var g = pgcd(num, den)
  num /= g; den /= g
  // √(num ⁄ den) = √(num · den) ⁄ den = k √m ⁄ den
  var prod = num * den, k = 1, m = prod
  for (var f = 2; f * f <= m; f++) while (m % (f * f) === 0) { m /= f * f; k *= f }
  var g2 = pgcd(k, den)
  k /= g2
  var q = den / g2
  var haut = (k === 1 ? '' : String(k)) + Ltex + (m === 1 ? '' : '\\sqrt{' + m + '}')
  var hautTxt = (k === 1 ? '' : String(k)) + L + (m === 1 ? '' : '√' + m)
  return {
    tex: q === 1 ? haut : '\\dfrac{' + haut + '}{' + q + '}',
    texte: q === 1 ? hautTxt : hautTxt + ' ⁄ ' + q,
    valeur: Math.sqrt(num / den),
  }
}

/** Valeur approchée « ≈ 0,816 a ». */
export function texApproche(valeur, lettre) {
  return '\\approx ' + valeur.toFixed(3).replace('.', '{,}') + '\\,' + (lettre === 'ℓ' ? '\\ell' : lettre || 'a')
}

/** « en M, sur l'arête [AB] » ou « au sommet B » : complément de lieu après un verbe (« se coupent … »). */
export function enLieu(loc) {
  var t = loc.txt
  if (t.indexOf('le ') === 0) return 'au ' + t.slice(3)
  return 'en ' + t
}

export { tex }

export var CSS_ORTHO =
  '.angle{stroke:var(--ink,#182430);stroke-width:1.4;fill:none;}' +
  '.angle-ok{stroke:var(--good,#2f7a4f);stroke-width:1.8;fill:none;}' +
  '.angle-d1{stroke:var(--accent,#b65c1f);stroke-width:1.6;fill:none;}' +
  '.perp{stroke:var(--bad,#b23a3a);stroke-width:3.4;stroke-linecap:round;}' +
  '.aide{stroke:var(--ink-soft,#51626f);stroke-width:1.3;stroke-dasharray:4 4;}' +
  '.d3{stroke:var(--plan,#5b4ea3);stroke-width:3;stroke-linecap:round;}' +
  '.d3x{stroke:var(--plan,#5b4ea3);stroke-width:1.5;stroke-dasharray:6 5;}' +
  '.pt-perp{fill:var(--bad,#b23a3a);stroke:var(--surface-2,#f7f9fb);stroke-width:2;}' +
  '.pt-a{fill:var(--accent,#b65c1f);stroke:var(--surface-2,#f7f9fb);stroke-width:1.5;}' +
  '.pt-b{fill:var(--sky,#2f6fb0);stroke:var(--surface-2,#f7f9fb);stroke-width:1.5;}' +
  '.etiq-b{fill:var(--sky-ink,#1f4e7d);}' +
  '.etiq-p{fill:var(--plan-ink,#443a80);}' +
  'svg:focus-visible{outline:2px solid var(--accent,#b65c1f);outline-offset:2px;}' +
  '.etapes{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:0 0 12px;}' +
  '.compteur{font-weight:700;color:var(--ink-soft,#51626f);align-self:center;min-width:6.5em;text-align:center;}' +
  '.mesures{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:0 auto 12px;max-width:620px;}' +
  '.mesure{min-width:9.5em;padding:6px 10px;border:1px solid var(--line,#ccd8e0);border-radius:var(--radius,3px);background:var(--surface,#fff);text-align:center;}' +
  '.mesure b{display:block;font-size:1.05rem;}' +
  '.mesure.ok{border-color:var(--good,#2f7a4f);background:var(--good-soft,#e3f1e8);}' +
  '.curseurs{display:flex;flex-direction:column;gap:6px;align-items:center;margin:0 auto 12px;max-width:620px;}' +
  '.curseur{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:center;width:100%;}' +
  '.curseur label{font-weight:600;min-width:9em;text-align:right;}' +
  '.curseur output{min-width:4.5em;font-variant-numeric:tabular-nums;font-weight:700;}' +
  '.legende{font-size:0.88rem;color:var(--ink-soft,#51626f);text-align:center;margin:0 auto 10px;max-width:620px;}' +
  '.katex{font-size:1.04em;}' +
  // les règles « svg » du moteur de la 4e (fond, bordure, curseur) ne doivent pas toucher les svg internes de KaTeX (√)
  '.katex svg{background:none;border:0;border-radius:0;max-width:none;cursor:inherit;touch-action:auto;}' +
  '@media (max-width:480px){.curseur label{min-width:0;text-align:center;width:100%;}}'
