// Tests des parties PURES de la planche 2 de « projection 2 » (traceur : équations, coniques, régions, paramétrées).
// NON importé par l'application :
//   npx esbuild scripts/verif-projection/purs-p2.test.ts --bundle --platform=node --format=esm --loader:.css=empty --outfile=<tmp>/p2.mjs && node <tmp>/p2.mjs
import assert from 'node:assert/strict'
import {
  coniqueDe,
  combiner,
  echantillonnerParametree,
  elementsConique,
  equationCartesienne,
  lireBornesT,
  lireCourbe,
  pointsProfonds,
  pointSurConique,
  polygonesRegion,
  rayonsFocaux,
  tracerImplicite,
} from '../../src/lib/projection/equations'
import type { Conique, LectureCourbe } from '../../src/lib/projection/equations'
import { depuisPxX, depuisPxY, lireFonction, versPxX, versPxY } from '../../src/lib/projection/traceur'
import { debutAnimationDe, valeurAnimeeDe } from '../../src/lib/projection/traceurEnrichi'
import type { Courbe } from '../../src/lib/projection/annotations'

let n = 0
function test(nom: string, f: () => void) {
  f()
  console.log(`ok ${++n} — ${nom}`)
}
const R = { ex: 1, ey: 1 }
const lire = (s: string, v: Record<string, number> = {}) => lireCourbe(s, 'rad', v)
function conique(s: string, v: Record<string, number> = {}): Conique {
  const l = lire(s, v)
  assert.ok(l.ok && l.sorte === 'equation', `${s} : équation (${!l.ok ? l.erreur : l.sorte})`)
  const k = coniqueDe(l, 'rad', v)
  assert.ok(k, `${s} : polynôme de degré 2`)
  return k!
}
const proche = (a: number, b: number, e = 1e-9) => Math.abs(a - b) < e

// ---------- reconnaissance du genre ----------
test('une seule case : fonction, équation, région, paramétrée', () => {
  const cas: [string, LectureCourbe['sorte'] | 'erreur'][] = [
    ['x^2 - 2x', 'fonction'],
    ['y = x^2', 'fonction'],
    ['f(x) = 1/x', 'fonction'],
    ['a(x-2)^2+k', 'fonction'],
    ['x^2+y^2=9', 'equation'],
    ['x² + y² = 9', 'equation'],
    ['xy=k', 'equation'],
    ['x*y = 2', 'equation'],
    ['y^2 = 4x', 'equation'],
    ['x = 3', 'equation'],
    ['y = x + y^2', 'equation'],
    ['x^2+y^2<=9', 'region'],
    ['y > x^2', 'region'],
    ['x² + y² ≤ 9', 'region'],
    ['y ⩾ 2x − 1', 'region'],
    ['x =< 2', 'region'],
    ['(3cos t ; 2sin t)', 'parametree'],
    ['(3cos(t) ; 2sin(t))', 'parametree'],
    ['x = 3cos t ; y = 2sin t', 'parametree'],
    ['y(t) = t^2 ; x(t) = t', 'parametree'],
    ['M(t) = (t ; t^2)', 'parametree'],
    ['x^2 + y^2', 'erreur'],
    ['x = y = 2', 'erreur'],
    ['1 < x < 2', 'erreur'],
    ['3 = 3', 'erreur'],
    ['(x ; y)', 'erreur'],
    ['x^2+y^2=9abc$', 'erreur'],
    ['', 'erreur'],
  ]
  for (const [s, attendu] of cas) {
    const l = lire(s)
    assert.equal(l.ok ? l.sorte : 'erreur', attendu, `${s} → ${l.ok ? l.sorte : l.erreur}`)
    if (!l.ok) assert.ok(l.erreur.length > 8, `message clair pour « ${s} »`)
  }
})

test('LaTeX propre : xy, fractions, ⩽, « M(t) = (…;…) »', () => {
  const l1 = lire('x*y=k')
  assert.ok(l1.ok && l1.latex === 'xy = k', l1.ok ? l1.latex : '')
  const l2 = lire('x^2/16+y^2/9=1')
  assert.ok(l2.ok && l2.latex.includes('\\dfrac{{x}^{2}}{16}') && l2.latex.endsWith('= 1'), l2.ok ? l2.latex : '')
  const l3 = lire('x^2+y^2<=9')
  assert.ok(l3.ok && l3.latex.includes('\\leqslant'), l3.ok ? l3.latex : '')
  const l4 = lire('y>x^2')
  assert.ok(l4.ok && l4.sorte === 'region' && l4.strict && l4.latex === 'y > {x}^{2}', l4.ok ? l4.latex : '')
  const l5 = lire('(3cos t ; 2sin t)')
  assert.ok(l5.ok && l5.latex === 'M(t) = \\left(3\\cos t\\,;\\,2\\sin t\\right)', l5.ok ? l5.latex : '')
})

test('paramètres : k est un curseur, y et t n’en sont pas', () => {
  const l = lire('xy=k')
  assert.ok(l.ok)
  assert.deepEqual(l.params, ['k'])
  const p = lire('(a cos t ; sin t)')
  assert.ok(p.ok)
  assert.deepEqual(p.params, ['a'])
  const r = lire('y <= m x + p')
  assert.ok(r.ok)
  assert.deepEqual(r.params, ['m', 'p'])
  // Une fonction reste lue comme avant (mêmes paramètres, même LaTeX que lireFonction).
  const f = lire('a(x-2)^2+k')
  const g = lireFonction('a(x-2)^2+k', 'rad')
  assert.ok(f.ok && g.ok && f.latex === g.latex)
  assert.deepEqual(f.ok && f.params, ['a', 'k'])
})

test('équation : F(x ; y) = gauche − droite, curseurs pris en compte', () => {
  const l = lire('xy=k', { k: 2 })
  assert.ok(l.ok && l.sorte === 'equation')
  assert.equal(l.F(1, 2), 0)
  assert.equal(l.F(2, 2), 2)
  const r = lire('y > x^2')
  assert.ok(r.ok && r.sorte === 'region')
  assert.ok(r.G(0, 1) < 0, '(0 ; 1) gardé')
  assert.ok(r.G(2, 1) > 0, '(2 ; 1) exclu')
})

// ---------- coniques ----------
test('cercle x² + y² = 9 et cercle translaté', () => {
  const k = conique('x^2+y^2=9')
  assert.equal(k.genre, 'cercle')
  if (k.genre !== 'cercle') return
  assert.ok(proche(k.r, 3) && proche(k.h, 0) && proche(k.k, 0))
  const t = conique('x^2 - 2x + y^2 + 4y = 4')
  assert.ok(t.genre === 'cercle' && proche(t.h, 1) && proche(t.k, -2) && proche(t.r, 3))
  const el = elementsConique(t)!
  assert.equal(el.titre, 'Cercle')
  assert.ok(el.resume[0].includes('r = 3'), el.resume[0])
  assert.equal(el.cases.sommets.nom, 'Centre et rayon')
  assert.ok(el.cases.foyers.raison && el.cases.directrices.raison && el.cases.asymptotes.raison)
  assert.equal(el.latexE, 'e = 0')
})

test('ellipse x²/16 + y²/9 = 1 : a, b, c = √7, foyers, directrices, e = √7/4', () => {
  const k = conique('x^2/16+y^2/9=1')
  assert.ok(k.genre === 'ellipse' && k.axe === 'x' && proche(k.a, 4) && proche(k.b, 3) && proche(k.c, Math.sqrt(7)))
  const el = elementsConique(k)!
  assert.equal(el.titre, 'Ellipse')
  assert.equal(el.resume[0], 'a = 4,\\ b = 3')
  assert.equal(el.resume[1], 'c = \\sqrt{7} \\approx 2{,}65')
  assert.deepEqual(el.sommets.map((p) => p.nom), ['A', "A'", 'B', "B'"])
  assert.ok(proche(el.sommets[0].x, 4) && proche(el.sommets[2].y, 3))
  assert.ok(proche(el.foyers[0].x, Math.sqrt(7)) && proche(el.foyers[1].x, -Math.sqrt(7)))
  assert.equal(el.latexE, 'e = \\frac{c}{a} = \\frac{\\sqrt{7}}{4} \\approx 0{,}66')
  assert.ok(el.directrices[0].latex.startsWith('d \\equiv x = ') && el.directrices[0].latex.includes('\\sqrt{7}'), el.directrices[0].latex)
  assert.ok(proche(el.directrices[0].c, 16 / Math.sqrt(7)))
  assert.ok(el.cases.asymptotes.raison === 'pas pour une ellipse')
  assert.equal(el.cases.foyers.raison, null)
})

test('ellipse d’axe vertical et translatée', () => {
  const k = conique('(x-1)^2/4 + (y+2)^2/25 = 1')
  assert.ok(k.genre === 'ellipse' && k.axe === 'y' && proche(k.a, 5) && proche(k.b, 2) && proche(k.h, 1) && proche(k.k, -2))
  const el = elementsConique(k)!
  assert.ok(proche(el.foyers[0].x, 1) && proche(el.foyers[0].y, -2 + Math.sqrt(21)))
  assert.ok(el.directrices[0].latex.startsWith('d \\equiv y = '))
  assert.ok(el.resume[0].includes('\\text{centre }'))
})

test('hyperbole x²/9 − y²/16 = 1 : c = 5, e = 5/3, asymptotes y = ±4/3 x', () => {
  const k = conique('x^2/9 - y^2/16 = 1')
  assert.ok(k.genre === 'hyperbole' && k.axe === 'x' && proche(k.a, 3) && proche(k.b, 4) && proche(k.c, 5))
  const el = elementsConique(k)!
  assert.equal(el.latexE, 'e = \\frac{c}{a} = \\frac{5}{3} \\approx 1{,}67')
  assert.deepEqual(el.asymptotes.map((a) => a.latex), ['a_1 \\equiv y = \\frac{4}{3}x', 'a_2 \\equiv y = -\\frac{4}{3}x'])
  assert.ok(el.directrices[0].latex === 'd \\equiv x = 1{,}8', el.directrices[0].latex)
  assert.equal(el.cases.asymptotes.raison, null)
  // Hyperbole d'axe vertical : y²/4 − x² = 1.
  const v = conique('y^2/4 - x^2 = 1')
  assert.ok(v.genre === 'hyperbole' && v.axe === 'y' && proche(v.a, 2) && proche(v.b, 1))
  const ev = elementsConique(v)!
  assert.deepEqual(ev.asymptotes.map((a) => a.latex), ['a_1 \\equiv y = 2x', 'a_2 \\equiv y = -2x'])
})

test('hyperbole équilatère xy = k (k = 2, k = −1) et translatée', () => {
  const k = conique('xy=k', { k: 2 })
  assert.ok(k.genre === 'equilatere' && proche(k.m, 2))
  const el = elementsConique(k)!
  assert.ok(proche(el.sommets[0].x, Math.SQRT2) && proche(el.sommets[0].y, Math.SQRT2))
  assert.ok(proche(el.foyers[0].x, 2) && proche(el.foyers[0].y, 2))
  assert.deepEqual(el.asymptotes.map((a) => a.latex), ['a_1 \\equiv x = 0', 'a_2 \\equiv y = 0'])
  assert.ok(proche(el.e, Math.SQRT2))
  const m = conique('xy = -1')
  assert.ok(m.genre === 'equilatere' && m.m < 0)
  const em = elementsConique(m)!
  assert.ok(em.foyers[0].x > 0 && em.foyers[0].y < 0, 'xy = −1 : foyers dans les quadrants 2 et 4')
  const t = conique('(x-1)(y+2) = 3')
  assert.ok(t.genre === 'equilatere' && proche(t.h, 1) && proche(t.k, -2) && proche(t.m, 3))
  // k = 0 : deux droites (l'hyperbole s'aplatit sur les axes).
  assert.equal(conique('xy=k', { k: 0 }).genre, 'autre')
})

test('parabole y² = 4x : sommet, foyer (1 ; 0), directrice x = −1, e = 1 ; x² = −8(y − 1)', () => {
  const k = conique('y^2 = 4x')
  assert.ok(k.genre === 'parabole' && k.axe === 'x' && proche(k.p, 2))
  const el = elementsConique(k)!
  assert.equal(el.foyers[0].latex, 'F\\left(1\\,;\\,0\\right)')
  assert.equal(el.directrices[0].latex, 'd \\equiv x = -1')
  assert.equal(el.latexE, 'e = 1')
  assert.equal(el.cases.asymptotes.raison, 'pas pour une parabole')
  const k2 = conique('x^2 = -8(y - 1)')
  assert.ok(k2.genre === 'parabole' && k2.axe === 'y' && proche(k2.p, -4) && proche(k2.k, 1))
  const e2 = elementsConique(k2)!
  assert.ok(proche(e2.foyers[0].y, -1) && e2.directrices[0].latex === 'd \\equiv y = 3', e2.directrices[0].latex)
  // Parabole « y = x² » écrite en équation : y − x² = 0.
  const k3 = conique('x^2 - y = 0')
  assert.ok(k3.genre === 'parabole' && proche(k3.p, 0.5))
})

test('pas de conique : droite, vide, dégénérée, axes inclinés, non polynôme', () => {
  assert.equal(conique('x + y = 1').genre, 'autre')
  const v = conique('x^2 + y^2 = -1')
  assert.ok(v.genre === 'autre' && v.raison.includes('Aucun point'))
  assert.equal(conique('x^2 - y^2 = 0').genre, 'autre')
  const i = conique('x^2 + xy + y^2 = 1')
  assert.ok(i.genre === 'autre' && i.raison.startsWith('Ellipse aux axes inclinés'))
  const l = lire('y = sin(x) + y^2')
  assert.ok(l.ok)
  assert.equal(coniqueDe(l, 'rad'), null)
  const l2 = lire('x^3 + y^2 = 1')
  assert.ok(l2.ok && coniqueDe(l2, 'rad') === null)
})

test('rayons focaux : MF + MF′ = 2a en tout point M de l’ellipse ; |MF − MF′| = 2a ; MF = MH (parabole)', () => {
  const k = conique('x^2/16+y^2/9=1')
  const el = elementsConique(k)!
  const M = pointSurConique(k)!
  assert.ok(proche(M[0] ** 2 / 16 + M[1] ** 2 / 9, 1, 1e-9), 'M sur l’ellipse')
  const r = rayonsFocaux(el, M)!
  assert.ok(r.latex.includes("MF + MF' = 8 = 2a"), r.latex)
  for (const indice of [[5, 0], [0, -5], [-3, 3]] as [number, number][]) {
    const P = pointSurConique(k, indice)!
    const s = Math.hypot(P[0] - el.foyers[0].x, P[1] - el.foyers[0].y) + Math.hypot(P[0] - el.foyers[1].x, P[1] - el.foyers[1].y)
    assert.ok(proche(s, 8, 1e-6), `somme ${s}`)
  }
  const h = conique('x^2/9 - y^2/16 = 1')
  const eh = elementsConique(h)!
  const P = pointSurConique(h, [-6, 4])!
  assert.ok(P[0] < 0, 'branche de gauche suivie')
  assert.ok(proche(Math.abs(Math.hypot(P[0] - 5, P[1]) - Math.hypot(P[0] + 5, P[1])), 6, 1e-6))
  assert.ok(rayonsFocaux(eh, P)!.latex.includes("\\left|MF - MF'\\right| = 6 = 2a"))
  const p = conique('y^2 = 4x')
  const ep = elementsConique(p)!
  const Q = pointSurConique(p)!
  const rp = rayonsFocaux(ep, Q)!
  assert.ok(rp.H && proche(rp.H[0], -1) && proche(Math.hypot(Q[0] - 1, Q[1]), Q[0] + 1, 1e-9) && rp.latex.startsWith('MF = MH'))
})

// ---------- tracé implicite ----------
const distanceAuCercle = (l: [number, number][], rr: number) => Math.max(...l.map(([px, py]) => Math.abs(Math.hypot(depuisPxX(px, R), depuisPxY(py, R)) - rr)))

test('tracé implicite : x² + y² = 9 → une seule boucle fermée, sur le cercle à 0,01 près', () => {
  const l = lire('x^2+y^2=9')
  assert.ok(l.ok && l.sorte === 'equation')
  const p = tracerImplicite(l.F, R)
  assert.equal(p.length, 1, `${p.length} polylignes`)
  const boucle = p[0]
  assert.ok(boucle.length > 100)
  assert.ok(Math.hypot(boucle[0][0] - boucle[boucle.length - 1][0], boucle[0][1] - boucle[boucle.length - 1][1]) < 1e-9, 'boucle fermée (raccordée)')
  assert.ok(distanceAuCercle(boucle, 3) < 0.01, `écart ${distanceAuCercle(boucle, 3)}`)
  // Aucun trou : deux points voisins à moins de 6 px.
  for (let i = 1; i < boucle.length; i++) assert.ok(Math.hypot(boucle[i][0] - boucle[i - 1][0], boucle[i][1] - boucle[i - 1][1]) < 6)
})

test('tracé implicite : xy = 2 → deux branches, PAS de faux trait le long des asymptotes ; y = 1/x en équation ; tan', () => {
  const l = lire('xy=2')
  assert.ok(l.ok && l.sorte === 'equation')
  const p = tracerImplicite(l.F, R)
  assert.equal(p.length, 2)
  for (const b of p) for (const [px, py] of b) assert.ok(Math.abs(depuisPxX(px, R) * depuisPxY(py, R) - 2) < 0.02)
  const l2 = lire('y*x - 1 = 0')
  assert.ok(l2.ok)
  // Équation avec un pôle : y − 1/x = 0 (F change de signe sur l'axe des y sans s'annuler).
  const l3 = lire('y - 1/x = 0')
  assert.ok(l3.ok && l3.sorte === 'equation')
  const p3 = tracerImplicite(l3.F, R)
  for (const b of p3) for (const [px, py] of b) assert.ok(Math.abs(depuisPxY(py, R) - 1 / depuisPxX(px, R)) < 0.05, 'aucun point sur l’asymptote')
  const l4 = lire('y - tan(x) = 0')
  assert.ok(l4.ok && l4.sorte === 'equation')
  for (const b of tracerImplicite(l4.F, R)) for (const [px, py] of b) assert.ok(Math.abs(depuisPxY(py, R) - Math.tan(depuisPxX(px, R))) < 0.1)
})

test('tracé implicite : ellipse et parabole y² = 4x suivent le zoom (grille en pixels)', () => {
  const l = lire('x^2/16+y^2/9=1')
  assert.ok(l.ok && l.sorte === 'equation')
  for (const r of [R, { ex: 0.5, ey: 0.5 }, { ex: 2, ey: 2, cx: 1, cy: -1 }]) {
    const p = tracerImplicite(l.F, r)
    assert.equal(p.length, 1)
    for (const [px, py] of p[0]) assert.ok(Math.abs(depuisPxX(px, r) ** 2 / 16 + depuisPxY(py, r) ** 2 / 9 - 1) < 0.01)
  }
  const pa = lire('y^2 = 4x')
  assert.ok(pa.ok && pa.sorte === 'equation')
  const pp = tracerImplicite(pa.F, R)
  assert.equal(pp.length, 1, 'parabole : un seul morceau (sommet compris)')
})

test('tracé implicite rapide (grille de 4 px) : moins de 60 ms par tracé', () => {
  const l = lire('xy=k', { k: 1.5 })
  assert.ok(l.ok && l.sorte === 'equation')
  const t0 = performance.now()
  for (let i = 0; i < 10; i++) tracerImplicite(l.F, R)
  const ms = (performance.now() - t0) / 10
  assert.ok(ms < 60, `${ms.toFixed(1)} ms`)
  console.log(`    (${ms.toFixed(1)} ms par tracé)`)
})

// ---------- régions ----------
function aire(polys: number[][]): number {
  let s = 0
  for (const p of polys) {
    for (let i = 0; i < p.length; i += 2) {
      const j = (i + 2) % p.length
      s += p[i] * p[j + 1] - p[j] * p[i + 1]
    }
  }
  return s / 2
}

test('région x² + y² ≤ 9 : aire gardée ≈ 9π, sens des aiguilles d’une montre, gardé + exclu = tout le cadre', () => {
  const l = lire('x^2+y^2<=9')
  assert.ok(l.ok && l.sorte === 'region')
  const { garde, exclu } = polygonesRegion(l.G, R)
  const ag = aire(garde) / 1600
  assert.ok(Math.abs(ag - 9 * Math.PI) < 0.1, `aire ${ag}`)
  const tout = (aire(garde) + aire(exclu)) / 1600
  const cadre = ((1280 + 2 * 4) * (720 + 2 * 4)) / 1600
  assert.ok(Math.abs(tout - cadre) < 1, `${tout} ≈ ${cadre}`)
  assert.ok(garde.every((p) => aire([p]) > -1e-9) && exclu.every((p) => aire([p]) > -1e-9), 'tous dans le même sens')
})

test('système : y > x² ET x² + y² ≤ 9, puis OU', () => {
  const a = lire('x^2+y^2<=9')
  const b = lire('y > x^2')
  assert.ok(a.ok && b.ok && a.sorte === 'region' && b.sorte === 'region')
  const et = combiner([a.G, b.G], false)
  const ou = combiner([a.G, b.G], true)
  assert.ok(et(0, 1) <= 0 && et(0, -1) > 0 && et(0, 5) > 0)
  assert.ok(ou(0, -1) <= 0 && ou(0, 5) <= 0 && ou(5, 0) > 0)
  const ae = aire(polygonesRegion(et, R).garde) / 1600
  // ∫ de −x₀ à x₀ (√(9 − x²) − x²) dx, x₀² = (−1 + √37)/2
  const x0 = Math.sqrt((-1 + Math.sqrt(37)) / 2)
  let exact = 0
  const N = 20000
  for (let i = 0; i < N; i++) {
    const x = -x0 + ((i + 0.5) * 2 * x0) / N
    exact += (Math.sqrt(9 - x * x) - x * x) * ((2 * x0) / N)
  }
  assert.ok(Math.abs(ae - exact) < 0.05, `${ae} ≈ ${exact}`)
})

test('mots « gardé » / « exclu » : un point profond de chaque partie', () => {
  const l = lire('x^2+y^2<=9')
  assert.ok(l.ok && l.sorte === 'region')
  const { garde, exclu } = pointsProfonds(l.G, R)
  assert.ok(garde && Math.hypot(depuisPxX(garde[0], R), depuisPxY(garde[1], R)) < 2.6)
  assert.ok(exclu && Math.hypot(depuisPxX(exclu[0], R), depuisPxY(exclu[1], R)) > 3.5)
  const vide = lire('x^2+y^2<=-1')
  assert.ok(vide.ok && vide.sorte === 'region')
  assert.equal(pointsProfonds(vide.G, R).garde, null)
})

// ---------- paramétrées ----------
test('paramétrée (3cos t ; 2sin t) : X, Y, bornes 0 à 2π, tracé sur l’ellipse', () => {
  const l = lire('(3cos t ; 2sin t)')
  assert.ok(l.ok && l.sorte === 'parametree')
  assert.ok(proche(l.X(0), 3) && proche(l.Y(Math.PI / 2), 2))
  const b = lireBornesT('0', '2π')!
  assert.ok(proche(b.a, 2 * Math.PI))
  assert.ok(proche(lireBornesT('-pi', 'pi')!.de, -Math.PI))
  assert.equal(lireBornesT('2', '1'), null)
  assert.equal(lireBornesT('abc', '1'), null)
  const p = echantillonnerParametree(l.X, l.Y, 0, 2 * Math.PI, R)
  assert.equal(p.length, 1)
  for (const [px, py] of p[0]) assert.ok(Math.abs(depuisPxX(px, R) ** 2 / 9 + depuisPxY(py, R) ** 2 / 4 - 1) < 1e-6)
  // Moitié du chemin : le point s'arrête en (−3 ; 0).
  const m = echantillonnerParametree(l.X, l.Y, 0, Math.PI, R)
  const fin = m[0][m[0].length - 1]
  assert.ok(Math.abs(fin[0] - versPxX(-3, R)) < 1e-6 && Math.abs(fin[1] - versPxY(0, R)) < 1e-6)
})

test('paramétrée avec un trou (1/t) : coupée, pas de trait parasite', () => {
  const l = lire('(t ; 1/t)')
  assert.ok(l.ok && l.sorte === 'parametree')
  const p = echantillonnerParametree(l.X, l.Y, -3, 3, R)
  assert.equal(p.length, 2)
})

test('équation cartésienne reconnue : ellipse, cercle, droite, parabole ; sinon rien', () => {
  const eq = (s: string) => {
    const l = lire(s)
    assert.ok(l.ok && l.sorte === 'parametree', s)
    return equationCartesienne(l.arbreX, l.arbreY, 'rad')
  }
  assert.equal(eq('(3cos t ; 2sin t)')?.latex, '\\frac{x^2}{9} + \\frac{y^2}{4} = 1')
  assert.equal(eq('(2sin t ; 2cos t)')?.latex, 'x^2 + y^2 = 4')
  assert.equal(eq('(1 + 2cos(t) ; -1 + 2sin(t))')?.latex, '\\left(x - 1\\right)^2 + \\left(y + 1\\right)^2 = 4')
  assert.equal(eq('(t ; t^2)')?.latex, 'y = x^2')
  assert.equal(eq('(2t + 1 ; 3t - 1)')?.latex, 'y = 1{,}5x - 2{,}5')
  assert.equal(eq('(t^2 ; t)')?.latex, 'x = y^2')
  assert.equal(eq('(t - 1 ; t^2 + 1)')?.latex, 'y = x^2 + 2x + 2')
  // Pas reconnues : rien n'est inventé.
  assert.equal(eq('(cos t ; sin(2t))'), null)
  assert.equal(eq('(cos t ; cos t)'), null)
  assert.equal(eq('(t^2 ; t^2 + t^3)'), null)
  assert.equal(eq('(e^t ; t)'), null)
  assert.equal(eq('(cos t + sin t ; sin t)'), null)
  const e = eq('(3cos t ; 2sin t)')!
  assert.ok(proche(e.F(3, 0), 0) && proche(e.F(0, 2), 0))
})

test('t avance (dent de scie) et repart du début ; les autres paramètres font l’aller-retour', () => {
  const c = { genre: 'courbe', id: 'c', nom: 'f', saisie: '3cos(t)', saisieY: '2sin(t)', sorte: 'parametree', couleur: '#000', epaisseur: 4 } as Courbe
  const p = { v: 0, min: 0, max: 2 * Math.PI, pas: 0.01 }
  const d = debutAnimationDe(c, 't', p, 1000)
  assert.ok(proche(valeurAnimeeDe(c, 't', p, d, 1000), 0))
  assert.ok(proche(valeurAnimeeDe(c, 't', p, d, 1000 + 3000), Math.PI))
  assert.ok(proche(valeurAnimeeDe(c, 't', p, d, 1000 + 6000), 0), 'recommence au début')
  const pf = { ...p, v: p.max }
  const df = debutAnimationDe(c, 't', pf, 1000)
  assert.ok(proche(valeurAnimeeDe(c, 't', pf, df, 1000), 0), 'depuis la fin : repart du début')
  const k = { v: 1, min: -5, max: 5, pas: 0.5 }
  const dk = debutAnimationDe(c, 'k', k, 0)
  assert.ok(proche(valeurAnimeeDe(c, 'k', k, dk, 0), 1))
  assert.ok(valeurAnimeeDe(c, 'k', k, dk, 2000) > 1)
})

console.log(`\n${n} tests réussis.`)
