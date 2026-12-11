// Tests des parties PURES du lot 1 du traceur 2D (11/12/2026, `lib/projection/analyse.ts`) : sécante → tangente, courbe de la
// dérivée, asymptotes, résolution graphique, rectangles sous la courbe, lecture tolérante. NON importé par l'application :
//   npx esbuild scripts/verif-projection/purs-analyse.test.ts --bundle --platform=node --format=esm --loader:.css=empty --outfile=<tmp>/analyse.mjs && node <tmp>/analyse.mjs
import assert from 'node:assert/strict'
import {
  animationAnalyse,
  asymptotesCourbe,
  calculerRectangles,
  calculerSecante,
  deriveeEn,
  derivee2En,
  formeBorne,
  hPermis,
  hSecante,
  latexQuotient,
  latexSolution,
  notesAnalyse,
  nRectangles,
  racinesPoly,
  rectanglesDe,
  resoudreElement,
  sommeRiemann,
  traceDerivee,
  verifierAV,
  xDerivee,
  H_MIN,
  DUREE_SECANTE,
  DUREE_RECTANGLES,
  DUREE_DERIVEE,
} from '../../src/lib/projection/analyse'
import type { Derivee, Resolution, Secante } from '../../src/lib/projection/analyse'
import { calculerTangente, fonctionCourbe } from '../../src/lib/projection/traceurEnrichi'
import type { Aire } from '../../src/lib/projection/traceurEnrichi'
import { valider } from '../../src/lib/projection/annotations'
import type { Courbe, ElementAnnotation, PageBlanche } from '../../src/lib/projection/annotations'

let n = 0
function test(nom: string, f: () => void) {
  f()
  console.log(`ok ${++n} — ${nom}`)
}
const proche = (a: number, b: number, e = 1e-9) => Math.abs(a - b) < e
const page: PageBlanche = { id: 'p', fond: 'repere', ex: 1, ey: 1, angle: 'rad', marques: { zeros: false, extremums: false, intersections: false } }
const courbe = (id: string, nom: string, saisie: string, extra: Partial<Courbe> = {}): Courbe => ({ genre: 'courbe', id, nom, saisie, couleur: '#1d52a8', epaisseur: 5, ...extra })
const fn = (s: string) => fonctionCourbe(courbe('c', 'f', s), page)!
const asy = (s: string) => asymptotesCourbe(courbe('c' + s, 'f', s, { asymptotes: true }), page)
const resoudre = (els: ElementAnnotation[], r: Partial<Resolution>) => resoudreElement({ genre: 'resolution', id: 'r', f: 'f', relation: '>=', ...r } as Resolution, els, page)

// ---------- 1. sécante ----------

test('sécante : x² en a = 1, h = 0,5 → taux exact 2,5 ; A(1 ; 1), B(1,5 ; 2,25)', () => {
  const r = calculerSecante(fn('x^2'), 1, 0.5)
  assert.ok(r.ok)
  assert.ok(proche(r.taux, 2.5))
  assert.equal(r.latexTaux, '= 2{,}5')
  assert.equal(r.latexA, 'A\\left(1\\,;\\,1\\right)')
  assert.equal(r.latexB, 'B\\left(1{,}5\\,;\\,2{,}25\\right)')
  assert.equal(latexQuotient('f', 1, 0.5), '\\dfrac{f(1{,}5) - f(1)}{0{,}5}')
})
test('sécante : h négatif, taux de x² en 1 avec h = −0,5 → 1,5 ; dénominateur entre parenthèses', () => {
  const r = calculerSecante(fn('x^2'), 1, -0.5)
  assert.ok(r.ok && proche(r.taux, 1.5))
  assert.equal(latexQuotient('f', 1, -0.5), '\\dfrac{f(0{,}5) - f(1)}{(-0{,}5)}')
})
test('sécante : taux non simple (sin) → « ≈ » à 0,01 près', () => {
  const r = calculerSecante(fn('sin(x)'), 1, 0.3)
  assert.ok(r.ok && r.latexTaux.startsWith('\\approx') && !r.exact)
  assert.equal(r.latexTaux, `\\approx ${(Math.round(((Math.sin(1.3) - Math.sin(1)) / 0.3) * 100) / 100).toString().replace('.', '{,}')}`)
})
test('sécante : h = 0 interdit → ±0,01 ; |h| ≤ 5', () => {
  assert.equal(hPermis(0), 0.01)
  assert.equal(hPermis(0, -1), -0.01)
  assert.equal(hPermis(0.001), 0.01)
  assert.equal(hPermis(-0.004), -0.01)
  assert.equal(hPermis(12), 5)
  assert.equal(calculerSecante(fn('x^2'), 1, 0).ok, false)
})
test('sécante animée : h va de 2 à 0,01 (géométrique, même côté), donnée `debut` ; à la limite, la tangente en a', () => {
  const s: Secante = { genre: 'secante', id: 's', courbe: 'c', a: 1, h: 2, animation: { debut: 1000, de: 2 } }
  assert.equal(hSecante(s, 1000), 2)
  assert.ok(proche(hSecante(s, 1000 + DUREE_SECANTE / 2), Math.sqrt(2 * 0.01), 1e-12))
  assert.equal(hSecante(s, 1000 + DUREE_SECANTE + 5000), H_MIN)
  const g: Secante = { ...s, animation: { debut: 0, de: -1.5 } }
  assert.equal(hSecante(g, DUREE_SECANTE), -H_MIN)
  // x² en 1 : à h = 0,01, taux = 2,01 ; la tangente (outil Tangente) : y = 2x − 1.
  const r = calculerSecante(fn('x^2'), 1, H_MIN)
  assert.ok(r.ok && r.limite && proche(r.taux, 2.01, 1e-9))
  const t = calculerTangente(fn('x^2'), 1)
  assert.ok(t.ok && t.latexEquation === 'y = 2x - 1')
  assert.ok(animationAnalyse([s as unknown as ElementAnnotation], 1500))
  assert.ok(!animationAnalyse([s as unknown as ElementAnnotation], 1000 + DUREE_SECANTE + 401))
})
test('sécante : la fonction non définie en a + h → message en clair', () => {
  const r = calculerSecante(fn('ln(x)'), 1, -2)
  assert.ok(!r.ok && r.erreur.includes('a + h'))
})

// ---------- 2. courbe de la dérivée ----------

test('trace de f′ comparée à la dérivée exacte : x² (2x), sin (cos), eˣ (eˣ)', () => {
  const r = { ex: 1, ey: 1 }
  for (const [s, d] of [
    ['x^2', (x: number) => 2 * x],
    ['sin(x)', Math.cos],
    ['e^x', Math.exp],
  ] as const) {
    const pl = traceDerivee(fn(s), -3, 2, r)
    assert.equal(pl.length, 1, `${s} : une seule polyligne`)
    let ecart = 0
    for (const [x, y] of pl[0]) ecart = Math.max(ecart, Math.abs(y - d(x)) / Math.max(1, Math.abs(d(x))))
    assert.ok(ecart < 1e-6, `${s} : écart ${ecart}`)
    assert.ok(pl[0].length > 100)
  }
})
test('f″ : x³ → 6x, sin → −sin ; pas de tangente en 0 pour |x| → NaN (trace coupée)', () => {
  for (const x of [-2, -0.5, 0.7, 1.9]) {
    assert.ok(Math.abs(derivee2En(fn('x^3'), x) - 6 * x) < 1e-4, `x³ en ${x}`)
    assert.ok(Math.abs(derivee2En(fn('sin(x)'), x) + Math.sin(x)) < 1e-5)
  }
  assert.ok(Number.isNaN(deriveeEn(fn('abs(x)'), 0)))
  const pl = traceDerivee(fn('abs(x)'), -2, 2, { ex: 1, ey: 1 })
  assert.equal(pl.length, 2, 'f′ de |x| : deux morceaux (−1 puis 1)')
  const pl2 = traceDerivee(fn('x^3'), -2, 2, { ex: 1, ey: 1 }, 2)
  assert.ok(pl2.length === 1 && pl2[0].every(([x, y]) => Math.abs(y - 6 * x) < 1e-3))
})
test('point de la dérivée animé : de `de` à `a` en 8 s (donnée `debut`), puis arrêté au bout', () => {
  const d: Derivee = { genre: 'derivee', id: 'd', courbe: 'c', de: -4, a: 4, x: -4, seconde: false, animation: { debut: 0, depart: -4 } }
  assert.equal(xDerivee(d, 0), -4)
  assert.equal(xDerivee(d, DUREE_DERIVEE / 2), 0)
  assert.equal(xDerivee(d, DUREE_DERIVEE * 3), 4)
  assert.ok(animationAnalyse([d as unknown as ElementAnnotation], 100))
  assert.ok(!animationAnalyse([d as unknown as ElementAnnotation], DUREE_DERIVEE + 401))
  assert.equal(xDerivee({ ...d, animation: null, x: 1.5 }), 1.5)
  assert.equal(xDerivee({ ...d, animation: null, x: 99 }), 4, 'x borné au parcours')
})

// ---------- 3. asymptotes ----------

const latexes = (s: string) => asy(s).map((a) => `${a.sorte}:${a.latex}:${a.cote}`)
test('asymptotes : 1/(x − 2) → AV x = 2, AH y = 0', () => {
  assert.deepEqual(latexes('1/(x-2)'), ['AV:x = 2:deux', 'AH:y = 0:deux'])
})
test('asymptotes : (2x² + 1)/(x − 1) → AV x = 1, AO y = 2x + 2', () => {
  assert.deepEqual(latexes('(2x^2+1)/(x-1)'), ['AV:x = 1:deux', 'AO:y = 2x + 2:deux'])
})
test('asymptotes : x/(x² + 1) → AH y = 0, aucune AV', () => {
  assert.deepEqual(latexes('x/(x^2+1)'), ['AH:y = 0:deux'])
})
test('asymptotes : (x² − 1)/(x − 1) → PAS d’AV (trou en 1), pas d’AO (c’est x + 1)', () => {
  assert.deepEqual(latexes('(x^2-1)/(x-1)'), [])
})
test('asymptotes : (2x − 1)/(3x + 4) → AV x = −4/3, AH y = 2/3 ; 1/(x² − 2) → AV ±√2', () => {
  assert.deepEqual(latexes('(2x-1)/(3x+4)'), ['AV:x = -\\frac{4}{3}:deux', 'AH:y = \\frac{2}{3}:deux'])
  assert.deepEqual(latexes('1/(x^2-2)'), ['AV:x = -\\sqrt{2}:deux', 'AV:x = \\sqrt{2}:deux', 'AH:y = 0:deux'])
})
test('asymptotes : eˣ → AH y = 0 en −∞ seulement ; ln x → AV x = 0 à droite ; e^(−x) + 1 → AH y = 1 en +∞', () => {
  assert.deepEqual(latexes('e^x'), ['AH:y = 0:gauche'])
  assert.deepEqual(latexes('ln(x)'), ['AV:x = 0:droite'])
  assert.deepEqual(latexes('e^(-x)+1'), ['AH:y = 1:droite'])
})
test('asymptotes : √(x² + 1) → AO y = −x en −∞, y = x en +∞ ; x + 1/x → AV x = 0 et AO y = x', () => {
  assert.deepEqual(latexes('sqrt(x^2+1)'), ['AO:y = -x:gauche', 'AO:y = x:droite'])
  assert.deepEqual(latexes('x+1/x'), ['AV:x = 0:deux', 'AO:y = x:deux'])
})
test('asymptotes : rien d’inventé — x², sin x, x + sin x, sin(x)/x, x·ln x, polynôme, droite', () => {
  for (const s of ['x^2', 'sin(x)', 'x+sin(x)', 'sin(x)/x', 'x*ln(x)', '2x+1', '3', 'x^3-x']) {
    const l = latexes(s)
    if (s === 'sin(x)/x') assert.deepEqual(l, ['AH:y = 0:deux'], s)
    else assert.deepEqual(l, [], s)
  }
})
test('asymptotes : 1/sin x → AV aux multiples de π de la fenêtre (vérifiées) ; tan x aussi', () => {
  const l = asy('1/sin(x)').filter((a) => a.sorte === 'AV')
  assert.equal(l.length, 11, 'de −5π à 5π dans [−16 ; 16]')
  assert.ok(l.some((a) => a.latex === 'x = \\pi') && l.some((a) => a.latex === 'x = 0'))
  const t = asy('tan(x)').filter((a) => a.sorte === 'AV')
  assert.ok(t.length === 10 && t.some((a) => a.latex === 'x = \\frac{\\pi}{2}'))
})
test('asymptotes : vérification d’une AV (côtés) ; racines d’un polynôme (multiples comprises)', () => {
  assert.equal(verifierAV((x) => 1 / x, 0), 'deux')
  assert.equal(verifierAV(Math.log, 0), 'droite')
  assert.equal(verifierAV((x) => (x * x - 1) / (x - 1), 1), null)
  assert.equal(verifierAV((x) => Math.sin(x) / x, 0), null)
  assert.deepEqual(racinesPoly([-2, 0, 1]).map((x) => Math.round(x * 1e9) / 1e9), [-1.414213562, 1.414213562])
  assert.deepEqual(racinesPoly([1, -2, 1]), [1])
  assert.deepEqual(racinesPoly([1, 0, 1]), [])
})
test('asymptotes : paramètre à sa valeur (a/(x − a), a = 2 → AV x = 2)', () => {
  const c = courbe('cp', 'f', 'a/(x-a)', { asymptotes: true, params: { a: { v: 2, min: -5, max: 5, pas: 0.5 } } })
  assert.deepEqual(asymptotesCourbe(c, page).map((a) => a.latex), ['x = 2', 'y = 0'])
})

// ---------- 4. résolution graphique ----------

test('résolution : x² ≥ 4 → ]−∞ ; −2] ∪ [2 ; +∞[', () => {
  const r = resoudre([courbe('f', 'f', 'x^2')], { relation: '>=', k: '4' })
  assert.ok(r.ok)
  assert.equal(r.fenetre, null)
  assert.equal(latexSolution(r), 'S = \\mathopen{]}-\\infty\\,;\\,-2\\mathclose{]} \\cup \\mathopen{[}2\\,;\\,+\\infty\\mathclose{[}')
  assert.equal(r.texteEnsemble, ']−∞ ; −2] ∪ [2 ; +∞[')
  assert.equal(r.latexEnonce, 'f(x) \\geqslant 4')
})
test('résolution : x² − 2 < 0 → ]−√2 ; √2[ (bornes exactes, exclues)', () => {
  const r = resoudre([courbe('f', 'f', 'x^2-2')], { relation: '<', k: '0' })
  assert.ok(r.ok)
  assert.equal(r.texteEnsemble, ']−√2 ; √2[')
  assert.deepEqual(
    r.intervalles.map((i) => [i.aFerme, i.bFerme]),
    [[false, false]],
  )
})
test('résolution : x³ = x → {−1 ; 0 ; 1}', () => {
  const r = resoudre([courbe('f', 'f', 'x^3')], { relation: '=', g: 'g' })
  assert.ok(!r.ok, 'g absente : message')
  const r2 = resoudre([courbe('f', 'f', 'x^3'), courbe('g', 'g', 'x')], { relation: '=', g: 'g' })
  assert.ok(r2.ok)
  assert.deepEqual(r2.points, [-1, 0, 1])
  assert.equal(latexSolution(r2), 'S = \\left\\{-1\\,;\\,0\\,;\\,1\\right\\}')
  assert.equal(r2.latexEnonce, 'f(x) = g(x)')
})
test('résolution : f(x) ≥ g(x) entre deux courbes (x² ≥ x + 2 → ]−∞ ; −1] ∪ [2 ; +∞[) ; x² ≤ 0 → {0} ; x² < 0 → ∅ ; x² ≥ 0 → ℝ', () => {
  const r = resoudre([courbe('f', 'f', 'x^2'), courbe('g', 'g', 'x+2')], { relation: '>=', g: 'g' })
  assert.ok(r.ok && r.texteEnsemble === ']−∞ ; −1] ∪ [2 ; +∞[', r.ok ? r.texteEnsemble : '')
  const a = resoudre([courbe('f', 'f', 'x^2')], { relation: '<=', k: '0' })
  assert.ok(a.ok && a.texteEnsemble === '{0}', a.ok ? a.texteEnsemble : '')
  const b = resoudre([courbe('f', 'f', 'x^2')], { relation: '<', k: '0' })
  assert.ok(b.ok && b.texteEnsemble === '∅')
  const c = resoudre([courbe('f', 'f', 'x^2')], { relation: '>=', k: '0' })
  assert.ok(c.ok && c.texteEnsemble === 'ℝ', c.ok ? c.texteEnsemble : '')
})
test('résolution : domaine et asymptote — √x ≥ 1 → [1 ; +∞[ ; ln x < 0 → ]0 ; 1[ ; 1/x > 0 → ]0 ; +∞[ ; x² − 2x − 1 > 0 → bornes 1 ± √2', () => {
  const t = (s: string, rel: Resolution['relation'], k: string) => {
    const r = resoudre([courbe('f', 'f', s)], { relation: rel, k })
    return r.ok ? r.texteEnsemble : r.erreur
  }
  assert.equal(t('sqrt(x)', '>=', '1'), '[1 ; +∞[')
  assert.equal(t('sqrt(x)', '>=', '0'), '[0 ; +∞[')
  assert.equal(t('ln(x)', '<', '0'), ']0 ; 1[')
  assert.equal(t('1/x', '>', '0'), ']0 ; +∞[')
  assert.equal(t('x^2-2x-1', '>', '0'), ']−∞ ; 1 − √2[ ∪ ]1 + √2 ; +∞[')
})
test('résolution : périodique (sin x ≥ 1/2) → calculé sur la fenêtre, « S ∩ [−16 ; 16] = … » ; bornes non reconnues → « ≈ »', () => {
  const r = resoudre([courbe('f', 'f', 'sin(x)')], { relation: '>=', k: '1/2' })
  assert.ok(r.ok && r.fenetre !== null)
  assert.ok(latexSolution(r).startsWith('S \\cap \\mathopen{[}-16\\,;\\,16\\mathclose{]} = '), latexSolution(r))
  assert.ok(r.texteEnsemble.includes('[π/6 ; 5π/6]'), r.texteEnsemble)
  const a = resoudre([courbe('f', 'f', 'e^x')], { relation: '<', k: '3' })
  assert.ok(a.ok && a.approche && latexSolution(a) === 'S \\approx \\mathopen{]}-\\infty\\,;\\,1{,}1\\mathclose{[}', a.ok ? latexSolution(a) : '')
})
test('résolution : k illisible, courbe retirée → message (rien n’est dessiné)', () => {
  const r = resoudre([courbe('f', 'f', 'x^2')], { relation: '<', k: '2+' })
  assert.ok(!r.ok)
  const s = resoudre([], { relation: '<', k: '2' })
  assert.ok(!s.ok)
})
test('formes exactes des bornes : 1 + √2, (−1 + √5)/2, 2/3, π/4 ; pas de faux ami', () => {
  assert.equal(formeBorne(1 + Math.SQRT2), '1 + \\sqrt{2}')
  assert.equal(formeBorne((-1 + Math.sqrt(5)) / 2), '\\frac{-1 + \\sqrt{5}}{2}')
  assert.equal(formeBorne(2 / 3), '\\frac{2}{3}')
  assert.equal(formeBorne(Math.PI / 4), '\\frac{\\pi}{4}')
  assert.equal(formeBorne(1.0986122886681098), null, 'ln 3 : pas de forme inventée')
})

// ---------- 5. rectangles ----------

test('sommes de Riemann : x² sur [0 ; 1] → S₁₀ à gauche = 0,285, à droite = 0,385, milieu 0,3325, trapèzes 0,335', () => {
  const f = fn('x^2')
  assert.ok(proche(sommeRiemann(f, 0, 1, 10, 'gauche'), 0.285))
  assert.ok(proche(sommeRiemann(f, 0, 1, 10, 'droite'), 0.385))
  assert.ok(proche(sommeRiemann(f, 0, 1, 10, 'milieu'), 0.3325))
  assert.ok(proche(sommeRiemann(f, 0, 1, 10, 'trapezes'), 0.335))
})
test('sommes de Riemann : convergence vers ∫₀¹ x² = 1/3 (écart ≤ 1/(2n) à gauche, ≤ 1/n² au milieu)', () => {
  const f = fn('x^2')
  let prec = Infinity
  for (const k of [1, 2, 5, 10, 20, 50, 100]) {
    const e = Math.abs(sommeRiemann(f, 0, 1, k, 'gauche') - 1 / 3)
    assert.ok(e < prec && e <= 1 / (2 * k) + 1e-12, `n = ${k} : écart ${e}`)
    prec = e
    assert.ok(Math.abs(sommeRiemann(f, 0, 1, k, 'milieu') - 1 / 3) <= 1 / (k * k))
  }
  const r = calculerRectangles(f, { a: 0, b: 1 }, { n: 100, methode: 'gauche' })
  assert.ok(r.ok && r.latexIntegrale.includes('\\frac{1}{3}') && r.latexSomme === '\\approx 0{,}328', r.ok ? r.latexSomme : '')
})
test('sommes de Riemann : une partie sous l’axe compte négativement (x sur [−1 ; 1] → 0 au milieu) ; n animé de 1 à 100', () => {
  assert.ok(proche(sommeRiemann(fn('x'), -1, 1, 10, 'milieu'), 0))
  assert.ok(sommeRiemann(fn('x-2'), 0, 1, 4, 'gauche') < 0)
  const r = { n: 1, methode: 'gauche' as const, animation: { debut: 0, de: 1 } }
  assert.equal(nRectangles(r, 0), 1)
  assert.equal(nRectangles(r, DUREE_RECTANGLES / 2), 10)
  assert.equal(nRectangles(r, DUREE_RECTANGLES * 2), 100)
  // 1/x sur [−1 ; 1] : avec 4 rectangles à droite, x = 0 est un échantillon → pas de rectangles (message) ; au milieu : possible.
  assert.equal(calculerRectangles(fn('1/x'), { a: -1, b: 1 }, { n: 4, methode: 'droite' }).ok, false)
  assert.equal(calculerRectangles(fn('1/x'), { a: -1, b: 1 }, { n: 4, methode: 'milieu' }).ok, true)
})

// ---------- lecture tolérante, notes ----------

test('lecture tolérante : éléments abîmés ignorés (rectangles, sécante, résolution), anciennes séances relues', () => {
  assert.equal(rectanglesDe({} as Aire), null)
  assert.equal(rectanglesDe({ rectangles: 'x' } as unknown as Aire), null)
  assert.deepEqual(rectanglesDe({ rectangles: { n: 1000, methode: 'bidule' } } as unknown as Aire), { n: 100, methode: 'gauche', animation: null })
  const brut = {
    v: 1,
    pages: [
      [
        'blanche:p',
        [
          courbe('f', 'f', 'x^2'),
          { genre: 'secante', id: 's', courbe: 'f', a: 'abîmé' },
          { genre: 'resolution', id: 'r', f: 'f', relation: '≈' },
          { genre: 'derivee', id: 'd', courbe: 'f' },
          { genre: 'inconnu', id: 'z' },
        ],
      ],
    ],
    blanches: {},
    vues: {},
  }
  const d = valider(brut)
  assert.ok(d)
  const els = d!.pages[0][1]
  assert.equal(els.length, 5, 'rien n’est retiré à la lecture')
  assert.deepEqual(notesAnalyse(els, page), [], 'éléments abîmés : aucune note, aucune erreur')
  assert.equal(animationAnalyse(els), false)
})
test('notes de l’export : une ligne par outil', () => {
  const els: ElementAnnotation[] = [
    courbe('f', 'f', '1/(x-2)', { asymptotes: true }),
    courbe('g', 'g', 'x^2'),
    { genre: 'secante', id: 's', courbe: 'g', a: 1, h: 0.5 } as Secante,
    { genre: 'resolution', id: 'r', f: 'g', relation: '>=', k: '4' } as Resolution,
    { genre: 'aire', id: 'a', courbe: 'g', a: 0, b: 1, integrale: false, rectangles: { n: 10, methode: 'gauche' } } as Aire,
    { genre: 'derivee', id: 'd', courbe: 'g', de: -3, a: 3, x: 3, seconde: true } as Derivee,
  ]
  const notes = notesAnalyse(els, page)
  assert.deepEqual(notes, [
    'Asymptotes de f : AV x = 2 ; AH y = 0',
    'Sécante à g en a = 1, h = 0,5 : taux de variation = 2,5',
    'Résolution graphique de g(x) ≥ 4 : S = ]−∞ ; −2] ∪ [2 ; +∞[',
    '10 rectangles à gauche sous g de 0 à 1 : S = 0,285 (intégrale = 1/3 ≈ 0,33)',
    'Courbe de la dérivée de g et de la dérivée seconde, tracée de x = −3 à x = 3',
  ])
})

console.log(`\n${n} tests réussis.`)
