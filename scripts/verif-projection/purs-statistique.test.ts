// Tests des parties PURES du lot 2 du traceur 2D (11/12/2026, `lib/projection/statistique.ts`) : série collée d'un tableur, point
// moyen, moindres carrés, Mayer (n impair), r et son intensité, arrondis du cours, Φ, loi normale, loi binomiale (grands n
// compris), approximation normale, lecture tolérante, notes de l'export. NON importé par l'application :
//   npx esbuild scripts/verif-projection/purs-statistique.test.ts --bundle --platform=node --format=esm --loader:.css=empty --outfile=<tmp>/stat.mjs && node <tmp>/stat.mjs
import assert from 'node:assert/strict'
import {
  animationStat,
  aDesElementsStat,
  cadrageLoi,
  cadrageNuage,
  calculerLoi,
  calculerNuage,
  calculDe,
  classeR,
  correlation,
  densiteNormale,
  distributionBinomiale,
  equationDroite,
  erf,
  erfc,
  intensiteR,
  latexPoint,
  lireNombreCellule,
  lireSerie,
  loiLisible,
  mayer,
  moindresCarres,
  nombreProba,
  nombreR,
  nombreStat,
  notesStat,
  nuageLisible,
  parametreAjuste,
  parametresDepart,
  parametresSains,
  phi,
  pointsDe,
  probaBinomialeK,
  probaIntervalleNormale,
  regleEmpirique,
  statsSerie,
  valeursLoi,
} from '../../src/lib/projection/statistique'
import type { Couple, Loi, Nuage } from '../../src/lib/projection/statistique'
import { valider } from '../../src/lib/projection/annotations'
import type { ElementAnnotation } from '../../src/lib/projection/annotations'
import { basculerAnimation, PERIODE_ANIMATION } from '../../src/lib/projection/traceurEnrichi'

let n = 0
function test(nom: string, f: () => void) {
  f()
  console.log(`ok ${++n} — ${nom}`)
}
const proche = (a: number, b: number, e = 1e-9) => Math.abs(a - b) < e
const pts = (xs: number[], ys: number[]): Couple[] => xs.map((x, i) => [x, ys[i]])

// Séries du cours (5e 6h, « Statistique à deux variables »).
const SERIE_MAIN = pts([1, 2, 3, 4, 5], [2, 4, 5, 4, 5])
const ELEVES = pts([1, 2, 3, 4, 5, 6], [8, 9, 11, 12, 14, 15])
const VOITURES = pts([75, 90, 105, 120, 140, 160, 180, 200], [4.8, 5.2, 5.6, 6.0, 6.5, 7.1, 7.5, 8.2])
const VIE = pts([0, 2, 4, 6, 8, 10, 12, 14], [77.72, 78.08, 78.88, 79.38, 79.68, 80.18, 80.39, 80.59])
const MACHINE = pts([1, 2, 3, 4, 5, 6, 7], [0.8, 1.1, 1.4, 2.0, 2.3, 2.7, 3.0])
const BOISSONS = pts([8, 12, 15, 19, 22, 25, 28, 31], [21, 29, 27, 38, 36, 47, 45, 58])
const nuage = (points: Couple[], extra: Partial<Nuage> = {}): Nuage => ({ genre: 'nuage', id: 'n', points, ...extra })

// ---------- 1. série collée ----------

test('collage tableur : tabulations, virgule décimale, en-tête sauté', () => {
  const s = lireSerie('Puissance\tConsommation\n75\t4,8\n90\t5,2\n105\t5,6\n')
  assert.equal(s.entete, true)
  assert.deepEqual(s.points, [
    [75, 4.8],
    [90, 5.2],
    [105, 5.6],
  ])
  assert.deepEqual(s.ignorees, [])
})
test('collage : points-virgules (CSV belge), espaces des milliers, signe moins typographique', () => {
  const s = lireSerie('x;y\r\n1 200;−3,5\r\n2 400;-1,25')
  assert.deepEqual(s.points, [
    [1200, -3.5],
    [2400, -1.25],
  ])
})
test('collage : CSV anglais « 1.5,2.3 », virgule seule entre entiers, trois virgules à la belge, espaces', () => {
  assert.deepEqual(lireSerie('1.5,2.3\n2.5,3').points, [
    [1.5, 2.3],
    [2.5, 3],
  ])
  assert.deepEqual(lireSerie('1,8\n2,9').points, [
    [1, 8],
    [2, 9],
  ])
  assert.deepEqual(lireSerie('1,5,2,3').points, [[1.5, 2.3]])
  assert.deepEqual(lireSerie('1,5 2,3\n4 5').points, [
    [1.5, 2.3],
    [4, 5],
  ])
})
test('collage : tableau en lignes (une ligne des x, une des y, étiquettes en tête)', () => {
  const s = lireSerie('xᵢ\t1\t2\t3\t4\nyᵢ\t2\t4\t5\t4\n')
  assert.equal(s.enLignes, true)
  assert.deepEqual(s.points, pts([1, 2, 3, 4], [2, 4, 5, 4]))
})
test('collage : couples du cours « (1 ; 8), (2 ; 9), (3 ; 11) »', () => {
  assert.deepEqual(lireSerie('(1 ;8), (2 ; 9), (3 ; 11), (4 ; 12)').points, pts([1, 2, 3, 4], [8, 9, 11, 12]))
})
test('collage : ligne illisible signalée (numéro), jamais une erreur', () => {
  const s = lireSerie('1;2\nbonjour;3\n4;5;6\n7;8')
  assert.deepEqual(s.points, [
    [1, 2],
    [7, 8],
  ])
  assert.deepEqual(s.ignorees, [2, 3])
  assert.deepEqual(lireSerie('').points, [])
  assert.deepEqual(lireSerie(undefined as unknown as string).points, [])
})
test('cellule : « 1,5 », « 1/3 », « √2 », « x » refusé, vide', () => {
  assert.equal(lireNombreCellule('1,5'), 1.5)
  assert.ok(proche(lireNombreCellule('1/3')!, 1 / 3))
  assert.ok(proche(lireNombreCellule('√2')!, Math.SQRT2))
  assert.equal(lireNombreCellule('x'), null)
  assert.equal(lireNombreCellule('Puissance'), null)
  assert.equal(lireNombreCellule('  '), null)
  assert.equal(lireNombreCellule('1,2,3'), null)
  assert.ok(proche(lireNombreCellule('1/2,5')!, 0.4))
  assert.equal(lireNombreCellule('1,5;2'), null)
})

// ---------- 2. statistique à deux variables ----------

test('point moyen des six élèves : G(3,5 ; 11,5)', () => {
  const s = statsSerie(ELEVES)!
  assert.ok(proche(s.xb, 3.5) && proche(s.yb, 11.5))
  assert.equal(latexPoint('G', [s.xb, s.yb]), 'G(3{,}5\\,;11{,}5)')
})
test('moindres carrés, série « à la main » : y = 0,6x + 2,2 EXACT (cours)', () => {
  const d = moindresCarres(SERIE_MAIN)
  assert.ok(d.ok)
  assert.ok(proche(d.a, 0.6) && proche(d.b, 2.2))
  assert.equal(equationDroite(d.a, d.b).latex, 'y = 0{,}6x + 2{,}2')
  assert.equal(equationDroite(d.a, d.b).texte, 'y = 0,6x + 2,2')
})
test('r de la série « à la main » : 1,2 / √2,4 ≈ 0,77, corrélation positive moyenne (cours)', () => {
  const r = correlation(SERIE_MAIN)
  assert.ok(r.ok)
  assert.ok(proche(r.r, 1.2 / Math.sqrt(2.4), 1e-12))
  assert.equal(nombreR(r.r).latex, '0{,}77')
  assert.equal(nombreR(r.r).exact, false)
  assert.equal(intensiteR(r.r), 'corrélation positive moyenne')
})
test('moindres carrés, voitures : y ≈ 0,0267x + 2,79 (a ≈ 0,0267003, b ≈ 2,79134 : cours)', () => {
  const d = moindresCarres(VOITURES)
  assert.ok(d.ok)
  assert.ok(proche(d.a, 0.0267003, 5e-8) && proche(d.b, 2.79134, 5e-6))
  assert.equal(equationDroite(d.a, d.b).latex, 'y \\approx 0{,}0267x + 2{,}79')
  // Estimation (cours) : 110 ch → ≈ 5,73 L/100 km, calculée avec a et b NON arrondis.
  const r = calculerNuage(nuage(VOITURES, { moindresCarres: true, estimation: 110 }))
  assert.ok(r.estimation && proche(r.estimation.mc!, 0.0267003 * 110 + 2.79134, 1e-4))
  assert.equal(nombreStat(r.estimation.mc!).latex, '5{,}73')
})
test('Mayer, espérance de vie (n pair) : G₁(3 ; 78,515), G₂(11 ; 80,21), y ≈ 0,212x + 77,88 (cours)', () => {
  const m = mayer(VIE)
  assert.ok(m.ok)
  assert.deepEqual([m.n1, m.n2], [4, 4])
  assert.ok(proche(m.g1[0], 3) && proche(m.g1[1], 78.515) && proche(m.g2[0], 11) && proche(m.g2[1], 80.21))
  assert.ok(proche(m.a, 0.211875) && proche(m.b, 77.879375))
  assert.equal(equationDroite(m.a, m.b).latex, 'y \\approx 0{,}212x + 77{,}88')
  assert.equal(latexPoint('G_1', m.g1), 'G_1(3\\,;78{,}515)')
})
test('Mayer, machine (n = 7 impair) : premier groupe de 3, second de 4 → y = 0,4x + 0,3 ; passe par G(4 ; 1,9)', () => {
  const m = mayer(MACHINE)
  assert.ok(m.ok)
  assert.deepEqual([m.n1, m.n2], [3, 4])
  assert.ok(proche(m.g1[0], 2) && proche(m.g1[1], 1.1) && proche(m.g2[0], 5.5) && proche(m.g2[1], 2.5))
  assert.equal(equationDroite(m.a, m.b).latex, 'y = 0{,}4x + 0{,}3')
  const s = statsSerie(MACHINE)!
  assert.ok(proche(m.a * s.xb + m.b, s.yb))
})
test('Mayer : données dans le désordre triées selon x (vélo du cours : y = 1,8x + 1,4)', () => {
  const m = mayer(pts([1, 9, 3, 2, 7, 5], [3, 17, 7, 5, 14, 11]))
  assert.ok(m.ok)
  assert.equal(equationDroite(m.a, m.b).latex, 'y = 1{,}8x + 1{,}4')
})
test('r des boissons ≈ 0,96 (forte) ; seuils : 0,977 écrit 0,977 (pas « très forte ») ; ±1 parfaite ; nulle', () => {
  const r = correlation(BOISSONS)
  assert.ok(r.ok && nombreR(r.r).latex === '0{,}96' && classeR(r.r) === 'forte')
  assert.equal(nombreR(0.9771).latex, '0{,}977')
  assert.equal(nombreR(0.99996).latex, '0{,}99996')
  assert.equal(nombreR(-1).latex, '-1')
  assert.equal(intensiteR(0.2), 'corrélation nulle')
  assert.equal(intensiteR(-0.85), 'corrélation négative forte')
  const parfait = correlation(pts([1, 2, 3], [2, 4, 6]))
  assert.ok(parfait.ok && parfait.r === 1 && classeR(parfait.r) === 'parfaite')
})
test('cas limites : un point, tous les x égaux, tous les y égaux (messages, pas d’erreur)', () => {
  assert.equal(moindresCarres([[1, 2]]).ok, false)
  const v = moindresCarres(pts([2, 2, 2], [1, 2, 3]))
  assert.ok(!v.ok && /x sont égaux/.test(v.erreur))
  const h = correlation(pts([1, 2, 3], [5, 5, 5]))
  assert.ok(!h.ok && /y sont égaux/.test(h.erreur))
  const m = mayer(pts([2, 2, 2, 2], [1, 2, 3, 4]))
  assert.ok(!m.ok && /verticale/.test(m.erreur))
  const d = moindresCarres(pts([1, 2, 3], [5, 5, 5]))
  assert.ok(d.ok && equationDroite(d.a, d.b).latex === 'y = 5')
})
test('équation : a = 1, a = −1, b = 0, b négatif', () => {
  assert.equal(equationDroite(1, 2).latex, 'y = x + 2')
  assert.equal(equationDroite(-1, 0).latex, 'y = -x')
  assert.equal(equationDroite(2.5, -1.5).texte, 'y = 2,5x − 1,5')
  assert.equal(equationDroite(-0.3125, 103.25).latex, 'y = -0{,}3125x + 103{,}25')
})

// ---------- 3. loi normale ----------

test('erf / erfc : valeurs de référence (≤ 1e−12)', () => {
  assert.ok(proche(erf(1), 0.8427007929497149, 1e-14))
  assert.ok(proche(erf(0.5), 0.5204998778130465, 1e-14))
  assert.ok(proche(erf(2.9), 0.9999589021219005, 1e-14))
  assert.ok(proche(erfc(3), 2.209049699858544e-5, 1e-17))
  assert.ok(proche(erfc(5), 1.5374597944280349e-12, 1e-22))
  assert.ok(proche(erf(-1), -0.8427007929497149, 1e-14))
})
test('Φ(1,96) ≈ 0,975 ; Φ(1) = 0,8413 ; Φ(1,5) = 0,9332 ; Φ(−z) = 1 − Φ(z) ; précision ≥ 1e−7', () => {
  assert.ok(proche(phi(1.96), 0.9750021048517795, 1e-12))
  assert.ok(proche(phi(1), 0.8413447460685429, 1e-12))
  assert.equal(nombreProba(phi(1.5)).latex, '0{,}9332')
  for (const z of [0.1, 0.7, 1.23, 2.05, 3.49, 4.2]) assert.ok(proche(phi(-z), 1 - phi(z), 1e-14))
  assert.ok(proche(phi(-6), 9.865876450376946e-10, 1e-18))
  assert.equal(phi(0), 0.5)
})
test('P(μ − σ ≤ X ≤ μ + σ) ≈ 0,6827, 2σ ≈ 0,9545, 3σ ≈ 0,9973 (règle empirique), quels que soient μ et σ', () => {
  assert.ok(proche(probaIntervalleNormale(170, 8, 162, 178), 0.6826894921370859, 1e-12))
  assert.ok(proche(regleEmpirique(2), 0.9544997361036416, 1e-12))
  assert.ok(proche(regleEmpirique(3), 0.9973002039367398, 1e-12))
  const l: Loi = { genre: 'loi', id: 'l', loi: 'normale', params: parametresDepart('normale'), calcul: { type: 'entre', a: -1, b: 1 } }
  const r = calculerLoi(l)!
  assert.ok(r.ok)
  assert.equal(r.latexEvenement, 'P(-1 \\leq X \\leq 1)')
  assert.equal(r.latexP, '\\approx 0{,}6827')
  assert.equal(r.latexDetail, '\\Phi(1) - \\Phi(-1)')
})
test('𝒩(50 ; 10) : P(X ≤ 65) ≈ 0,9332, P(X ≥ 65) ≈ 0,0668 (cours) ; queues lointaines sans perte', () => {
  const l = (calcul: Loi['calcul']): Loi => ({ genre: 'loi', id: 'l', loi: 'normale', params: { 'μ': { v: 50, min: 20, max: 80, pas: 1 }, 'σ': { v: 10, min: 2, max: 30, pas: 1 } }, calcul })
  const g = calculerLoi(l({ type: 'gauche', a: 0, b: 65 }))!
  const d = calculerLoi(l({ type: 'droite', a: 65, b: 0 }))!
  assert.ok(g.ok && d.ok)
  assert.equal(g.texteP, '≈ 0,9332')
  assert.equal(d.texteP, '≈ 0,0668')
  assert.equal(g.latexDetail, '\\Phi(1{,}5)')
  assert.equal(d.latexDetail, '1 - \\Phi(1{,}5)')
  assert.ok(proche(probaIntervalleNormale(0, 1, 8, Infinity), 6.22096057427178e-16, 1e-25))
  const tres = calculerLoi(l({ type: 'droite', a: 100, b: 0 }))!
  assert.ok(tres.ok && /10\^\{-7\}/.test(tres.latexP))
})
test('densité : maximum 1/(σ√(2π)) en μ, aire totale 1 (Simpson)', () => {
  assert.ok(proche(densiteNormale(0, 0, 1), 1 / Math.sqrt(2 * Math.PI)))
  let s = 0
  const N = 2000
  for (let i = 0; i <= N; i++) {
    const x = -8 + (16 * i) / N
    s += (i === 0 || i === N ? 1 : i % 2 ? 4 : 2) * densiteNormale(x, 0, 1)
  }
  assert.ok(proche((s * 16) / N / 3, 1, 1e-9))
})

// ---------- 4. loi binomiale ----------

test('𝓑(10 ; 0,5) : P(X = 5) = 252/1024 ; somme des P = 1', () => {
  assert.ok(proche(probaBinomialeK(10, 0.5, 5), 252 / 1024, 1e-15))
  assert.ok(proche(distributionBinomiale(10, 0.5).reduce((a, b) => a + b, 0), 1, 1e-14))
  const l: Loi = { genre: 'loi', id: 'b', loi: 'binomiale', params: parametresDepart('binomiale'), calcul: { type: 'egal', a: 5, b: 0 } }
  const r = calculerLoi(l)!
  assert.ok(r.ok && proche(r.p, 0.24609375, 1e-15) && r.latexP === '\\approx 0{,}2461' && r.latexEvenement === 'P(X = 5)')
})
test('𝓑(5 ; 0,4) (cours) : P(X ≤ 2) = 0,68256, P(X = 4) = 0,0768 exacts à 4 décimales près ; E = 2', () => {
  const l: Loi = { genre: 'loi', id: 'b', loi: 'binomiale', params: { n: { v: 5, min: 1, max: 100, pas: 1 }, p: { v: 0.4, min: 0, max: 1, pas: 0.01 } }, calcul: { type: 'gauche', a: 0, b: 2 } }
  const r = calculerLoi(l)!
  assert.ok(r.ok && proche(r.p, 0.68256, 1e-14) && r.texteP === '≈ 0,6826')
  const q = calculerLoi({ ...l, calcul: { type: 'egal', a: 4, b: 0 } })!
  assert.ok(q.ok && q.texteP === '= 0,0768')
})
test('grands n : 𝓑(100 ; 0,5), 𝓑(10 000 ; 0,3), 𝓑(1 000 000 ; 0,5) — sommes = 1, P(X = 50) exact', () => {
  for (const [nn, p] of [
    [100, 0.5],
    [10000, 0.3],
    [1000, 0.02],
  ]) assert.ok(proche(distributionBinomiale(nn, p).reduce((a, b) => a + b, 0), 1, 1e-10), `somme ${nn}`)
  // C(100, 50) / 2¹⁰⁰ = 0,0795892373871787…
  assert.ok(proche(probaBinomialeK(100, 0.5, 50), 0.07958923738717877, 1e-16))
  // Loin du centre : pas de débordement (0 et non NaN).
  assert.ok(probaBinomialeK(10000, 0.3, 0) === 0 && probaBinomialeK(10000, 0.3, 9999) === 0)
  // C(10⁶ ; 5·10⁵) / 2^(10⁶) = 0,000797884361331750… (entiers exacts, Python).
  assert.ok(proche(probaBinomialeK(1000000, 0.5, 500000), 0.0007978843613317501, 1e-17))
  assert.equal(probaBinomialeK(10, 0, 0), 1)
  assert.equal(probaBinomialeK(10, 1, 10), 1)
  assert.equal(probaBinomialeK(10, 0.5, 11), 0)
})
test('approximation normale avec correction de continuité : 𝓑(100 ; 0,5), P(X ≤ 55) ≈ Φ(1,1) = 0,8643 (cours) ; conditions', () => {
  const l: Loi = { genre: 'loi', id: 'b', loi: 'binomiale', params: { n: { v: 100, min: 1, max: 100, pas: 1 }, p: { v: 0.5, min: 0, max: 1, pas: 0.01 } }, calcul: { type: 'gauche', a: 0, b: 55 }, normale: true }
  const r = calculerLoi(l)!
  assert.ok(r.ok && r.approximation)
  assert.equal(r.approximation.texte, '≈ 0,8643')
  assert.equal(r.approximation.conditions, true)
  assert.ok(Math.abs(r.p - 0.8644) < 1e-3, `exact ${r.p}`)
  const e = calculerLoi({ ...l, calcul: { type: 'egal', a: 50, b: 0 } })!
  assert.ok(e.ok && e.approximation && Math.abs(e.approximation.p - (phi(0.1) - phi(-0.1))) < 1e-12)
  const hors = calculerLoi({ ...l, params: { ...l.params, n: { v: 20, min: 1, max: 100, pas: 1 } } })!
  assert.ok(hors.ok && hors.approximation && hors.approximation.conditions === false)
})
test('k non entier refusé (message) ; a > b refusé ; calcul abîmé = aucun calcul', () => {
  const l: Loi = { genre: 'loi', id: 'b', loi: 'binomiale', params: parametresDepart('binomiale'), calcul: { type: 'egal', a: 2.5, b: 0 } }
  const r = calculerLoi(l)!
  assert.ok(!r.ok && /entier/.test(r.erreur))
  const s = calculerLoi({ ...l, calcul: { type: 'entre', a: 6, b: 2 } })!
  assert.ok(!s.ok)
  assert.equal(calculDe({ loi: 'normale', calcul: { type: 'egal', a: 1, b: 1 } }), null)
  assert.equal(calculDe({ loi: 'normale', calcul: { type: 'zz', a: 1 } as unknown as Loi['calcul'] }), null)
  assert.equal(calculerLoi({ ...l, calcul: null }), null)
})

// ---------- 5. paramètres, animation, cadrage ----------

test('paramètres : μ = 170 tapé (σ = 8) → curseur autour de 170, valeur sur un cran ; σ ; n et p bornés', () => {
  const m = parametreAjuste('μ', 170, { v: 0, min: -3, max: 3, pas: 0.1 }, 8)
  assert.ok(m.v === 170 && m.min < 170 && m.max > 170 && proche((170 - m.min) / m.pas, Math.round((170 - m.min) / m.pas), 1e-9))
  const s = parametreAjuste('σ', 8, { v: 1, min: 0.2, max: 3, pas: 0.1 }, 170)
  assert.ok(s.v === 8 && s.min > 0 && s.min < 8 && s.max >= 16)
  assert.equal(parametreAjuste('n', 250, parametresDepart('binomiale').n, 0).v, 100)
  assert.equal(parametreAjuste('p', 1.4, parametresDepart('binomiale').p, 0).v, 1)
  const sains = parametresSains({ genre: 'loi', id: 'x', loi: 'binomiale', params: { n: { v: 300, min: -4, max: 500, pas: 0.3 }, p: { v: 2, min: -1, max: 3, pas: 0.01 } } })
  assert.deepEqual(sains.n, { v: 100, min: 1, max: 100, pas: 1 })
  assert.ok(sains.p.min === 0 && sains.p.max === 1 && sains.p.v === 1)
})
test('animation de μ : donnée (debut), même valeur partout ; n animé arrondi à un entier ; animationStat', () => {
  const l: Loi = { genre: 'loi', id: 'l', loi: 'normale', params: parametresDepart('normale') }
  const t0 = 1_000_000
  const a = basculerAnimation(l, 'μ', t0)
  assert.ok(a.animation?.nom === 'μ')
  assert.equal(animationStat([a as unknown as ElementAnnotation]), true)
  assert.equal(animationStat([l as unknown as ElementAnnotation]), false)
  const v1 = valeursLoi(a, t0 + PERIODE_ANIMATION / 4)
  assert.ok(v1.loi === 'normale' && proche(v1.mu, 3, 1e-9))
  const b: Loi = basculerAnimation({ genre: 'loi', id: 'b', loi: 'binomiale', params: parametresDepart('binomiale') }, 'n', t0)
  const vb = valeursLoi(b, t0 + 1234)
  assert.ok(vb.loi === 'binomiale' && Number.isInteger(vb.n) && vb.n >= 1 && vb.n <= 100)
})
test('cadrage : nuage des élèves (0 compris en x, axe des notes « commence » à 6) ; cloche 𝒩(170 ; 8) entière', () => {
  const v = cadrageNuage(nuage(ELEVES))!
  const x0 = v.cx + ((370 - 640) / 40) * v.ex
  const yBas = v.cy - ((640 - 360) / 40) * v.ey
  assert.ok(x0 <= 0 && x0 > -1, `x0 ${x0}`)
  assert.ok(yBas > 6 && yBas < 8, `yBas ${yBas}`)
  const l: Loi = { genre: 'loi', id: 'l', loi: 'normale', params: { 'μ': { v: 170, min: 150, max: 190, pas: 1 }, 'σ': { v: 8, min: 2, max: 20, pas: 1 } } }
  const w = cadrageLoi(l)
  assert.ok(proche(w.cx + ((370 - 640) / 40) * w.ex, 138, 1e-9) && w.ey > 0 && w.ey < 0.01)
  const b = cadrageLoi({ genre: 'loi', id: 'b', loi: 'binomiale', params: { n: { v: 100, min: 1, max: 100, pas: 1 }, p: { v: 0.5, min: 0, max: 1, pas: 0.01 } } })
  assert.ok(b.cx > 40 && b.cx < 60)
})

// ---------- 6. lecture tolérante, notes ----------

test('lecture tolérante : couples abîmés écartés, éléments abîmés reconnus comme illisibles, valider garde tout', () => {
  assert.deepEqual(pointsDe({ points: [[1, 2], [3, 'x'], null, [NaN, 1], [4, 5, 6]] as unknown as Couple[] }), [
    [1, 2],
    [4, 5],
  ])
  assert.equal(nuageLisible({ genre: 'nuage', id: 'a' }), false)
  assert.equal(nuageLisible({ genre: 'nuage', id: 'a', points: [] }), true)
  assert.equal(loiLisible({ genre: 'loi', id: 'l', loi: 'normale', params: { 'μ': { v: 0, min: -1, max: 1, pas: 0.1 } } }), false)
  assert.equal(loiLisible({ genre: 'loi', id: 'l', loi: 'poisson', params: {} }), false)
  assert.equal(loiLisible({ genre: 'loi', id: 'l', loi: 'binomiale', params: parametresDepart('binomiale') }), true)
  const abimes = [{ genre: 'nuage', id: 'z', points: 'non' }, { genre: 'loi', id: 'y', loi: 'normale' }, { genre: 'loi', id: 'w', loi: 'binomiale', params: { n: 3 } }] as unknown as ElementAnnotation[]
  assert.equal(aDesElementsStat(abimes), false)
  assert.deepEqual(notesStat(abimes), [])
  const d = valider({ v: 1, pages: [['b:p', abimes]], blanches: {}, vues: {}, fond: 'repere' })
  assert.ok(d && d.pages[0][1].length === 3)
})
test('notes de l’export : nuage complet et deux lois', () => {
  const els = [
    nuage(SERIE_MAIN, { pointMoyen: true, moindresCarres: true, mayer: true, correlation: true, estimation: 6 }),
    { genre: 'loi', id: 'l', loi: 'normale', params: parametresDepart('normale'), calcul: { type: 'entre', a: -1, b: 1 }, reperes: true },
    { genre: 'loi', id: 'b', loi: 'binomiale', params: parametresDepart('binomiale'), calcul: { type: 'egal', a: 5, b: 0 }, normale: true },
  ] as unknown as ElementAnnotation[]
  const notes = notesStat(els)
  assert.equal(notes.length, 3)
  assert.match(notes[0], /^Nuage de 5 points ; point moyen G\(3 ; 4\) ; droite des moindres carrés y = 0,6x \+ 2,2 ; droite de Mayer y ≈ 0,667x \+ 2 \(G₁\(1,5 ; 3\), G₂ ≈ \(4 ; 4,67\)\) ; r ≈ 0,77 \(corrélation positive moyenne\) ; valeur estimée x = 6 : y = 5,8 \(moindres carrés\), x = 6 : y = 6 \(Mayer\)$/)
  assert.equal(notes[1], 'Loi normale N(0 ; 1) ; P(−1 ≤ X ≤ 1) ≈ 0,6827 ; repères μ ± σ (68,27 %), μ ± 2σ (95,45 %), μ ± 3σ (99,73 %)')
  assert.match(notes[2], /^Loi binomiale B\(10 ; 0,5\) ; P\(X = 5\) ≈ 0,2461 ; normale superposée N\(5 ; 1,58\), approximation avec correction de continuité ≈ 0,2482$/)
  assert.equal(aDesElementsStat(els), true)
})

console.log(`\n${n} tests réussis.`)
