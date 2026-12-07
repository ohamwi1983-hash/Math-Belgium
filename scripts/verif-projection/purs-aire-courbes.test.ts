// Tests des parties PURES de l'aire entre courbes du traceur (03/12/2026, `lib/projection/aireCourbes.ts`).
// NON importé par l'application :
//   npx esbuild scripts/verif-projection/purs-aire-courbes.test.ts --bundle --platform=node --format=esm --loader:.css=empty --outfile=<tmp>/aire.mjs && node <tmp>/aire.mjs
import assert from 'node:assert/strict'
import {
  calculerAireEntre,
  couleurAireLibre,
  COULEURS_AIRES,
  dansPolygone,
  fenetreDe,
  intersectionsCourbes,
  latexEtiquette,
  latexValeurAire,
  rangAireLibre,
  regionTouchee,
  resoudreAire,
  texteDeLatex,
} from '../../src/lib/projection/aireCourbes'
import { calculerAire, fonctionCourbe } from '../../src/lib/projection/traceurEnrichi'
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
const fn = (c: Courbe) => fonctionCourbe(c, page)!
// Fenêtre de la vue de départ : 1 280 × 720 px, 40 px par unité → x de −16 à 16, y de −9 à 9.
const fen = fenetreDe({ ex: 1, ey: 1 })
const carre = (x: number) => x * x

// ---------- intersections ----------

test('intersections : x² et x + 2 → −1 et 2 (valeurs exactes)', () => {
  assert.deepEqual(intersectionsCourbes(carre, (x) => x + 2, -16, 16), [-1, 2])
})
test('intersections : sin et cos → π/4 + kπ sur [−4 ; 4]', () => {
  const xs = intersectionsCourbes(Math.sin, Math.cos, -4, 4)
  assert.equal(xs.length, 3)
  for (const [x, k] of xs.map((x, i) => [x, i - 1])) assert.ok(proche(x, Math.PI / 4 + k * Math.PI, 1e-12), `${x}`)
})
test('intersections : tangentes (x² et 2x − 1 se touchent en 1 sans se croiser)', () => {
  assert.deepEqual(intersectionsCourbes(carre, (x) => 2 * x - 1, -16, 16), [1])
})
test('intersections : aucune (x² et x − 3), courbe non définie (√x et −1)', () => {
  assert.deepEqual(intersectionsCourbes(carre, (x) => x - 3, -16, 16), [])
  assert.deepEqual(intersectionsCourbes(Math.sqrt, () => -1, -16, 16), [])
})
test('intersections : 1/x et 0 → aucune (le saut de l’asymptote n’est pas une intersection)', () => {
  assert.deepEqual(intersectionsCourbes((x) => 1 / x, () => 0, -16, 16), [])
})

// ---------- valeurs ----------

test('valeur : fraction + décimal exact, fraction ≈, racine, entier, décimal court', () => {
  assert.equal(latexValeurAire(4.5), '= \\frac{9}{2} = 4{,}5')
  assert.equal(latexValeurAire(5 / 6), '= \\frac{5}{6} \\approx 0{,}83')
  assert.equal(latexValeurAire(2 * Math.SQRT2), '= 2\\sqrt{2} \\approx 2{,}83')
  assert.equal(latexValeurAire(3), '= 3')
  assert.equal(latexValeurAire(0.1), '= 0{,}1')
  assert.equal(latexValeurAire(Math.E), '\\approx 2{,}72')
  assert.equal(texteDeLatex('= \\frac{9}{2} = 4{,}5'), '= 9/2 = 4,5')
})

// ---------- entre deux courbes ----------

test('entre x² et x + 2 sur [−1 ; 2] : 9/2 exact, g au-dessus de f, un seul morceau', () => {
  const r = calculerAireEntre(carre, (x) => x + 2, -1, 2)
  assert.ok(r.ok)
  if (!r.ok) return
  assert.ok(proche(r.total, 4.5, 1e-12))
  assert.equal(r.latexTotal, '= \\frac{9}{2} = 4{,}5')
  assert.equal(r.morceaux.length, 1)
  assert.equal(r.morceaux[0].haut, 'g')
  assert.equal(r.morceaux[0].bas, 'f')
})
test('entre x² et x + 2 sur [−2 ; 2] : découpage en −1 (f au-dessus, puis g) ; total = somme des valeurs absolues', () => {
  // ∫_{−2}^{−1} (x² − x − 2) dx = 11/6 ; ∫_{−1}^{2} (x + 2 − x²) dx = 9/2 ; aire = 11/6 + 9/2 = 19/3.
  const r = calculerAireEntre(carre, (x) => x + 2, 2, -2)
  assert.ok(r.ok)
  if (!r.ok) return
  assert.deepEqual(
    r.morceaux.map((m) => [m.u, m.v, m.haut]),
    [
      [-2, -1, 'f'],
      [-1, 2, 'g'],
    ],
  )
  assert.ok(proche(r.morceaux[0].valeur, 11 / 6, 1e-12) && proche(r.morceaux[1].valeur, 4.5, 1e-12))
  assert.ok(proche(r.total, 19 / 3, 1e-12))
  assert.equal(r.latexTotal, '= \\frac{19}{3} \\approx 6{,}33')
})
test('entre sin et cos de π/4 à 5π/4 : 2√2 ; tangence (x², 2x − 1) : un seul morceau, pas de découpage', () => {
  const r = calculerAireEntre(Math.sin, Math.cos, Math.PI / 4, (5 * Math.PI) / 4)
  assert.ok(r.ok && r.latexTotal === '= 2\\sqrt{2} \\approx 2{,}83', r.ok ? r.latexTotal : '')
  const t = calculerAireEntre(carre, (x) => 2 * x - 1, 0, 3)
  // ∫_0^3 (x − 1)² dx = 3.
  assert.ok(t.ok && t.morceaux.length === 1 && proche(t.total, 3, 1e-12) && t.latexTotal === '= 3')
})
test('entre : courbe non définie entre les bornes → message', () => {
  const r = calculerAireEntre(Math.sqrt, () => 0, -1, 1)
  assert.ok(!r.ok && /pas définie/.test(r.erreur))
})

// ---------- zone touchée ----------

const bords = (...l: [string, (x: number) => number][]) => l.map(([id, f]) => ({ id, f }))
test('zone de trois bords (y = x², y = 2 − x, y = 0) touchée en (0,5 ; 0,1) : 5/6', () => {
  // À la main : la zone est sous x² de 0 à 1 (x² = 2 − x en x = 1), puis sous 2 − x de 1 à 2, au-dessus de l'axe ; x² touche
  // l'axe en 0 sans le traverser (la zone s'y referme). Aire = ∫_0^1 x² dx + ∫_1^2 (2 − x) dx = 1/3 + 1/2 = 5/6.
  const r = regionTouchee(bords(['f', carre], ['g', (x) => 2 - x], ['axe', () => 0]), [0.5, 0.1], fen)
  assert.ok(r.ok, r.ok ? '' : r.erreur)
  if (!r.ok) return
  assert.deepEqual(
    r.morceaux.map((m) => [m.u, m.v, m.haut, m.bas]),
    [
      [0, 1, 'f', 'axe'],
      [1, 2, 'g', 'axe'],
    ],
  )
  assert.ok(proche(r.morceaux[0].valeur, 1 / 3, 1e-12) && proche(r.morceaux[1].valeur, 0.5, 1e-12))
  assert.equal(r.latexTotal, '= \\frac{5}{6} \\approx 0{,}83')
})
test('zone de deux courbes (x² et x + 2), point (0 ; 1) : 9/2 ; l’axe des x ne coupe pas cette zone (au-dessus)', () => {
  const r = regionTouchee(bords(['f', carre], ['g', (x) => x + 2], ['axe', () => 0]), [0.5, 1], fen)
  assert.ok(r.ok && proche(r.total, 4.5, 1e-12) && r.morceaux.length === 1, JSON.stringify(r))
})
test('zone coupée par l’axe : sous l’axe, entre x² − 4 et l’axe → 32/3 ; sans l’axe comme bord : entre x² − 4 et x − 2 → 9/2', () => {
  const f = (x: number) => x * x - 4
  const r = regionTouchee(bords(['f', f], ['axe', () => 0]), [0, -1], fen)
  assert.ok(r.ok && r.morceaux[0].haut === 'axe' && proche(r.total, 32 / 3, 1e-10), JSON.stringify(r))
  const s = regionTouchee(bords(['f', f], ['g', (x) => x - 2]), [0.5, -2], fen)
  // x² − 4 = x − 2 ⇔ x = −1 ou x = 2 : ∫_{−1}^{2} (x − 2 − x² + 4) dx = 9/2.
  assert.ok(s.ok && proche(s.total, 4.5, 1e-10), JSON.stringify(s))
})
test('zone non fermée : au-dessus de x² (rien au-dessus), entre x² et l’axe à gauche (touche le bord), sur une courbe', () => {
  const b = bords(['f', carre], ['g', (x) => 2 - x], ['axe', () => 0])
  const r1 = regionTouchee(b, [0, 5], fen)
  assert.ok(!r1.ok && r1.raison === 'ouverte')
  const r2 = regionTouchee(b, [-1, 0.5], fen)
  assert.ok(!r2.ok && r2.raison === 'ouverte' && /pas fermée dans la fenêtre/.test(r2.erreur))
  const r3 = regionTouchee(b, [3, -0.5], fen)
  assert.ok(!r3.ok && r3.raison === 'ouverte')
  const r4 = regionTouchee(b, [0.5, 0.25], fen)
  assert.ok(!r4.ok && r4.raison === 'courbe')
  // Asymptote : sous 1/x, au-dessus de l'axe, à droite → ne se referme pas.
  const r5 = regionTouchee(bords(['f', (x) => 1 / x], ['axe', () => 0]), [1, 0.5], fen)
  assert.ok(!r5.ok)
})
test('zone : fermée par trois courbes qui se croisent deux à deux (triangle de droites)', () => {
  // y = x, y = −x + 4, y = 1 : triangle de sommets (1 ; 1), (3 ; 1), (2 ; 2) → aire 1.
  const r = regionTouchee(bords(['f', (x) => x], ['g', (x) => -x + 4], ['h', () => 1]), [2, 1.5], fen)
  assert.ok(r.ok && proche(r.total, 1, 1e-10) && r.morceaux.length === 2 && r.latexTotal === '= 1', JSON.stringify(r))
})

// ---------- éléments de la page ----------

const f = courbe('cf', 'f', 'x^2')
const g = courbe('cg', 'g', 'x+2')
const entre: Aire = { genre: 'aire', id: 'a1', courbe: 'cf', courbe2: 'cg', mode: 'entre', a: -1, b: 2, integrale: false, couleur: COULEURS_AIRES[1].fond, rang: 1 }
test('resoudreAire (entre) : 9/2, étiquette A₁, décomposition, texte des notes, contour', () => {
  const r = resoudreAire(entre, [f, g, entre], page)
  assert.ok(r.ok)
  if (!r.ok) return
  assert.equal(latexEtiquette(r, false), 'A_{1} = \\frac{9}{2} = 4{,}5')
  assert.equal(latexEtiquette(r, true), 'A_{1} = \\int_{-1}^{2} \\left(g(x) - f(x)\\right)\\,\\mathrm{d}x = \\frac{9}{2} = 4{,}5')
  assert.equal(r.texte, 'A₁ (entre f et g) : ∫ de −1 à 2 (g(x) − f(x)) dx = 9/2 = 4,5')
  assert.ok(r.contour.length > 100 && dansPolygone([0.5, 1], r.contour) && !dansPolygone([0.5, 3], r.contour))
})
test('resoudreAire : courbe retirée → message ; paramètre animé → valeur qui change', () => {
  const r = resoudreAire(entre, [f, entre], page)
  assert.ok(!r.ok && /retirée/.test(r.erreur))
  const fa = courbe('cf', 'f', 'a x^2', { params: { a: { v: 1, min: -5, max: 5, pas: 0.5 } } })
  const r1 = resoudreAire(entre, [fa, g, entre], page)
  const fa2 = { ...fa, params: { a: { v: 2, min: -5, max: 5, pas: 0.5 } } }
  const r2 = resoudreAire(entre, [fa2, g, entre], page)
  assert.ok(r1.ok && r2.ok && proche(r1.total, 4.5, 1e-9) && !proche(r1.total, r2.total, 1e-3))
})
test('resoudreAire (zone) : trois courbes, l’axe compte (d’office) ou non', () => {
  const h = courbe('ch', 'h', '2-x')
  const zone: Aire = { genre: 'aire', id: 'z', courbe: '', mode: 'zone', point: [0.5, 0.1], a: 0, b: 2, integrale: true, rang: 2, couleur: COULEURS_AIRES[2].fond }
  const r = resoudreAire(zone, [f, h, zone], page)
  assert.ok(r.ok && proche(r.total, 5 / 6, 1e-10), JSON.stringify(r))
  if (r.ok) assert.equal(latexEtiquette(r, true), 'A_{2} = \\int_{0}^{1} f(x)\\,\\mathrm{d}x + \\int_{1}^{2} h(x)\\,\\mathrm{d}x = \\frac{5}{6} \\approx 0{,}83')
  const sans = resoudreAire({ ...zone, axe: false }, [f, h, zone], page)
  assert.ok(!sans.ok && /pas fermée/.test(sans.erreur))
})
test('couleurs et numéros : première couleur libre (une aire d’avant compte orange), numéro suivant', () => {
  const ancienne: Aire = { genre: 'aire', id: 'v', courbe: 'cf', a: 0, b: 2, integrale: false }
  const els: ElementAnnotation[] = [f, g, ancienne]
  assert.equal(couleurAireLibre(els), COULEURS_AIRES[1].fond)
  assert.equal(couleurAireLibre([f]), COULEURS_AIRES[0].fond)
  assert.equal(rangAireLibre(els), 1)
  assert.equal(rangAireLibre([...els, entre]), 2)
})
test('ancienne aire (sans les champs du 03/12/2026) relue à l’identique : mêmes champs, même calcul (8/3)', () => {
  const ancienne = { genre: 'aire', id: 'v', courbe: 'cf', a: 0, b: 2, integrale: true }
  const brut = { v: 1, pages: [['b:p', [f, ancienne]]], blanches: { 'd:s:1': [page] }, vues: {}, fond: 'repere', maj: 1 }
  const lu = valider(JSON.parse(JSON.stringify(brut)))!
  const a = lu.pages[0][1][1] as Aire
  assert.deepEqual(a, ancienne)
  assert.equal(a.mode, undefined)
  const r = calculerAire(fn(f), a.a, a.b)
  assert.ok(r.ok && r.latexValeur === '= \\frac{8}{3} \\approx 2{,}67')
  // Nouveaux champs : gardés tels quels par la lecture tolérante.
  const brut2 = { ...brut, pages: [['b:p', [f, g, entre]]] }
  assert.deepEqual(valider(JSON.parse(JSON.stringify(brut2)))!.pages[0][1][2], entre)
})

// ---------- droites verticales et équations comme bords (07/12/2026) ----------

test('zone fermée par une droite verticale : y = x, x = 3 (équation) et l’axe, touchée en (2 ; 0,5) → 9/2', () => {
  // Signalé par le professeur le 07/12/2026 : « x = 3 » (une équation) était ignoré, la zone restait « ouverte ».
  const elements: ElementAnnotation[] = [
    courbe('cf', 'f', 'x'),
    courbe('cx', 'g', 'x = 3', { sorte: 'equation' }),
    { genre: 'aire', id: 'z', mode: 'zone', point: [2, 0.5], courbe: '', a: 0, b: 0, integrale: false } as Aire,
  ]
  const r = resoudreAire(elements[2] as Aire, elements, page)
  assert.ok(r.ok, r.ok ? '' : r.erreur)
  if (!r.ok) return
  assert.ok(proche(r.total, 4.5, 1e-10) && r.u === 0 && r.v === 3, JSON.stringify([r.total, r.u, r.v]))
  assert.equal(r.latexTotal, '= \\frac{9}{2} = 4{,}5')
  assert.match(r.texte, /g/)
})
test('zone sans l’axe, fermée par y = 0 tapé comme équation et x = 3 → 9/2 ; sans x = 3 → zone ouverte', () => {
  const avec = (extra: Courbe[]): ElementAnnotation[] => [
    courbe('cf', 'f', 'x'),
    ...extra,
    { genre: 'aire', id: 'z', mode: 'zone', point: [2, 0.5], axe: false, courbe: '', a: 0, b: 0, integrale: false } as Aire,
  ]
  const els = avec([courbe('cx', 'g', 'x = 3', { sorte: 'equation' }), courbe('cy', 'h', 'y = 0', { sorte: 'equation' })])
  const r = resoudreAire(els[els.length - 1] as Aire, els, page)
  assert.ok(r.ok && proche(r.total, 4.5, 1e-10), JSON.stringify(r))
  const sans = avec([courbe('cy', 'h', 'y = 0', { sorte: 'equation' })])
  assert.ok(!resoudreAire(sans[sans.length - 1] as Aire, sans, page).ok)
})
test('deux murs x = −1 et x = 2 sous x² + 1, au-dessus de l’axe → 6 ; un cercle n’est pas un bord', () => {
  const r = regionTouchee(bords(['p', (x) => x * x + 1], ['axe', () => 0]), [0, 0.5], fen, [
    { id: 'a', x: -1 },
    { id: 'b', x: 2 },
  ])
  assert.ok(r.ok && proche(r.total, 6, 1e-10) && r.de === -1 && r.a === 2, JSON.stringify(r))
  const els: ElementAnnotation[] = [
    courbe('cf', 'f', 'x'),
    courbe('cc', 'k', 'x^2 + y^2 = 9', { sorte: 'equation' }),
    { genre: 'aire', id: 'z', mode: 'zone', point: [2, 0.5], courbe: '', a: 0, b: 0, integrale: false } as Aire,
  ]
  assert.ok(!resoudreAire(els[2] as Aire, els, page).ok)
})
test('point touché sur la droite verticale → « Touchez l’intérieur d’une zone »', () => {
  const r = regionTouchee(bords(['f', (x) => x], ['axe', () => 0]), [3, 0.5], fen, [{ id: 'm', x: 3 }])
  assert.ok(!r.ok && r.raison === 'courbe')
})

console.log(`\n${n} tests réussis.`)
