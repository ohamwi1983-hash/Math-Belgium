// Tests des parties PURES du lot 3 du traceur 2D (11/12/2026, `lib/projection/fonctionsOutils.ts`) : transformations (images des
// points caractéristiques, écritures), réciproque (symétriques, bijection, domaine, restriction), fonction par morceaux (lecture de la
// saisie, domaines, points pleins / creux, continuité dite ou non), cercle ↔ sinusoïde (cohérence angle / point / courbe), noms des
// axes (lecture tolérante), anciennes pages identiques, notes de l'export. NON importé par l'application :
//   npx esbuild scripts/verif-projection/purs-fonctions.test.ts --bundle --platform=node --format=esm --loader:.css=empty --outfile=<tmp>/fonctions.mjs && node <tmp>/fonctions.mjs
import assert from 'node:assert/strict'
import {
  abscisseCaracteristique,
  aDesElementsFonctions,
  analyserBijection,
  angleCercle,
  animationFonctions,
  calculerReciproque,
  calculerTransformee,
  cercleAnime,
  cercleSinusLisible,
  contient,
  decouperSaisieMorceaux,
  DUREE_TOUR,
  evaluerMorceaux,
  fonctionTransformee,
  geometrieCercle,
  graduationsRadians,
  imagePoint,
  intervalleReciproque,
  intervallesProposes,
  latexTransformee,
  limiteCote,
  lireCondition,
  lireMorceaux,
  nomLibre,
  nomsAxesDe,
  notesFonctions,
  originalesGrisees,
  paramsTransformation,
  parMorceauxLisible,
  pointsMorceaux,
  polylignesMorceaux,
  raccordsMorceaux,
  reciproqueLisible,
  reconstruire,
  ressembleMorceaux,
  texteDeLatexSimple,
  texteExact,
  texteMorceaux,
  transformeeLisible,
  vueCercleSinus,
} from '../../src/lib/projection/fonctionsOutils'
import type { CercleSinus, ParMorceaux, Reciproque, Transformee } from '../../src/lib/projection/fonctionsOutils'
import { valider } from '../../src/lib/projection/annotations'
import type { Courbe, ElementAnnotation, PageBlanche } from '../../src/lib/projection/annotations'
import { aDesElementsEnrichis } from '../../src/lib/projection/traceurEnrichi'
import { notesAnalyse } from '../../src/lib/projection/analyse'
import { versPxX, versPxY } from '../../src/lib/projection/traceur'
import { repereVue } from '../../src/lib/projection/vue'

let n = 0
function test(nom: string, f: () => void) {
  try {
    f()
    n++
    console.log(`  ✓ ${nom}`)
  } catch (e) {
    console.log(`  ✗ ${nom}`)
    throw e
  }
}
const proche = (a: number, b: number, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${a} ≠ ${b}`)
const page: PageBlanche = { id: 'p', fond: 'repere', ex: 1, ey: 1, angle: 'rad', marques: { zeros: false, extremums: false, intersections: false } }
const courbe = (id: string, nom: string, saisie: string, extra: Partial<Courbe> = {}): Courbe => ({ genre: 'courbe', id, nom, saisie, couleur: '#1d52a8', epaisseur: 5, ...extra })
const transformee = (sorte: Transformee['transformation'], extra: Partial<Transformee> = {}): Transformee => ({ genre: 'transformee', id: 't1', courbe: 'c1', transformation: sorte, params: paramsTransformation(sorte), animation: null, nom: 'g', couleur: '#1d52a8', ...extra })
const E = (...l: unknown[]) => l as ElementAnnotation[]

console.log('Transformer une courbe')
test('images des points : translation (x + a ; y + b), symétries, étirement, valeur absolue', () => {
  const v = { a: 2, b: 1, k: 3 }
  assert.deepEqual(imagePoint('translation', v, [0, 0]), [2, 1])
  assert.deepEqual(imagePoint('symetrieX', v, [1, 4]), [1, -4])
  assert.deepEqual(imagePoint('symetrieY', v, [1, 4]), [-1, 4])
  assert.deepEqual(imagePoint('etirement', v, [1, 4]), [1, 12])
  assert.deepEqual(imagePoint('valeurAbsolue', v, [1, -4]), [1, 4])
  assert.deepEqual(imagePoint('valeurAbsolue', v, [1, 4]), [1, 4])
})
test('la transformée passe par l’image : g(x′) = y′ pour chaque sorte', () => {
  const f = (x: number) => x * x - 2 * x
  const v = { a: -1.5, b: 2, k: -0.5 }
  for (const s of ['translation', 'symetrieX', 'symetrieY', 'etirement', 'valeurAbsolue'] as const) {
    const g = fonctionTransformee(f, s, v)
    for (const x of [-2, 0, 0.7, 3]) {
      const [xp, yp] = imagePoint(s, v, [x, f(x)])
      proche(g(xp), yp)
    }
  }
})
test('point caractéristique : sommet de x² − 2x + 3 en x = 1, x³ en 0, 1/x en 1', () => {
  const r = repereVue(page)
  proche(abscisseCaracteristique((x) => x * x - 2 * x + 3, r, 'a'), 1, 1e-6)
  assert.equal(abscisseCaracteristique((x) => x ** 3, r, 'b'), 0)
  assert.equal(abscisseCaracteristique((x) => (x === 0 ? NaN : 1 / x), r, 'c'), 1)
})
test('translation de x² (a = 2, b = 1) : sommet S(0 ; 0) → S′(2 ; 1), écritures f(x − 2) + 1 = (x − 2)² + 1', () => {
  const c = courbe('c1', 'f', 'x^2')
  const t = transformee('translation')
  const res = calculerTransformee(t, E(c, t), page)
  assert.ok(res.ok)
  assert.deepEqual(res.P, [0, 0])
  assert.deepEqual(res.Q, [2, 1])
  const l = latexTransformee(t, c, 'rad')
  assert.equal(l.notation, 'g(x) = f(x - 2) + 1')
  assert.equal(l.explicite, '{\\left(x - 2\\right)}^{2} + 1')
})
test('translation de vecteur (−1,5 ; −2) : f(x + 1,5) − 2 ; a = b = 0 : f(x)', () => {
  const c = courbe('c1', 'f', 'x^2')
  const t = transformee('translation', { params: { a: { v: -1.5, min: -5, max: 5, pas: 0.5 }, b: { v: -2, min: -5, max: 5, pas: 0.5 } } })
  assert.equal(latexTransformee(t, c, 'rad').notation, 'g(x) = f(x + 1{,}5) - 2')
  const t0 = transformee('translation', { params: { a: { v: 0, min: -5, max: 5, pas: 0.5 }, b: { v: 0, min: -5, max: 5, pas: 0.5 } } })
  assert.equal(latexTransformee(t0, c, 'rad').notation, 'g(x) = f(x)')
})
test('constante réunie : x² − 1 translaté de (2 ; 1) s’écrit (x − 2)² ; de (2 ; 3) : (x − 2)² + 2', () => {
  const c = courbe('c1', 'f', 'x^2-1')
  assert.equal(latexTransformee(transformee('translation'), c, 'rad').explicite, '{\\left(x - 2\\right)}^{2}')
  const t = transformee('translation', { params: { a: { v: 2, min: -5, max: 5, pas: 0.5 }, b: { v: 3, min: -5, max: 5, pas: 0.5 } } })
  assert.equal(latexTransformee(t, c, 'rad').explicite, '{\\left(x - 2\\right)}^{2} + 2')
})
test('texte exact remis dans une case : π/2, 2π/3, −0,5, √2', () => {
  assert.equal(texteExact(Math.PI / 2), 'π/2')
  assert.equal(texteExact((2 * Math.PI) / 3), '2π/3')
  assert.equal(texteExact(-0.5), '−0,5')
  assert.equal(texteExact(Math.SQRT2), '√2')
  assert.equal(texteExact(Math.PI), 'π')
})
test('symétries et étirement de √x : −√x, √(−x), 2√x ; |x² − 4|', () => {
  const c = courbe('c1', 'f', '√x')
  assert.equal(latexTransformee(transformee('symetrieX'), c, 'rad').explicite, '-\\sqrt{x}')
  assert.equal(latexTransformee(transformee('symetrieY'), c, 'rad').explicite, '\\sqrt{-x}')
  assert.equal(latexTransformee(transformee('etirement'), c, 'rad').explicite, '2\\,\\sqrt{x}')
  assert.equal(latexTransformee(transformee('etirement'), c, 'rad').notation, 'g(x) = 2\\,f(x)')
  const c2 = courbe('c1', 'f', 'x^2-4')
  assert.equal(latexTransformee(transformee('valeurAbsolue'), c2, 'rad').explicite, '\\left|{x}^{2} - 4\\right|')
  assert.equal(latexTransformee(transformee('symetrieX'), c2, 'rad').explicite, '-\\left({x}^{2} - 4\\right)')
})
test('point choisi : P(−1 ; f(−1)) ; |f| : le point sous l’axe remonte', () => {
  const c = courbe('c1', 'f', 'x^2-4')
  const t = transformee('valeurAbsolue', { point: 1 })
  const res = calculerTransformee(t, E(c, t), page)
  assert.ok(res.ok)
  assert.deepEqual(res.P, [1, -3])
  assert.deepEqual(res.Q, [1, 3])
})
test('animation de a : valeur calculée d’après « debut » (deux écrans) ; courbe retirée : message', () => {
  const c = courbe('c1', 'f', 'x^2')
  const t = transformee('translation', { animation: { nom: 'a', debut: 1000 } })
  const r1 = calculerTransformee(t, E(c, t), page, 1000 + 1500)
  const r2 = calculerTransformee(t, E(c, t), page, 1000 + 1500)
  assert.ok(r1.ok && r2.ok)
  assert.deepEqual(r1.Q, r2.Q)
  assert.equal(r1.Q[0], 0) // quart de la période : de −5 à 5, au milieu
  assert.ok(animationFonctions(E(c, t)))
  assert.equal(calculerTransformee(t, E(t), page).ok, false)
})
test('l’originale passe en gris ; transformée abîmée ignorée', () => {
  const t = transformee('translation')
  assert.deepEqual([...originalesGrisees(E(t))], ['c1'])
  assert.equal(transformeeLisible({ ...t, transformation: 'rotation' }), false)
  assert.equal(transformeeLisible({ ...t, params: {} }), false)
  assert.equal(transformeeLisible(transformee('symetrieX')), true)
  assert.equal(originalesGrisees(E({ ...t, courbe: 3 })).size, 0)
})

console.log('Réciproque')
test('M(a ; f(a)) et M′(f(a) ; a) symétriques par rapport à y = x (milieu sur la droite, MM′ perpendiculaire)', () => {
  const c = courbe('c1', 'f', '2x+1')
  const rc: Reciproque = { genre: 'reciproque', id: 'r', courbe: 'c1', params: { a: { v: 1, min: -8, max: 8, pas: 0.1 } }, animation: null, couleur: '#0f7c80' }
  const res = calculerReciproque(rc, E(c, rc), page)
  assert.ok(res.ok)
  assert.deepEqual(res.M, [1, 3])
  assert.deepEqual(res.Mp, [3, 1])
  const [h1, h2] = [(res.M[0] + res.Mp[0]) / 2, (res.M[1] + res.Mp[1]) / 2]
  assert.equal(h1, h2)
  assert.equal((res.Mp[0] - res.M[0]) * 1 + (res.Mp[1] - res.M[1]) * 1, 0)
  assert.equal(res.bij.sens, 'croissante')
})
test('x² n’est pas bijective sur la vue : tournant en 0, intervalles proposés [u ; 0] et [0 ; v]', () => {
  const b = analyserBijection((x) => x * x, -8, 8)
  assert.equal(b.ok, false)
  assert.ok(!b.ok && b.tournants.length === 1 && Math.abs(b.tournants[0]) < 1e-6)
  const p = intervallesProposes(-8, 8, !b.ok ? b.tournants : [])
  assert.equal(p.length, 2)
  proche(p[0][1], 0, 1e-6)
  const c = courbe('c1', 'f', 'x^2')
  const rc: Reciproque = { genre: 'reciproque', id: 'r', courbe: 'c1', params: { a: { v: 1, min: -8, max: 8, pas: 0.1 } }, animation: null, couleur: '#0f7c80' }
  const res = calculerReciproque(rc, E(c, rc), page)
  assert.ok(!res.ok && /n’est pas bijective sur \[/.test(res.erreur))
})
test('x² restreinte à x ≥ 0 : bijective, f⁻¹ = √ ; M(2 ; 4), M′(4 ; 2)', () => {
  const c = courbe('c1', 'f', 'x^2')
  const rc: Reciproque = { genre: 'reciproque', id: 'r', courbe: 'c1', de: '0', params: { a: { v: 2, min: -8, max: 8, pas: 0.1 } }, animation: null, couleur: '#0f7c80' }
  const res = calculerReciproque(rc, E(c, rc), page)
  assert.ok(res.ok)
  assert.equal(res.u, 0)
  assert.deepEqual(res.Mp, [4, 2])
  // M ne sort pas de la restriction.
  const res2 = calculerReciproque({ ...rc, params: { a: { v: -3, min: -8, max: 8, pas: 0.1 } } }, E(c, rc), page)
  assert.ok(res2.ok && res2.a === 0)
})
test('1/x : injective sur la vue (deux morceaux d’images disjointes) ; tan x : non (images communes) ; constante : non', () => {
  assert.equal(analyserBijection((x) => (x === 0 ? NaN : 1 / x), -8, 8).ok, true)
  const tan = analyserBijection((x) => (Math.abs(Math.cos(x)) < 1e-15 ? NaN : Math.tan(x)), -8, 8)
  assert.equal(tan.ok, false)
  const k = analyserBijection(() => 2, -8, 8)
  assert.ok(!k.ok && k.constante)
  assert.equal(analyserBijection((x) => Math.exp(x), -8, 8).ok, true)
  assert.equal(analyserBijection((x) => (x > 0 ? Math.log(x) : NaN), -8, 8).ok, true)
})
test('restriction tapée : bornes « π/2 », « −∞ », vide = la vue ; illisible ou vide : message', () => {
  const r = repereVue(page)
  const iv = intervalleReciproque({ de: '-π/2', jusqua: 'π/2' }, r)
  assert.ok(!('erreur' in iv))
  proche(iv.u, -Math.PI / 2)
  const tout = intervalleReciproque({ de: '−∞' }, r)
  assert.ok(!('erreur' in tout) && tout.u === -16 && tout.v === 16)
  assert.ok('erreur' in intervalleReciproque({ de: 'abc' }, r))
  assert.ok('erreur' in intervalleReciproque({ de: '3', jusqua: '1' }, r))
})
test('réciproque abîmée ignorée', () => {
  assert.equal(reciproqueLisible({ genre: 'reciproque', id: 'r', courbe: 'c1', params: {} }), false)
  assert.equal(reciproqueLisible({ genre: 'reciproque', id: 'r', courbe: 'c1', params: { a: { v: 1, min: 0, max: 2, pas: 0.1 } }, de: 4 }), false)
})

console.log('Fonction par morceaux')
test('lecture de la saisie : « x² si x < 1 ; 2x − 1 sinon », retours à la ligne, « , » + espace, « 0,5x » gardé', () => {
  const a = decouperSaisieMorceaux('x² si x < 1 ; 2x − 1 sinon')
  assert.ok(a.ok)
  assert.deepEqual(a.morceaux, [
    { expr: 'x²', cond: 'x < 1' },
    { expr: '2x - 1', cond: 'sinon' },
  ])
  const b = decouperSaisieMorceaux('f(x) = 0,5x si x <= 2, 3 - x sinon')
  assert.ok(b.ok && b.morceaux.length === 2 && b.morceaux[0].expr === '0,5x')
  const c = decouperSaisieMorceaux('sin(x)/x si x ≠ 0\n1 si x = 0')
  assert.ok(c.ok && c.morceaux[0].expr === 'sin(x)/x')
  assert.equal(decouperSaisieMorceaux('x² quand x < 1').ok, false)
  assert.ok(ressembleMorceaux('x² si x<1') && !ressembleMorceaux('sin(x)') && !ressembleMorceaux('x^2'))
  assert.equal(texteMorceaux(a.morceaux), 'x² si x < 1 ; 2x - 1 sinon')
})
test('conditions : x < 1, 1 ≤ x < 3, 3 > x, x ≥ −2, x = 0, x ≠ 0, x <= π/2 ; illisible : message', () => {
  const c1 = lireCondition('1 ≤ x < 3')
  assert.ok(c1.ok)
  assert.deepEqual(c1.ensemble, [{ a: 1, b: 3, fa: true, fb: false }])
  assert.equal(c1.latex, '1 \\leqslant x < 3')
  const c2 = lireCondition('3 > x')
  assert.ok(c2.ok && c2.ensemble[0].b === 3 && !c2.ensemble[0].fb)
  const c3 = lireCondition('x ≠ 0')
  assert.ok(c3.ok && c3.ensemble.length === 2 && !contient(c3.ensemble, 0) && contient(c3.ensemble, 1e-9))
  const c4 = lireCondition('x <= π/2')
  assert.ok(c4.ok && contient(c4.ensemble, Math.PI / 2))
  assert.ok(lireCondition('sinon').ok)
  assert.equal(lireCondition('x << 1').ok, false)
  assert.equal(lireCondition('1 < x > 3').ok, false)
  assert.equal(lireCondition('3 < x < 1').ok, false)
})
test('domaines effectifs : chaque morceau privé des précédents ; f(1) pris par le premier qui convient', () => {
  const l = lireMorceaux([{ expr: 'x^2', cond: 'x <= 1' }, { expr: '2x+1', cond: 'x >= 1' }], 'rad')
  assert.ok(l.ok)
  assert.deepEqual(l.morceaux[1].domaine, [{ a: 1, b: Infinity, fa: false, fb: false }])
  assert.equal(evaluerMorceaux(l.morceaux, 1), 1)
  assert.equal(evaluerMorceaux(l.morceaux, 2), 5)
  assert.deepEqual(reconstruire([0], (x) => x !== 0), [
    { a: -Infinity, b: 0, fa: false, fb: false },
    { a: 0, b: Infinity, fa: false, fb: false },
  ])
  assert.ok(!lireMorceaux([{ expr: 'x', cond: 'sinon' }, { expr: '1', cond: 'x > 0' }], 'rad').ok)
  assert.ok(!lireMorceaux([{ expr: 'a*x', cond: 'x > 0' }], 'rad').ok)
})
test('raccords pleins / creux : x² si x < 1 (creux en (1 ; 1)) ; 2x − 1 sinon (plein en (1 ; 1)) → continue', () => {
  const l = lireMorceaux([{ expr: 'x^2', cond: 'x < 1' }, { expr: '2x-1', cond: 'sinon' }], 'rad')
  assert.ok(l.ok)
  const pts = pointsMorceaux(l.morceaux)
  assert.equal(pts.length, 2)
  assert.deepEqual(
    pts.map((p) => [p.x, Math.round(p.y * 1e6) / 1e6, p.plein]),
    [
      [1, 1, false],
      [1, 1, true],
    ],
  )
  const r = raccordsMorceaux(l.morceaux, 'f')
  assert.equal(r.length, 1)
  assert.ok(r[0].continue)
  assert.equal(r[0].latex, 'f \\text{ est continue en } 1')
})
test('saut : 2x + 3 si x < 2 ; 4x − 5 si x ≥ 2 (cours) → discontinue, limites 7 et 3, points (2 ; 7) creux et (2 ; 3) plein', () => {
  const l = lireMorceaux([{ expr: '2x+3', cond: 'x < 2' }, { expr: '4x-5', cond: 'x >= 2' }], 'rad')
  assert.ok(l.ok)
  const r = raccordsMorceaux(l.morceaux, 'f')
  assert.ok(!r[0].continue)
  proche(r[0].gauche, 7, 1e-6)
  proche(r[0].droite, 3, 1e-6)
  assert.match(r[0].latexRaison, /= 7 \\neq 3 =/)
  const pts = pointsMorceaux(l.morceaux)
  assert.ok(pts.some((p) => p.x === 2 && Math.abs(p.y - 7) < 1e-6 && !p.plein))
  assert.ok(pts.some((p) => p.x === 2 && p.y === 3 && p.plein))
})
test('point isolé : sin(x)/x si x ≠ 0 ; 1 si x = 0 → continue en 0 (limite 1) ; avec f(0) = 2 → discontinue', () => {
  const ok = lireMorceaux([{ expr: 'sin(x)/x', cond: 'x ≠ 0' }, { expr: '1', cond: 'x = 0' }], 'rad')
  assert.ok(ok.ok)
  const r = raccordsMorceaux(ok.morceaux, 'f')
  assert.equal(r.length, 1)
  assert.ok(r[0].continue)
  const ko = lireMorceaux([{ expr: 'sin(x)/x', cond: 'x ≠ 0' }, { expr: '2', cond: 'x = 0' }], 'rad')
  assert.ok(ko.ok)
  const r2 = raccordsMorceaux(ko.morceaux, 'f')
  assert.ok(!r2[0].continue && /\\neq f\(0\) = 2/.test(r2[0].latexRaison))
  // Le point (0 ; 2) est plein, (0 ; 1) creux (deux fois : à gauche et à droite).
  const pts = pointsMorceaux(ko.morceaux)
  assert.ok(pts.some((p) => p.x === 0 && p.y === 2 && p.plein))
  assert.equal(pts.filter((p) => p.x === 0 && Math.abs(p.y - 1) < 1e-6 && !p.plein).length, 2)
})
test('limites : 1/x en 0 → −∞ / +∞ ; f non définie au raccord dite en clair', () => {
  assert.equal(limiteCote((x) => 1 / x, 0, -1), -Infinity)
  assert.equal(limiteCote((x) => 1 / x, 0, 1), Infinity)
  const l = lireMorceaux([{ expr: 'x', cond: 'x < 1' }, { expr: 'x', cond: 'x > 1' }], 'rad')
  assert.ok(l.ok)
  const r = raccordsMorceaux(l.morceaux, 'f')
  assert.ok(!r[0].continue && /n’est pas définie en/.test(r[0].latex))
})
test('tracé : chaque intervalle à part (aucune polyligne ne traverse le raccord en x = 2)', () => {
  const p: ParMorceaux = { genre: 'parMorceaux', id: 'm', nom: 'f', couleur: '#1d52a8', epaisseur: 5, morceaux: [{ expr: '2x+3', cond: 'x < 2' }, { expr: '4x-5', cond: 'x >= 2' }] }
  const pl = polylignesMorceaux(p, page)
  const r = repereVue(page)
  const x2 = versPxX(2, r)
  assert.equal(pl.length, 2)
  for (const l of pl) assert.ok(l.every(([x]) => x <= x2 + 0.5) || l.every(([x]) => x >= x2 - 0.5))
  assert.ok(Math.abs(pl[0][pl[0].length - 1][1] - versPxY(7, r)) < 1)
})
test('fonction par morceaux abîmée ignorée', () => {
  assert.equal(parMorceauxLisible({ genre: 'parMorceaux', id: 'm', nom: 'f', couleur: '#000', morceaux: [] }), false)
  assert.equal(parMorceauxLisible({ genre: 'parMorceaux', id: 'm', nom: 'f', couleur: '#000', morceaux: [{ expr: 3 }] }), false)
})

console.log('Cercle et sinusoïde')
test('angle / point / courbe : P(c + cos x ; sin x), Q(x ; sin x) à la même hauteur (liaison horizontale)', () => {
  const c = { fonction: 'sin' as const, centre: -1.6 }
  for (const x of [0, Math.PI / 6, Math.PI / 2, 2, Math.PI, 5]) {
    const g = geometrieCercle(c, x)
    proche(g.P[0], -1.6 + Math.cos(x))
    proche(g.P[1], Math.sin(x))
    assert.deepEqual(g.Q, [x, Math.sin(x)])
    assert.equal(g.liaison[0][1], g.liaison[1][1])
    // Longueur du segment de la valeur sur le cercle = hauteur du point de la courbe.
    proche(g.segment[1][1] - g.segment[0][1], g.Q[1])
  }
})
test('cos : pied F sur le diamètre horizontal, reporté en F′(c ; cos x) puis horizontale jusqu’à Q(x ; cos x)', () => {
  const c = { fonction: 'cos' as const, centre: -1.6 }
  for (const x of [0.3, 2, 4]) {
    const g = geometrieCercle(c, x)
    assert.ok(g.report)
    proche(Math.hypot(g.report.F[0] - c.centre, g.report.F[1]), Math.hypot(g.report.Fp[0] - c.centre, g.report.Fp[1]))
    assert.equal(g.report.Fp[1], g.Q[1])
    proche(g.Q[1], Math.cos(x))
  }
})
test('animation : 2π en 8 s, puis arrêt à la fin ; même angle dans les deux fenêtres', () => {
  const cs: CercleSinus = { genre: 'cercleSinus', id: 'c', fonction: 'sin', x: 0, fin: 2 * Math.PI, centre: -1.6, animation: { debut: 0, depart: 0 } }
  proche(angleCercle(cs, DUREE_TOUR / 4), Math.PI / 2)
  assert.equal(angleCercle(cs, DUREE_TOUR * 2), 2 * Math.PI)
  assert.ok(cercleAnime(cs, 1000) && !cercleAnime(cs, DUREE_TOUR + 1))
  assert.equal(angleCercle({ ...cs, animation: null, x: 9 }), 2 * Math.PI)
})
test('graduations en radians : π/2, π, 3π/2, 2π (puis jusqu’à 4π pour deux tours)', () => {
  assert.deepEqual(
    graduationsRadians(2 * Math.PI).map((g) => g.latex),
    ['\\frac{\\pi}{2}', '\\pi', '\\frac{3\\pi}{2}', '2\\pi'],
  )
  assert.equal(graduationsRadians(4 * Math.PI).length, 8)
})
test('cadrage : axes de même échelle (le cercle reste rond), cercle et 2π dans la zone à droite du panneau', () => {
  const v = vueCercleSinus({ centre: -1.6, fin: 2 * Math.PI }, 400)
  assert.equal(v.ex, v.ey)
  const r = { ex: v.ex, ey: v.ey, cx: v.cx, cy: v.cy }
  assert.ok(versPxX(-2.6, r) >= 400 && versPxX(2 * Math.PI, r) <= 1236)
  assert.ok(versPxY(1, r) >= 92 && versPxY(-1, r) <= 640)
})
test('cercle abîmé ignoré', () => {
  assert.equal(cercleSinusLisible({ genre: 'cercleSinus', id: 'c', fonction: 'tan', x: 0, fin: 6, centre: -1 }), false)
  assert.equal(cercleSinusLisible({ genre: 'cercleSinus', id: 'c', fonction: 'sin', x: 0, fin: 1e9, centre: -1 }), false)
})

console.log('Noms des axes, anciennes pages, export')
test('noms des axes : lecture tolérante (texte coupé à 40 caractères, vides = comme avant, abîmé ignoré)', () => {
  assert.deepEqual(nomsAxesDe(E({ genre: 'nomsAxes', id: 'n', x: ' temps (s) ', y: 'hauteur (m)' })), { x: 'temps (s)', y: 'hauteur (m)' })
  assert.equal(nomsAxesDe(E({ genre: 'nomsAxes', id: 'n', x: '', y: '  ' })), null)
  assert.deepEqual(nomsAxesDe(E({ genre: 'nomsAxes', id: 'n', x: 3, y: 'h' })), { x: '', y: 'h' })
  assert.equal(nomsAxesDe(E({ genre: 'nomsAxes', id: 'n', x: 'a'.repeat(80), y: '' }))!.x.length, 40)
  assert.equal(nomsAxesDe(null), null)
  assert.equal(nomsAxesDe([]), null)
})
test('ancienne page sans ces outils : rien de nouveau (ni animation, ni note, ni élément enrichi, ni gris)', () => {
  const c = courbe('c1', 'f', 'x^2')
  const l = E(c)
  assert.equal(aDesElementsFonctions(l), false)
  assert.equal(aDesElementsEnrichis(l), false)
  assert.equal(animationFonctions(l), false)
  assert.deepEqual(notesFonctions(l, page), [])
  assert.equal(originalesGrisees(l).size, 0)
  assert.deepEqual(notesAnalyse(l, page), [])
})
test('« valider » relit une séance avec ces éléments à l’identique (et ignore un élément inconnu sans erreur)', () => {
  const t = transformee('translation')
  const brut = { v: 1, pages: [['b:p', [courbe('c1', 'f', 'x^2'), t, { genre: 'inconnu', id: 'z' }, { genre: 'nomsAxes', id: 'n', x: 't (s)', y: '' }]]], blanches: {}, vues: {}, fond: 'uni', maj: 1 }
  const d = valider(JSON.parse(JSON.stringify(brut)))
  assert.ok(d)
  assert.deepEqual(d!.pages[0][1][1], t)
  assert.deepEqual(notesFonctions(d!.pages[0][1], page).at(-1), 'Noms des axes : axe des x « t (s) »')
})
test('notes de l’export : transformée, réciproque, morceaux (continuité), cercle ; texte simple sans LaTeX', () => {
  const c = courbe('c1', 'f', 'x^2')
  const t = transformee('translation')
  const rc: Reciproque = { genre: 'reciproque', id: 'r', courbe: 'c1', de: '0', params: { a: { v: 2, min: -8, max: 8, pas: 0.1 } }, animation: null, couleur: '#0f7c80' }
  const p: ParMorceaux = { genre: 'parMorceaux', id: 'm', nom: 'h', couleur: '#000', epaisseur: 5, continuite: true, morceaux: [{ expr: '2x+3', cond: 'x < 2' }, { expr: '4x-5', cond: 'x >= 2' }] }
  const cs: CercleSinus = { genre: 'cercleSinus', id: 'c', fonction: 'sin', x: Math.PI / 2, fin: 2 * Math.PI, centre: -1.6, animation: null }
  const notes = notesFonctions(E(c, t, rc, p, cs), page)
  assert.equal(notes[0], 'Transformée (translation) : g(x) = f(x − 2) + 1 = (x − 2)^2 + 1 ; P(0 ; 0) → P′(2 ; 1)')
  assert.match(notes[1], /^Réciproque f⁻¹ \(symétrie par rapport à y = x\) sur \[0 ; 16\] ; M\(2 ; 4\) et M′\(4 ; 2\)$/)
  assert.equal(notes[2], 'h(x) = 2x+3 si x < 2 ; 4x−5 si x >= 2')
  assert.match(notes[3], /^h est discontinue en 2 : limite à gauche 7, limite à droite 3$/)
  assert.equal(notes[4], 'Cercle trigonométrique et courbe de sin : x = π/2 rad, sin x = 1')
  assert.ok(notes.every((l) => !/[\\{}]/.test(l)))
  assert.equal(texteDeLatexSimple('\\dfrac{1}{2}'), '1/2')
  assert.equal(texteDeLatexSimple('\\dfrac{x+1}{2}'), '(x+1)/2')
})
test('noms libres : g, h… sans reprendre ceux des courbes, morceaux et transformées', () => {
  const l = E(courbe('c1', 'f', 'x'), { genre: 'parMorceaux', id: 'm', nom: 'g', couleur: '#000', epaisseur: 5, morceaux: [{ expr: 'x', cond: 'sinon' }] }, transformee('symetrieX', { nom: 'h' }))
  assert.equal(nomLibre(l), 'k')
})

console.log(`\n${n} tests réussis.`)
