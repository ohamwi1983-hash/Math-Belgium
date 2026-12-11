// Tests des parties PURES de l'aire EXACTE du traceur 2D (11/12/2026, `lib/projection/primitive.ts`) : primitive symbolique,
// valeur exacte F(b) − F(a), contrôle contre le calcul numérique, lignes « Montrer le calcul », aires entre courbes.
// NON importé par l'application :
//   npx esbuild scripts/verif-projection/purs-primitive.test.ts --bundle --platform=node --format=esm --loader:.css=empty --outfile=<tmp>/primitive.mjs && node <tmp>/primitive.mjs
import assert from 'node:assert/strict'
import { analyser } from '../../src/lib/projection/calculatrice'
import type { ModeAngle } from '../../src/lib/projection/calculatrice'
import { lireFonction } from '../../src/lib/projection/traceur'
import { borneExacte, calculSous, controleIntegrale, fermer, integrerExact, latexExact, latexPrimitive, latexValeurExacte, primitiveDe, valeurExacte } from '../../src/lib/projection/primitive'
import { calculerAire, calculerAireCourbe, latexIntegrande } from '../../src/lib/projection/traceurEnrichi'
import type { Aire } from '../../src/lib/projection/traceurEnrichi'
import { latexAvecCalcul, latexEtiquetteRepere, notesCalculAire, rangeesCalcul, resoudreAire, texteDeLatex } from '../../src/lib/projection/aireCourbes'
import type { Courbe, PageBlanche } from '../../src/lib/projection/annotations'

let n = 0
function test(nom: string, f: () => void) {
  f()
  console.log(`ok ${++n} — ${nom}`)
}
const page: PageBlanche = { id: 'p', fond: 'repere', ex: 1, ey: 1, angle: 'rad', marques: { zeros: false, extremums: false, intersections: false } }
const pageDeg: PageBlanche = { ...page, angle: 'deg' }
const courbe = (id: string, nom: string, saisie: string, extra: Partial<Courbe> = {}): Courbe => ({ genre: 'courbe', id, nom, saisie, couleur: '#1d52a8', epaisseur: 5, ...extra })
const arbre = (s: string) => analyser(s, { variable: true, parametres: true })
const fn = (s: string, angle: ModeAngle = 'rad') => {
  const l = lireFonction(s, angle)
  if (!l.ok) throw new Error(l.erreur)
  return l.f
}

/** Valeur exacte (LaTeX) de ∫ₐᵇ saisie, ou null. */
function exacte(s: string, a: number, b: number, angle: ModeAngle = 'rad'): string | null {
  const F = primitiveDe(arbre(s), angle)
  const r = F && integrerExact(F, fn(s, angle), a, b)
  return r ? r.latex : null
}

// ---------- primitives et valeurs exactes demandées ----------

test('x² sur [0 ; 1] = 1/3 ; 3x² − 2x + 1 sur [0 ; 2] = 6 (primitive x³ − x² + x)', () => {
  assert.equal(exacte('x^2', 0, 1), '\\frac{1}{3}')
  assert.equal(latexPrimitive(primitiveDe(arbre('3x^2 - 2x + 1'), 'rad')!), 'x^{3} - x^{2} + x')
  assert.equal(exacte('3x^2 - 2x + 1', 0, 2), '6')
})
test('(2x + 1)³ sur [0 ; 1] = 10, primitive (2x + 1)⁴ ⁄ 8 (forme gardée)', () => {
  assert.equal(latexPrimitive(primitiveDe(arbre('(2x+1)^3'), 'rad')!), '\\frac{\\left(2x + 1\\right)^{4}}{8}')
  assert.equal(exacte('(2x+1)^3', 0, 1), '10')
})
test('1/x sur [1 ; 2] = ln 2 ; sur [1 ; e] = 1 ; sur [2 ; 4] = ln 2 ; sur [2 ; 3] = ln(3/2) ; sur [−2 ; −1] = −ln 2 (ln|x|)', () => {
  assert.equal(exacte('1/x', 1, 2), '\\ln 2')
  assert.equal(exacte('1/x', 1, Math.E), '1')
  assert.equal(exacte('1/x', 2, 4), '\\ln 2')
  assert.equal(exacte('1/x', 2, 3), '\\ln\\left(\\frac{3}{2}\\right)')
  assert.equal(exacte('1/x', -2, -1), '-\\ln 2')
  const F = primitiveDe(arbre('1/x'), 'rad')!
  assert.ok(integrerExact(F, fn('1/x'), -2, -1)!.crochet.includes('\\ln\\left|x\\right|'))
  assert.equal(exacte('1/x', 1, 4), '2\\ln 2')
})
test('eˣ sur [0 ; 1] = e − 1 (ligne [eˣ]₀¹ = e¹ − e⁰ = e − 1) ; e^(2x) sur [0 ; 1] = (e² − 1)/2', () => {
  const F = primitiveDe(arbre('e^x'), 'rad')!
  const r = integrerExact(F, fn('e^x'), 0, 1)!
  assert.equal(r.latex, '\\mathrm{e} - 1')
  assert.equal(r.crochet, '\\left[\\mathrm{e}^{x}\\right]_{0}^{1} = \\mathrm{e}^{1} - \\mathrm{e}^{0} = \\mathrm{e} - 1')
  assert.equal(exacte('e^(2x)', 0, 1), '\\frac{\\mathrm{e}^{2} - 1}{2}')
  assert.equal(exacte('e^(-x)', 0, 1), '1 - \\mathrm{e}^{-1}')
})
test('sin sur [0 ; π] = 2 ; cos sur [0 ; π/2] = 1 ; sin(2x) sur [0 ; π/4] = 1/2 ; sin(πx) sur [0 ; 1/2] = 1/π', () => {
  assert.equal(exacte('sin(x)', 0, Math.PI), '2')
  assert.equal(exacte('cos(x)', 0, Math.PI / 2), '1')
  assert.equal(exacte('sin(2x)', 0, Math.PI / 4), '\\frac{1}{2}')
  assert.equal(exacte('sin(πx)', 0, 0.5), '\\frac{1}{\\pi}')
  assert.equal(exacte('cos(x)', 0, Math.PI / 3), '\\frac{\\sqrt{3}}{2}')
  assert.equal(exacte('sin(x)', 0, Math.PI / 4), '1 - \\frac{\\sqrt{2}}{2}')
})
test('√x sur [0 ; 4] = 16/3 (racine au bord, contrôle adaptatif) ; 1/√x sur [1 ; 4] = 2 ; x^(1/3) sur [0 ; 8] = 12', () => {
  assert.equal(exacte('√x', 0, 4), '\\frac{16}{3}')
  assert.equal(latexPrimitive(primitiveDe(arbre('√x'), 'rad')!), '\\frac{2x\\sqrt{x}}{3}')
  assert.equal(exacte('1/√x', 1, 4), '2')
  assert.equal(exacte('x^(1/3)', 0, 8), '12')
})
test('ln x sur [1 ; e] = 1 (primitive x ln x − x) ; ln(2x + 1) sur [0 ; 1] = (3 ln 3)/2 − 1', () => {
  assert.equal(latexPrimitive(primitiveDe(arbre('ln(x)'), 'rad')!), 'x\\ln x - x')
  assert.equal(exacte('ln(x)', 1, Math.E), '1')
  assert.equal(exacte('ln(2x+1)', 0, 1), '\\frac{3\\ln 3}{2} - 1')
})
test('u′·eᵘ, u′/u, u′·uⁿ, polynôme ⁄ x, produit développé', () => {
  assert.equal(exacte('x e^(x^2)', 0, 1), '\\frac{\\mathrm{e} - 1}{2}')
  assert.equal(exacte('2x/(x^2+1)', 0, 1), '\\ln 2')
  assert.equal(exacte('x(x^2+1)^3', 0, 1), '\\frac{15}{8}')
  assert.equal(exacte('(x^2+1)/x', 1, 2), '\\ln 2 + \\frac{3}{2}')
  assert.equal(latexPrimitive(primitiveDe(arbre('(x^2+1)/x'), 'rad')!), '\\frac{x^{2}}{2} + \\ln x')
  assert.equal(latexPrimitive(primitiveDe(arbre('x(x+1)'), 'rad')!), '\\frac{x^{3}}{3} + \\frac{x^{2}}{2}')
  assert.equal(exacte('1/x^2', 1, 2), '\\frac{1}{2}')
  assert.equal(exacte('1/(2x+1)', 0, 2), '\\frac{\\ln 5}{2}')
})
test('pas de primitive : x·eˣ (pas d’intégration par parties), x·sin x, tan, |x|, eˣ/x', () => {
  for (const s of ['x e^x', 'x sin(x)', 'tan(x)', '|x|', 'e^x/x', 'e^(x^2)', 'sin(x^2)']) assert.equal(primitiveDe(arbre(s), 'rad'), null, s)
})
test('refus : 1/(x − 1) sur [0 ; 2] et [0 ; 2,3] (discontinuité), ln sur [−1 ; 1] (ln d’un négatif), 1/x sur [−1 ; 2]', () => {
  assert.equal(exacte('1/(x-1)', 0, 2), null)
  assert.equal(exacte('1/(x-1)', 0, 2.3), null)
  assert.equal(exacte('ln(x)', -1, 1), null)
  assert.equal(exacte('1/x', -1, 2), null)
  // Le traceur garde alors sa valeur d'avant (ou son message).
  const r = calculerAire(fn('1/(x-1)'), 0, 2.3, { arbre: arbre('1/(x-1)'), angle: 'rad', integrande: '\\dfrac{1}{x-1}' })
  assert.ok(!r.ok || r.calcul === undefined)
})
test('curseur a = 0,5 dans a·x² sur [0 ; 1] = 1/6 ; valeur d’animation (0,437…) → pas d’exacte', () => {
  const c = courbe('c', 'f', 'a x^2', { params: { a: { v: 0.5, min: -5, max: 5, pas: 0.5 } } })
  const r = calculerAireCourbe(c, page, 0, 1)!
  assert.ok(r.ok && r.latexValeur === '= \\frac{1}{6} \\approx 0{,}17' && r.calcul?.length === 1, JSON.stringify(r))
  assert.ok(r.ok && r.calcul![0].startsWith('\\int_{0}^{1} 0{,}5{x}^{2}\\,\\mathrm{d}x = \\left[\\frac{x^{3}}{6}\\right]_{0}^{1}'), r.ok ? r.calcul![0] : '')
  assert.equal(fermer(arbre('a x^2'), { a: 0.4372193 }), null)
  const anim = calculerAireCourbe({ ...c, params: { a: { v: 0.4372193, min: -5, max: 5, pas: 0.5 } } }, page, 0, 1)!
  assert.ok(anim.ok && anim.calcul === undefined && anim.latexValeur.startsWith('\\approx'))
})
test('DEG : comportement d’avant (aucune primitive de sin / cos en degrés) ; polynôme en DEG : exact', () => {
  assert.equal(primitiveDe(arbre('sin(x)'), 'deg'), null)
  const avant = calculerAire(fn('sin(x)', 'deg'), 0, 90)
  const apres = calculerAireCourbe(courbe('c', 'f', 'sin(x)'), pageDeg, 0, 90)!
  assert.deepEqual(apres, avant)
  assert.equal(exacte('x^2', 0, 1, 'deg'), '\\frac{1}{3}')
})
test('aire coupée par l’axe : x³ − x sur [−1 ; 1] → intégrale 0 ; calcul : morceaux ±1/4, puis l’aire 1/2', () => {
  const c = courbe('c', 'f', 'x^3 - x')
  const r = calculerAireCourbe(c, page, -1, 1)!
  assert.ok(r.ok && r.signe === 'partie' && r.latexValeur === '= 0')
  if (!r.ok) return
  assert.equal(r.calcul!.length, 3)
  assert.ok(r.calcul![0].startsWith('\\int_{-1}^{0} \\left({x}^{3} - x\\right)\\,\\mathrm{d}x = ') && r.calcul![0].endsWith('= \\frac{1}{4}'), r.calcul![0])
  assert.ok(r.calcul![1].startsWith('\\int_{0}^{1} ') && r.calcul![1].endsWith('= -\\frac{1}{4}'), r.calcul![1])
  assert.equal(r.calcul![2], '\\text{Aire} = \\frac{1}{4} + \\left|-\\frac{1}{4}\\right| = \\frac{1}{2}')
  // Sans changement de signe : la ligne de l'intégrale entière.
  const s = calculerAireCourbe(courbe('c', 'f', 'x^2'), page, -1, 1)!
  assert.ok(s.ok && s.calcul?.length === 1 && s.calcul[0].endsWith('= \\frac{2}{3}'))
})
test('rangées alignées sur « = » : ∫ … = [F]ₐᵇ, puis = F(b) − F(a) = … ; « Aire = … = … » sur une rangée ; étiquette du tableau', () => {
  const l = '\\int_{0}^{1} {\\mathrm{e}}^{x}\\,\\mathrm{d}x = \\left[\\mathrm{e}^{x}\\right]_{0}^{1} = \\mathrm{e}^{1} - \\mathrm{e}^{0} = \\mathrm{e} - 1'
  assert.deepEqual(rangeesCalcul([l, '\\text{Aire} = \\frac{1}{4} + \\frac{1}{4} = \\frac{1}{2}']), [
    '\\textstyle \\int_{0}^{1} {\\mathrm{e}}^{x}\\,\\mathrm{d}x &\\textstyle = \\left[\\mathrm{e}^{x}\\right]_{0}^{1}',
    '&\\textstyle = \\mathrm{e}^{1} - \\mathrm{e}^{0} = \\mathrm{e} - 1',
    '\\textstyle \\text{Aire} &\\textstyle = \\frac{1}{4} + \\frac{1}{4} = \\frac{1}{2}',
  ])
  const e = latexAvecCalcul('\\text{Aire} = \\mathrm{e} - 1', [l])
  assert.equal(e.rangees.length, 3)
  assert.ok(e.tex.startsWith('\\begin{array}{l} \\text{Aire} = \\mathrm{e} - 1 \\\\ \\begin{aligned} '))
})
test('aire entre x² et x (1/6) ; entre eˣ et 1 sur [0 ; 1] (e − 2) ; entre sin et cos de π/4 à 5π/4 (2√2)', () => {
  const f = courbe('cf', 'f', 'x^2')
  const g = courbe('cg', 'g', 'x')
  const a: Aire = { genre: 'aire', id: 'a', mode: 'entre', courbe: 'cf', courbe2: 'cg', a: 0, b: 1, integrale: false, rang: 1, calcul: true }
  const r = resoudreAire(a, [f, g, a], page)
  assert.ok(r.ok && r.latexTotal === '= \\frac{1}{6} \\approx 0{,}17' && r.calcul?.length === 1, JSON.stringify(r.ok && r.calcul))
  if (r.ok) assert.equal(r.calcul![0], '\\int_{0}^{1} \\left(g(x) - f(x)\\right)\\,\\mathrm{d}x = \\left[-\\frac{x^{3}}{3} + \\frac{x^{2}}{2}\\right]_{0}^{1} = \\left(-\\frac{1^{3}}{3} + \\frac{1^{2}}{2}\\right) - \\left(-\\frac{0^{3}}{3} + \\frac{0^{2}}{2}\\right) = \\frac{1}{6}')
  const e = courbe('ce', 'f', 'e^x')
  const u = courbe('cu', 'g', '1')
  const b: Aire = { ...a, courbe: 'ce', courbe2: 'cu' }
  const s = resoudreAire(b, [e, u, b], page)
  assert.ok(s.ok && s.latexTotal === '= \\mathrm{e} - 2 \\approx 0{,}72', JSON.stringify(s.ok && s.latexTotal))
  if (s.ok) {
    assert.ok(s.texte.endsWith('= e − 2 ≈ 0,72'), s.texte)
    const { lignes } = latexEtiquetteRepere(s, false, true)
    assert.equal(lignes.length, 4) // valeur, ∫ … = [F], = F(b) − F(a), = résultat (F(b) − F(a) long : résultat seul)
    assert.equal(latexEtiquetteRepere(s, false, false).lignes.length, 1)
  }
  const sc = resoudreAire({ ...a, courbe: 'cs', courbe2: 'cc', a: Math.PI / 4, b: (5 * Math.PI) / 4 }, [courbe('cs', 'f', 'sin(x)'), courbe('cc', 'g', 'cos(x)')], page)
  assert.ok(sc.ok && sc.latexTotal === '= 2\\sqrt{2} \\approx 2{,}83' && sc.calcul?.length === 1)
})
test('aire entre x² et x + 2 sur [−2 ; 2] : deux morceaux exacts, puis la somme A₁ = 11/6 + 9/2 = 19/3', () => {
  const f = courbe('cf', 'f', 'x^2')
  const g = courbe('cg', 'g', 'x+2')
  const a: Aire = { genre: 'aire', id: 'a', mode: 'entre', courbe: 'cf', courbe2: 'cg', a: -2, b: 2, integrale: false, rang: 1 }
  const r = resoudreAire(a, [f, g, a], page)
  assert.ok(r.ok && r.calcul?.length === 3)
  if (r.ok) assert.equal(r.calcul![2], 'A_{1} = \\frac{11}{6} + \\frac{9}{2} = \\frac{19}{3}')
})
test('zone touchée (x², 2 − x, l’axe) : 5/6 exact ; mur x = 3 : exact ; bord y = 2 (équation) : pas de calcul', () => {
  const f = courbe('cf', 'f', 'x^2')
  const h = courbe('ch', 'h', '2-x')
  const z: Aire = { genre: 'aire', id: 'z', courbe: '', mode: 'zone', point: [0.5, 0.1], a: 0, b: 2, integrale: false, rang: 2 }
  const r = resoudreAire(z, [f, h, z], page)
  assert.ok(r.ok && r.calcul?.length === 3 && r.calcul[2] === 'A_{2} = \\frac{1}{3} + \\frac{1}{2} = \\frac{5}{6}', JSON.stringify(r.ok && r.calcul))
  // Mur x = 3 (équation) : une simple borne, la valeur reste exacte (∫₀³ x dx = 9/2).
  const d = courbe('cd', 'd', 'x = 3', { sorte: 'equation' })
  const z2: Aire = { ...z, point: [2, 1] }
  const r2 = resoudreAire(z2, [courbe('cf', 'f', 'x'), d, z2], page)
  assert.ok(r2.ok && r2.calcul?.length === 1 && r2.latexTotal === '= \\frac{9}{2} = 4{,}5', JSON.stringify(r2.ok && r2.calcul))
  // Bord du haut qui est une équation (y = 2) : pas d'expression pour la primitive → valeurs d'avant, pas de calcul.
  const y2 = courbe('cy', 'd', 'y = 2', { sorte: 'equation' })
  const z3: Aire = { ...z, point: [0.5, 1], axe: false }
  const r3 = resoudreAire(z3, [f, y2, z3], page)
  assert.ok(r3.ok && r3.calcul === undefined, JSON.stringify(r3.ok && r3.latexTotal))
})

// ---------- bornes lues exactes ----------

test('bornes : 1/3, π/2, √2, ln 2, e, 0,25 relues exactes ; 0,333333333 et 1,2345678 non', () => {
  const l = (v: number) => {
    const e = borneExacte(v)
    return e ? latexExact(e) : null
  }
  assert.equal(l(1 / 3), '\\frac{1}{3}')
  assert.equal(l(Math.PI / 2), '\\frac{\\pi}{2}')
  assert.equal(l(Math.SQRT2), '\\sqrt{2}')
  assert.equal(l(Math.LN2), '\\ln 2')
  assert.equal(l(Math.E), '\\mathrm{e}')
  assert.equal(l(0.25), '\\frac{1}{4}')
  assert.equal(l(-1.5), '-\\frac{3}{2}')
  assert.equal(l(0.333333333), null)
  assert.equal(l(1.2345678), null)
  // Borne ln 2 : ∫₀^{ln 2} eˣ dx = 1.
  assert.equal(exacte('e^x', 0, Math.LN2), '1')
})

// ---------- affichage ----------

test('valeur affichée : « = 2 », « = 0,5 », « = 1/3 ≈ 0,33 », « = e − 1 ≈ 1,72 » ; comme avant pour les valeurs reconnues', () => {
  const v = (s: string, a: number, b: number) => calculerAireCourbe(courbe('c', 'f', s), page, a, b)!
  const val = (s: string, a: number, b: number) => {
    const r = v(s, a, b)
    return r.ok ? r.latexValeur : r.erreur
  }
  assert.equal(val('sin(x)', 0, Math.PI), '= 2')
  assert.equal(val('x', 0, 1), '= 0{,}5')
  assert.equal(val('x^2', 0, 1), '= \\frac{1}{3} \\approx 0{,}33')
  assert.equal(val('e^x', 0, 1), '= \\mathrm{e} - 1 \\approx 1{,}72')
  assert.equal(val('1/x', 1, 2), '= \\ln 2 \\approx 0{,}69')
  // Même écriture qu'avant pour une valeur que `reconnaitre` trouvait déjà (π, racines, fractions).
  for (const [s, a, b] of [
    ['x^2', 0, 1],
    ['1/(1+x^2)', 0, 1],
    ['cos(x)', 0, Math.PI / 4],
    ['x^3', 0, 2],
    ['2x+1', -1, 3],
  ] as [string, number, number][]) {
    const avant = calculerAire(fn(s), a, b)
    const apres = v(s, a, b)
    assert.ok(avant.ok && apres.ok)
    if (avant.ok && apres.ok && !avant.latexValeur.startsWith('\\approx')) assert.equal(apres.latexValeur, avant.latexValeur, s)
  }
  assert.equal(latexValeurExacte(borneExacte(1 / 61)!), '= \\frac{1}{61} \\approx 0{,}02')
})
test('« Montrer le calcul » : ligne complète ∫ … = [F(x)]ₐᵇ = F(b) − F(a) = … ; intégrande entre parenthèses si c’est une somme', () => {
  const r = calculerAireCourbe(courbe('c', 'f', 'e^x'), page, 0, 1)!
  assert.ok(r.ok && r.calcul?.length === 1)
  if (r.ok) assert.equal(r.calcul![0], '\\int_{0}^{1} {\\mathrm{e}}^{x}\\,\\mathrm{d}x = \\left[\\mathrm{e}^{x}\\right]_{0}^{1} = \\mathrm{e}^{1} - \\mathrm{e}^{0} = \\mathrm{e} - 1')
  assert.equal(latexIntegrande(courbe('c', 'f', 'x^2 + 1'), page), '\\left({x}^{2} + 1\\right)')
  assert.equal(latexIntegrande(courbe('c', 'f', 'f(x) = 3x'), page), '3x')
  // Sans primitive simple : pas de lignes, valeur d'avant.
  const s = calculerAireCourbe(courbe('c', 'f', 'x e^x'), page, 0, 1)!
  assert.deepEqual(s, calculerAire(fn('x e^x'), 0, 1))
})
test('texte des notes (PowerPoint, PDF) : valeur et calcul en clair ; ligne de calcul seulement si la case est cochée', () => {
  assert.equal(texteDeLatex('= \\frac{9}{2} = 4{,}5'), '= 9/2 = 4,5')
  assert.equal(texteDeLatex('\\int_{0}^{1} {\\mathrm{e}}^{x}\\,\\mathrm{d}x = \\left[\\mathrm{e}^{x}\\right]_{0}^{1} = \\mathrm{e}^{1} - \\mathrm{e}^{0} = \\mathrm{e} - 1'), '∫ de 0 à 1 eˣ dx = [eˣ] de 0 à 1 = e¹ − e⁰ = e − 1')
  assert.equal(texteDeLatex('= \\frac{\\mathrm{e}^{2} - 1}{2} \\approx 3{,}19'), '= (e² − 1)/2 ≈ 3,19')
  const c = courbe('c', 'f', 'e^x')
  const a: Aire = { genre: 'aire', id: 'a', courbe: 'c', a: 0, b: 1, integrale: false }
  const r = calculerAireCourbe(c, page, 0, 1)!
  assert.ok(r.ok && texteDeLatex(r.latexValeur) === '= e − 1 ≈ 1,72')
  assert.deepEqual(notesCalculAire(a, [c, a], page), [])
  assert.deepEqual(notesCalculAire({ ...a, calcul: true }, [c, a], page), ['Calcul : ∫ de 0 à 1 eˣ dx = [eˣ] de 0 à 1 = e¹ − e⁰ = e − 1'])
})
test('ancienne aire (sans le champ « calcul ») : relue à l’identique, case décochée', () => {
  const ancienne = JSON.parse('{"genre":"aire","id":"v","courbe":"c","a":0,"b":2,"integrale":false}') as Aire
  assert.equal(ancienne.calcul, undefined)
  assert.deepEqual(notesCalculAire(ancienne, [courbe('c', 'f', 'x^2'), ancienne], page), [])
})

// ---------- tirages aléatoires : exacte = numérique ----------

test('tirages aléatoires (400) : la valeur exacte, quand elle existe, égale l’intégrale numérique', () => {
  let graine = 12345
  const hasard = () => ((graine = (graine * 1103515245 + 12345) % 2147483648) / 2147483648)
  const entier = (a: number, b: number) => a + Math.floor(hasard() * (b - a + 1))
  const nz = () => {
    const k = entier(-4, 4)
    return k === 0 ? 1 : k
  }
  const lin = () => `(${nz()}x ${hasard() < 0.5 ? '+' : '-'} ${entier(0, 5)})`
  const modeles = [
    () => `${nz()}x^${entier(0, 5)} + ${entier(-5, 5)}x - ${entier(0, 3)}`,
    () => `${lin()}^${entier(1, 4)}`,
    () => `e^${lin()}`,
    () => `sin${lin()}`,
    () => `${nz()}cos${lin()}`,
    () => `1/${lin()}`,
    () => `√${lin()}`,
    () => `ln${lin()}`,
    () => `x e^(x^2) + ${nz()}`,
    () => `${lin()}(x - ${entier(0, 3)})`,
    () => `1/${lin()}^2`,
    () => `(x^2 + ${entier(1, 4)})/x`,
  ]
  let exactes = 0
  for (let i = 0; i < 400; i++) {
    const s = modeles[i % modeles.length]()
    const l = lireFonction(s, 'rad')
    if (!l.ok) continue
    const a = entier(-6, 6) / 2
    const b = a + entier(1, 8) / 2
    const F = primitiveDe(arbre(s), 'rad')
    assert.ok(F, `primitive attendue : ${s}`)
    const r = integrerExact(F!, l.f, a, b)
    if (!r) continue
    exactes++
    // Référence indépendante : Simpson très fin.
    const N = 200000
    const h = (b - a) / N
    let t = 0
    for (let k = 0; k <= N; k++) t += (k === 0 || k === N ? 1 : k % 2 ? 4 : 2) * l.f(a + k * h)
    const ref = (t * h) / 3
    assert.ok(Math.abs(valeurExacte(r.valeur) - ref) <= 1e-6 * Math.max(1, Math.abs(ref)), `${s} sur [${a} ; ${b}] : ${r.latex} = ${valeurExacte(r.valeur)} ≠ ${ref}`)
    assert.ok(controleIntegrale(l.f, a, b, r.num))
  }
  console.log(`    ${exactes} valeurs exactes sur 400 tirages`)
  assert.ok(exactes > 200)
})
test('contrôle : une valeur fausse (même de 10⁻⁶) est refusée', () => {
  assert.ok(controleIntegrale(fn('x^2'), 0, 1, 1 / 3))
  assert.ok(!controleIntegrale(fn('x^2'), 0, 1, 1 / 3 + 1e-6))
  assert.ok(!controleIntegrale(fn('1/(x-1)'), 0, 2.3, Math.log(1.3)))
})
test('mesure : calcul exact d’une aire en moins de 30 ms (non mémorisé)', () => {
  const t0 = performance.now()
  for (let i = 0; i < 20; i++) calculSous(arbre('e^x + x^2'), 'rad', fn('e^x + x^2'), 0, 1 + i / 2, '…')
  const ms = (performance.now() - t0) / 20
  console.log(`    ${ms.toFixed(2)} ms par aire`)
  assert.ok(ms < 30)
})

console.log(`\n${n} tests réussis.`)
