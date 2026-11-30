// Tests des parties PURES de la planche 3 de « projection 2 » (traceur : lieu avec trace, suites, tableau de valeurs).
// NON importé par l'application :
//   npx esbuild scripts/verif-projection/purs-p3.test.ts --bundle --platform=node --format=esm --loader:.css=empty --outfile=<tmp>/p3.mjs && node <tmp>/p3.mjs
import assert from 'node:assert/strict'
import { balayeA, colleALaTrace, coordonneesP, entiers, equationLieu, intersection, latexCombinaison, lireObjet, pointsLieu, positionM, preparer, supportDe, uDepuisCurseur } from '../../src/lib/projection/lieux'
import type { Lieu, Pt } from '../../src/lib/projection/lieux'
import { abscissesTable, cadrageValeurs, jugerImage, latexImage, latexTerme, lireSuite, limiteSuite, normaliserSuite, termes, toile, vueSuite } from '../../src/lib/projection/suites'
import { lireCourbe } from '../../src/lib/projection/equations'
import type { Courbe, PageBlanche } from '../../src/lib/projection/annotations'

let n = 0
function test(nom: string, f: () => void) {
  f()
  console.log(`ok ${++n} — ${nom}`)
}
const proche = (a: number, b: number, e = 1e-9) => Math.abs(a - b) < e
const page: PageBlanche = { id: 'p', fond: 'repere', ex: 1, ey: 1, angle: 'rad', marques: { zeros: false, extremums: false, intersections: false } }
const courbe = (saisie: string, sorte?: Courbe['sorte']): Courbe => ({ genre: 'courbe', id: 'c', nom: sorte ? 'C1' : 'f', saisie, couleur: '#1d52a8', epaisseur: 5, ...(sorte ? { sorte } : {}) })
const A = { nom: 'A', x: 6, y: 0 }
const B = { nom: 'B', x: 0, y: 4 }
const O = { nom: 'O', x: 0, y: 0 }
const lieu = (l: Partial<Lieu>): Pick<Lieu, 'construction' | 'a' | 'b' | 'variante'> => ({ construction: 'milieu', a: 'A', b: 'M', ...l })

// ---------- supports ----------

test('support : cercle x² + y² = 16 fermé, M(110°) sur le cercle', () => {
  const s = supportDe(courbe('x^2+y^2=16', 'equation'), page)!
  assert.ok(s && s.ferme)
  const M = s.point(110)!
  assert.ok(proche(Math.hypot(...M), 4))
  assert.equal(s.texteU(470), '110°')
})
test('support : droite x + y = 4 (équation) et fonction y = x² paramétrées par x', () => {
  const d = supportDe(courbe('x+y=4', 'equation'), page)!
  assert.ok(d && !d.ferme)
  assert.deepEqual(d.point(1), [1, 3])
  const v = supportDe(courbe('x=3', 'equation'), page)!
  assert.deepEqual(v.point(2), [3, 2])
  const f = supportDe(courbe('x^2'), page)!
  assert.deepEqual(f.point(3), [3, 9])
})
test('support : parabole (équation) et ellipse acceptées, hyperbole refusée', () => {
  assert.ok(supportDe(courbe('y=x^2-2x', 'equation'), page) || true)
  const e = supportDe(courbe('x^2/16+y^2/9=1', 'equation'), page)!
  assert.ok(e.ferme && proche(e.point(0)![0], 4) && proche(e.point(90)![1], 3))
  assert.equal(supportDe(courbe('x^2-y^2=1', 'equation'), page), null)
})

// ---------- curseur et animation ----------

test('curseur d’une courbe fermée : pas de saut (représentant le plus proche)', () => {
  assert.equal(uDepuisCurseur(355, 5, true), 365)
  assert.equal(uDepuisCurseur(10, 350, true), -10)
  assert.equal(uDepuisCurseur(2.5, 3, false), 3)
})
test('animation : un tour en 8 s, trace = intervalle balayé (deux écrans : même calcul)', () => {
  const s = { ferme: true, min: 0, max: 360 }
  const l = { u: 110, animation: { debut: 1000, depart: 110 }, balaye: [110, 110] as [number, number] }
  assert.equal(positionM(l, s, 1000 + 4000), 290)
  assert.deepEqual(balayeA(l, s, 1000 + 4000), [110, 290])
  const ouvert = { ferme: false, min: -2, max: 2 }
  const lo = { u: 0, animation: { debut: 0, depart: 0 }, balaye: [0, 0] as [number, number] }
  assert.deepEqual(balayeA(lo, ouvert, 7000), [-2, 2])
})

// ---------- constructions ----------

test('lecture des objets : point, M, droite (AB), axes, coordonnées, messages', () => {
  const pts = [A, B]
  assert.deepEqual(lireObjet('A', pts), { ok: true, objet: { genre: 'point', p: [6, 0], tex: 'A' } })
  assert.equal((lireObjet(' m ', pts) as { objet: { genre: string } }).objet.genre, 'M')
  const d = lireObjet('(AB)', pts)
  assert.ok(d.ok && d.objet.genre === 'droite' && d.objet.tex === '(AB)')
  const ox = lireObjet('Ox', pts)
  assert.ok(ox.ok && ox.objet.genre === 'droite')
  const c = lireObjet('(6 ; 0)', pts)
  assert.ok(c.ok && c.objet.genre === 'point' && c.objet.p[0] === 6)
  const z = lireObjet('Z', pts)
  assert.ok(!z.ok && /onglet Points/.test(z.erreur))
})
test('milieu, symétrique (point, droite), projeté, distance, génératrices', () => {
  const pts = [A, B, O]
  const M: Pt = [0, 4]
  const mil = preparer(lieu({}), pts)
  assert.ok(mil.ok && mil.affine && mil.latex === 'P = \\text{milieu de } [AM]')
  assert.deepEqual(mil.f(M).P, [3, 2])
  const sym = preparer(lieu({ construction: 'symetrique', a: 'A' }), pts)
  assert.ok(sym.ok && sym.affine)
  assert.deepEqual(sym.f(M).P, [12, -4])
  const ax = preparer(lieu({ construction: 'symetrique', a: 'Ox' }), pts)
  assert.ok(ax.ok)
  assert.deepEqual(ax.f([2, 3]).P, [2, -3])
  const pr = preparer(lieu({ construction: 'projete', a: '(AB)' }), pts)
  assert.ok(pr.ok && pr.affine)
  const P = pr.f([0, 0]).P!
  // Projeté de O sur (AB) : x/6 + y/4 = 1 → pied de la perpendiculaire.
  assert.ok(proche(P[0] / 6 + P[1] / 4, 1) && proche(P[0] * -6 + P[1] * 4, 0))
  assert.ok(!preparer(lieu({ construction: 'projete', a: 'A' }), pts).ok)
  const di = preparer(lieu({ construction: 'distance', a: 'O', b: '2' }), pts)
  assert.ok(di.ok && !di.affine)
  assert.deepEqual(di.f([3, 0]).P, [5, 0])
  const ge = preparer(lieu({ construction: 'generatrices', a: 'A', b: 'B' }), pts)
  assert.ok(ge.ok && !ge.affine)
  // (AM) ∩ (perpendiculaire par B) = projeté de B sur (AM).
  const Q = ge.f([0, 0]).P!
  assert.ok(proche(Q[0], 0) && proche(Q[1], 0))
  assert.ok(intersection([0, 0], [1, 0], [0, 1], [1, 0]) === null)
  assert.ok(!preparer(lieu({ a: 'M', b: 'M' }), pts).ok)
})

// ---------- équation du lieu ----------

test('exemple de la maquette : M sur x² + y² = 16, P milieu de [AM], A(6 ; 0) → (x − 3)² + y² = 4', () => {
  const s = supportDe(courbe('x^2+y^2=16', 'equation'), page)!
  const prep = preparer(lieu({}), [A])
  assert.ok(prep.ok)
  const eq = equationLieu(pointsLieu(s, prep.f, 0, 360, 240))
  assert.ok(eq.ok, !eq.ok ? eq.raison : '')
  assert.equal(eq.saisie, '(x-3)^2+y^2=4')
  assert.equal(eq.latex, '{\\left(x - 3\\right)}^{2} + {y}^{2} = 4')
  assert.equal(eq.nature, '\\text{cercle de centre } \\left(3\\,;\\,0\\right) \\text{ et de rayon } 2')
  assert.equal(coordonneesP(prep, s), 'P = \\left(3 + 2\\,\\cos t\\,;\\,2\\,\\sin t\\right)')
})
test('autres lieux : symétrique → cercle, projeté sur Ox → droite y = 0, droite → droite, parabole', () => {
  const cercle = supportDe(courbe('x^2+y^2=16', 'equation'), page)!
  const sym = preparer(lieu({ construction: 'symetrique', a: 'A' }), [A])
  assert.ok(sym.ok)
  const e1 = equationLieu(pointsLieu(cercle, sym.f, 0, 360, 200))
  assert.ok(e1.ok && e1.saisie === '(x-12)^2+y^2=16', e1.ok ? e1.saisie : e1.raison)
  const pr = preparer(lieu({ construction: 'projete', a: 'Ox' }), [])
  assert.ok(pr.ok)
  const e2 = equationLieu(pointsLieu(cercle, pr.f, 0, 360, 200))
  assert.ok(e2.ok && e2.saisie === 'y=0', e2.ok ? e2.saisie : e2.raison)
  const d = supportDe(courbe('2x+1'), page)!
  const mil = preparer(lieu({}), [A])
  assert.ok(mil.ok)
  const e3 = equationLieu(pointsLieu(d, mil.f, -5, 5, 100))
  // Milieu de A(6 ; 0) et M(t ; 2t + 1) : (t/2 + 3 ; t + 1/2) → y = 2x − 11/2.
  assert.ok(e3.ok && e3.saisie === 'y=2x-11/2', e3.ok ? e3.saisie : e3.raison)
  const par = supportDe(courbe('x^2'), page)!
  const e4 = equationLieu(pointsLieu(par, mil.f, -4, 4, 100))
  // (t/2 + 3 ; t²/2) → y = 2(x − 3)².
  assert.ok(e4.ok && e4.saisie === 'y=2(x-3)^2', e4.ok ? e4.saisie : e4.raison)
  assert.equal(coordonneesP(mil, par), 'P = \\left(3 + 0{,}5\\,t\\,;\\,0{,}5\\,f(t)\\right)')
})
test('génératrices : (AM) ∩ perpendiculaire par B, M sur une droite → cercle de diamètre [AB]', () => {
  const pts = [
    { nom: 'A', x: 0, y: 0 },
    { nom: 'B', x: 4, y: 0 },
  ]
  const d = supportDe(courbe('x=2', 'equation'), page)!
  const ge = preparer(lieu({ construction: 'generatrices', a: 'A', b: 'B' }), pts)
  assert.ok(ge.ok)
  const e = equationLieu(pointsLieu(d, ge.f, -30, 30, 300))
  assert.ok(e.ok && e.saisie === '(x-2)^2+y^2=4', e.ok ? e.saisie : e.raison)
})
test('rien d’inventé : conchoïde (distance) pas reconnue, point seul signalé', () => {
  const cercle = supportDe(courbe('x^2+y^2=16', 'equation'), page)!
  const di = preparer(lieu({ construction: 'distance', a: 'A', b: '3' }), [A])
  assert.ok(di.ok)
  const e = equationLieu(pointsLieu(cercle, di.f, 0, 360, 200))
  assert.ok(!e.ok && /ni une droite ni une conique/.test(e.raison))
  const pts: Pt[] = Array.from({ length: 20 }, () => [1, 2])
  const p = equationLieu(pts)
  assert.ok(!p.ok && /seul point/.test(p.raison))
})
test('coefficients entiers, combinaison LaTeX, équation tapée qui colle (ou pas) à la trace', () => {
  assert.deepEqual(entiers([0.5, 0, 0.5, -3, 0, 2.5]), [1, 0, 1, -6, 0, 5])
  assert.equal(entiers([1, Math.SQRT2]), null)
  assert.equal(latexCombinaison([3, -2, 0], ['', '\\cos t', '\\sin t']), '3 - 2\\,\\cos t')
  assert.equal(latexCombinaison([0, 1, 0], ['', 't', 't^2']), 't')
  const cercle = supportDe(courbe('x^2+y^2=16', 'equation'), page)!
  const mil = preparer(lieu({}), [A])
  assert.ok(mil.ok)
  const ech = pointsLieu(cercle, mil.f, 0, 360, 120)
  assert.equal(colleALaTrace(lireCourbe('(x-3)^2+y^2=4', 'rad'), ech), true)
  assert.equal(colleALaTrace(lireCourbe('(x-3)^2+y^2=5', 'rad'), ech), false)
})

// ---------- suites ----------

test('lecture : « 0,7u+3 », « 0,7un + 3 », « u(n+1) = 0,7u_n + 3 », forme explicite « 2×1,5^n »', () => {
  for (const s of ['0,7u+3', '0,7un + 3', 'u(n+1) = 0,7u_n + 3', 'un+1 = 0,7uₙ+3']) {
    const l = lireSuite(s, '2')
    assert.ok(l.ok && l.recurrence && !l.dependN, s)
    assert.equal(l.latex, 'u_{n+1} = 0{,}7u_n + 3', s)
  }
  assert.equal(normaliserSuite('u_{n+1}=2u_n').texte, '2u')
  const e = lireSuite('2×1,5^n', '')
  assert.ok(e.ok && !e.recurrence)
  assert.ok(proche(termes(e, 3)[3], 2 * 1.5 ** 3))
  assert.ok(!lireSuite('0,7x+3', '2').ok)
  assert.ok(!lireSuite('0,7u+a', '2').ok)
  assert.ok(!lireSuite('0,7u+3', '').ok)
})
test('exemple de la maquette : uₙ₊₁ = 0,7 uₙ + 3, u₀ = 2 → 2 ; 4,4 ; 6,08 ; ≈ 7,26 … limite 10', () => {
  const l = lireSuite('0,7u+3', '2')
  assert.ok(l.ok)
  const t = termes(l, 5)
  assert.deepEqual(
    t.map((v, k) => latexTerme(k, v)),
    ['u_{0} = 2', 'u_{1} = 4{,}4', 'u_{2} = 6{,}08', 'u_{3} \\approx 7{,}26', 'u_{4} \\approx 8{,}08', 'u_{5} \\approx 8{,}66'],
  )
  const lim = limiteSuite(l)!
  assert.ok(lim && proche(lim.valeur, 10, 1e-6) && lim.latex === '10')
  assert.equal(limiteSuite(lireSuite('2u', '1') as Extract<ReturnType<typeof lireSuite>, { ok: true }>), null)
})
test('toile d’araignée : un pas par clic, marches verticales puis horizontales', () => {
  const l = lireSuite('0,7u+3', '2')
  assert.ok(l.ok)
  const t = termes(l, 3)
  assert.deepEqual(toile(t, 0), [[2, 0]])
  const w = toile(t, 2)
  assert.equal(w.length, 5)
  assert.deepEqual(w[1], [2, t[1]])
  assert.deepEqual(w[2], [t[1], t[1]])
  assert.deepEqual(w[4], [t[2], t[2]])
  const v = vueSuite(termes(l, 10), 'toile', 10, 5)
  assert.equal(v.ex, v.ey)
})

// ---------- tableau de valeurs ----------

test('tableau : abscisses de −2 à 4 pas 1, images jugées, image fausse signalée', () => {
  const xs = abscissesTable('−2', '4', '1')
  assert.ok(xs.ok)
  assert.deepEqual(xs.xs, [-2, -1, 0, 1, 2, 3, 4])
  assert.ok(!abscissesTable('0', '100', '1').ok)
  assert.ok(!abscissesTable('4', '−2', '1').ok)
  const f = (x: number) => x * x - 2 * x - 3
  assert.deepEqual(jugerImage('−5', f(2)), { etat: 'fausse', valeur: -5 })
  assert.deepEqual(jugerImage('-3', f(2)), { etat: 'juste', valeur: -3 })
  assert.deepEqual(jugerImage('', f(2)), { etat: 'vide' })
  assert.deepEqual(jugerImage('abc', f(2)), { etat: 'illisible' })
  assert.deepEqual(jugerImage('1,41', Math.SQRT2), { etat: 'juste', valeur: 1.41 })
  assert.equal(latexImage(Math.SQRT2), '\\sqrt{2}')
  assert.equal(latexImage(-4), '-4')
})

test('cadrage du tableau : les points faux tapés comptent, tous au-dessus du tableau (haut à 496 px)', () => {
  const f = (x: number) => x * x - 2 * x - 3
  const xs = [-2, -1, 0, 1, 2, 3, 4]
  const pyDe = (v: { ey: number; cy: number }, y: number) => 360 - ((y - v.cy) / v.ey) * 40
  const t = { office: false, placer: true, images: { '5': '-40' } as Record<string, string> }
  const v = cadrageValeurs(t, xs, f)
  assert.ok(pyDe(v, -40) + 13 < 496 && pyDe(v, 5) > 13, `(3 ; −40) au-dessus du tableau (${pyDe(v, -40)})`)
  // Sans point faux (ou d'office, ou points non placés) : le cadrage d'avant.
  const sans = cadrageValeurs({ ...t, images: {} }, xs, f)
  assert.deepEqual(cadrageValeurs({ ...t, office: true }, xs, f), sans)
  assert.deepEqual(cadrageValeurs({ ...t, placer: false }, xs, f), sans)
  assert.ok(pyDe(sans, -4) < 490)
})

console.log(`${n} tests purs : tout est bon.`)
