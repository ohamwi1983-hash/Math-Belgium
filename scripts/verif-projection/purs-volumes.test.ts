// Tests des parties PURES des volumes de révolution du traceur (03/12/2026, `lib/projection/volumes.ts`).
// NON importé par l'application :
//   npx esbuild scripts/verif-projection/purs-volumes.test.ts --bundle --platform=node --format=esm --loader:.css=empty --outfile=<tmp>/volumes.mjs && node <tmp>/volumes.mjs
import assert from 'node:assert/strict'
import {
  boiteSolide,
  calculerVolume,
  camera,
  contourRegion,
  hauteurReunie,
  latexValeurVolume,
  lignesVolume,
  projeter,
  regionDeAire,
  resoudreVolume,
  texteIntegrale,
  trancheEn,
  tournerPoint,
  volumeDifferenceAuCarre,
} from '../../src/lib/projection/volumes'
import type { Region } from '../../src/lib/projection/volumes'
import { BORD_AXE } from '../../src/lib/projection/aireCourbes'
import { angleRevolution, enRotation, rotationDe, validerVueRevolution } from '../../src/lib/projection/vueRevolution'
import type { Rotation } from '../../src/lib/projection/vueRevolution'
import type { Aire } from '../../src/lib/projection/traceurEnrichi'
import { valider } from '../../src/lib/projection/annotations'
import type { Courbe, ElementAnnotation, PageBlanche } from '../../src/lib/projection/annotations'

let n = 0
function test(nom: string, f: () => void) {
  f()
  console.log(`ok ${++n} — ${nom}`)
}
const proche = (a: number, b: number, e = 1e-9) => Math.abs(a - b) < e * Math.max(1, Math.abs(b))
const page: PageBlanche = { id: 'p', fond: 'repere', ex: 1, ey: 1, angle: 'rad', marques: { zeros: false, extremums: false, intersections: false } }
const courbe = (id: string, nom: string, saisie: string): Courbe => ({ genre: 'courbe', id, nom, saisie, couleur: '#1d52a8', epaisseur: 5 })
const sous = (c: Courbe, a: number, b: number, rotation?: Rotation): Aire => ({ genre: 'aire', id: `a-${c.id}`, courbe: c.id, a, b, integrale: false, ...(rotation ? { rotation } : {}) })
const entre = (f: Courbe, g: Courbe, a: number, b: number, rotation?: Rotation): Aire => ({ genre: 'aire', id: 'e', mode: 'entre', courbe: f.id, courbe2: g.id, a, b, integrale: false, couleur: '#8e6bd1', rang: 1, ...(rotation ? { rotation } : {}) })
const AX: Rotation = { axe: 'x' }
const AY: Rotation = { axe: 'y' }
const k = (v: number): Rotation => ({ axe: 'k', k: v })
/** Volume d'une aire de la page (résolu comme à l'écran). */
function volume(a: Aire, elements: ElementAnnotation[]) {
  const v = resoudreVolume(a, [...elements, a], page)
  assert.ok(v, 'rotation lue')
  if (!v.ok) assert.fail(v.erreur)
  return v
}
const region = (bandes: Region['bandes'], fonctions: Record<string, (x: number) => number>, noms: Record<string, string>): Region => ({
  bandes,
  fonctions: new Map([...Object.entries(fonctions), [BORD_AXE, () => 0]]),
  noms: { ...noms, [BORD_AXE]: '0' },
  u: bandes[0].u,
  v: bandes[bandes.length - 1].v,
})

// ---------- disques ----------

test('disques : y = √x sur [0 ; 4] autour de l’axe des x → 8π', () => {
  const f = courbe('f', 'f', 'sqrt(x)')
  const v = volume(sous(f, 0, 4, AX), [f])
  assert.equal(v.res.methode, 'disques')
  assert.ok(proche(v.res.total, 8 * Math.PI, 1e-10), `${v.res.total}`)
  assert.equal(v.res.latexTotal, '= 8\\pi \\approx 25{,}13')
  assert.equal(v.res.integrales[0], '\\pi \\int_{0}^{4} \\left[f(x)\\right]^{2}\\,\\mathrm{d}x')
  assert.equal(v.res.traverse, null)
})
test('disques : y = x sur [0 ; 3] → 9π (cône de rayon 3, πr²h/3)', () => {
  const f = courbe('f', 'f', 'x')
  const v = volume(sous(f, 0, 3, AX), [f])
  assert.ok(proche(v.res.total, 9 * Math.PI, 1e-12))
  assert.equal(v.res.latexTotal, '= 9\\pi \\approx 28{,}27')
  assert.equal(v.texte, 'V (rotation de l’aire sous f autour de l’axe des x, méthode des disques) : π ∫ de 0 à 3 [f(x)]² dx = 9π ≈ 28,27')
})
test('disques : partie sous l’axe (y = x sur [−3 ; 0]) → toujours 9π, rayon −f(x)', () => {
  const f = courbe('f', 'f', 'x')
  const v = volume(sous(f, -3, 0, AX), [f])
  assert.ok(proche(v.res.total, 9 * Math.PI, 1e-12))
  const t = trancheEn(v.res, v.region, AX, -1)!
  assert.equal(t.sorte, 'disque')
  assert.equal(t.lignes[1], '\\text{rayon } -f(x) = 1')
})
test('fraction de π : y = x² sur [0 ; 1] → π/5 ; boule de rayon 2 → 32π/3', () => {
  assert.equal(latexValeurVolume(Math.PI / 5), '= \\frac{\\pi}{5} \\approx 0{,}63')
  const b = courbe('b', 'f', 'sqrt(4-x^2)')
  const v = volume(sous(b, -2, 2, AX), [b])
  assert.ok(proche(v.res.total, (32 * Math.PI) / 3, 1e-9), `${v.res.total}`)
  assert.equal(v.res.latexTotal, '= \\frac{32\\pi}{3} \\approx 33{,}51')
  assert.equal(latexValeurVolume(Math.E), '\\approx 2{,}72')
})

// ---------- rondelles ----------

test('rondelles : y = 3 et y = x sur [0 ; 3] autour de l’axe des x → 18π (exemple du cours)', () => {
  const f = courbe('f', 'f', '3')
  const g = courbe('g', 'g', 'x')
  const a = entre(f, g, 0, 3, AX)
  const v = volume(a, [f, g])
  assert.equal(v.res.methode, 'rondelles')
  assert.ok(proche(v.res.total, 18 * Math.PI, 1e-12), `${v.res.total}`)
  assert.equal(v.res.latexTotal, '= 18\\pi \\approx 56{,}55')
  assert.equal(v.res.morceaux.length, 1)
  assert.equal(v.res.morceaux[0].ext, 'f')
  assert.equal(v.res.morceaux[0].int, 'g')
  assert.equal(v.res.integrales[0], '\\pi \\int_{0}^{3} \\left(\\left[f(x)\\right]^{2} - \\left[g(x)\\right]^{2}\\right)\\mathrm{d}x')
  assert.equal(v.texte, 'V₁ (rotation de A₁ autour de l’axe des x, méthode des rondelles) : π ∫ de 0 à 3 ([f(x)]² − [g(x)]²) dx = 18π ≈ 56,55')
  // Piège du cours : élever la différence au carré donne autre chose (9π).
  const faux = volumeDifferenceAuCarre(v.region, AX)
  assert.ok(proche(faux, 9 * Math.PI, 1e-12) && !proche(faux, v.res.total, 1e-3), `${faux}`)
  const t = trancheEn(v.res, v.region, AX, 1)!
  assert.equal(t.sorte, 'rondelle')
  assert.deepEqual(t.lignes, ['x = 1', '\\text{rayon extérieur } f(x) = 3', '\\text{rayon intérieur } g(x) = 1', '\\text{épaisseur } \\mathrm{d}x'])
})
test('croisement : y = x et y = 2 − x sur [0 ; 2] → découpé en 1, 2π + 2π = 4π', () => {
  const f = courbe('f', 'f', 'x')
  const g = courbe('g', 'g', '2-x')
  const v = volume(entre(f, g, 0, 2, AX), [f, g])
  assert.ok(proche(v.res.total, 4 * Math.PI, 1e-10), `${v.res.total}`)
  assert.deepEqual(v.res.croisements, [1])
  assert.equal(v.res.morceaux.length, 2)
  assert.equal(v.res.morceaux[0].ext, 'g')
  assert.equal(v.res.morceaux[1].ext, 'f')
  assert.ok(v.res.messages.some((m) => /En x = 1, le rayon extérieur et le rayon intérieur changent de courbe/.test(m)))
  assert.equal(v.res.integrales.length, 2)
  assert.deepEqual(lignesVolume(v, true).length, 3)
})

// ---------- autour de y = k ----------

test('y = k : aire sous y = x sur [0 ; 2] autour de y = 3 → π∫(9 − (3 − x)²) dx = 28π/3 (à la main : π(12 − 8/3))', () => {
  const f = courbe('f', 'f', 'x')
  const v = volume(sous(f, 0, 2, k(3)), [f])
  assert.equal(v.res.methode, 'rondelles')
  assert.ok(proche(v.res.total, (28 * Math.PI) / 3, 1e-10), `${v.res.total}`)
  assert.equal(v.res.latexTotal, '= \\frac{28\\pi}{3} \\approx 29{,}32')
  assert.equal(v.res.morceaux[0].ext, BORD_AXE)
  assert.equal(v.res.integrales[0], '\\pi \\int_{0}^{2} \\left(3^{2} - \\left[3 - f(x)\\right]^{2}\\right)\\mathrm{d}x')
  const t = trancheEn(v.res, v.region, k(3), 1)!
  assert.deepEqual(t.lignes.slice(1, 3), ['\\text{rayon extérieur } 3', '\\text{rayon intérieur } 3 - f(x) = 2'])
})
test('y = k : aire sous y = 2 sur [0 ; 1] autour de y = −1 → rondelles R = 3, r = 1 : 8π', () => {
  const f = courbe('f', 'f', '2')
  const v = volume(sous(f, 0, 1, k(-1)), [f])
  assert.ok(proche(v.res.total, 8 * Math.PI, 1e-12))
  assert.equal(v.res.integrales[0], '\\pi \\int_{0}^{1} \\left(\\left[f(x) + 1\\right]^{2} - 1^{2}\\right)\\mathrm{d}x')
})

// ---------- région qui traverse l'axe ----------

test('traverse l’axe des x : entre y = 2 et y = −1 sur [0 ; 1] → solide réel = disque de rayon 2 : 4π (pas 5π)', () => {
  const f = courbe('f', 'f', '2')
  const g = courbe('g', 'g', '-1')
  const v = volume(entre(f, g, 0, 1, AX), [f, g])
  assert.ok(proche(v.res.total, 4 * Math.PI, 1e-12), `${v.res.total}`)
  assert.deepEqual(v.res.traverse, [0, 1])
  assert.equal(v.res.methode, 'disques')
  assert.ok(v.res.messages[0].startsWith('La région traverse l’axe de rotation (l’axe des x) de x = 0 à x = 1'))
  assert.ok(/jamais la somme des deux/.test(v.res.messages[0]))
})
test('traverse y = 1 : aire sous y = 2 sur [0 ; 1] → disque de rayon 1 : π', () => {
  const f = courbe('f', 'f', '2')
  const v = volume(sous(f, 0, 1, k(1)), [f])
  assert.ok(proche(v.res.total, Math.PI, 1e-12))
  assert.ok(v.res.traverse)
})
test('traverse en partie : entre y = 3 et y = x − 2 sur [0 ; 4] autour de l’axe des x (coupures en 2 et là où les rayons s’égalent)', () => {
  const R = region([{ u: 0, v: 4, a: 'f', b: 'g' }], { f: () => 3, g: (x) => x - 2 }, { f: 'f', g: 'g' })
  const r = calculerVolume(R, AX)
  assert.ok(r.ok)
  if (!r.ok) return
  // De 0 à 2 : g sous l'axe (|g| ≤ 2 < 3) → disque de rayon 3 ; de 2 à 4 : rondelle 9 − (x − 2)².
  const attendu = Math.PI * 9 * 2 + Math.PI * (9 * 2 - 8 / 3)
  assert.ok(proche(r.total, attendu, 1e-10), `${r.total} / ${attendu}`)
  assert.deepEqual(r.traverse, [0, 2])
})

// ---------- cylindres (axe des y) ----------

test('cylindres : y = x² sur [0 ; 2] autour de l’axe des y → 8π', () => {
  const f = courbe('f', 'f', 'x^2')
  const v = volume(sous(f, 0, 2, AY), [f])
  assert.equal(v.res.methode, 'cylindres')
  assert.ok(proche(v.res.total, 8 * Math.PI, 1e-12))
  assert.equal(v.res.latexTotal, '= 8\\pi \\approx 25{,}13')
  assert.equal(v.res.integrales[0], '2\\pi \\int_{0}^{2} x\\,f(x)\\,\\mathrm{d}x')
  const t = trancheEn(v.res, v.region, AY, 1)!
  assert.equal(t.sorte, 'cylindre')
  assert.deepEqual(t.lignes, ['x = 1', '\\text{rayon } x = 1', '\\text{hauteur } f(x) = 1', '\\text{épaisseur } \\mathrm{d}x'])
})
test('cylindres : région à gauche (y = x² sur [−2 ; 0]) → 8π, rayon −x dit', () => {
  const f = courbe('f', 'f', 'x^2')
  const v = volume(sous(f, -2, 0, AY), [f])
  assert.ok(proche(v.res.total, 8 * Math.PI, 1e-12))
  assert.ok(v.res.morceaux[0].gauche)
  assert.equal(v.res.integrales[0], '2\\pi \\int_{-2}^{0} (-x)\\,f(x)\\,\\mathrm{d}x')
  assert.ok(v.res.messages.some((m) => /\|x\| = −x/.test(m)))
})
test('cylindres entre deux courbes : y = x et y = x² sur [0 ; 1] → 2π∫x(x − x²)dx = π/6', () => {
  const f = courbe('f', 'f', 'x')
  const g = courbe('g', 'g', 'x^2')
  const v = volume(entre(f, g, 0, 1, AY), [f, g])
  assert.ok(proche(v.res.total, Math.PI / 6, 1e-10))
  assert.equal(v.res.integrales[0], '2\\pi \\int_{0}^{1} x\\,\\left(f(x) - g(x)\\right)\\,\\mathrm{d}x')
})
test('traverse l’axe des y : y = x² sur [−2 ; 2] → solide réel 8π (pas 16π) ; y = 1 sur [−1 ; 2] → cylindre de rayon 2 : 4π', () => {
  const f = courbe('f', 'f', 'x^2')
  const v = volume(sous(f, -2, 2, AY), [f])
  assert.ok(proche(v.res.total, 8 * Math.PI, 1e-6), `${v.res.total}`)
  assert.deepEqual(v.res.traverse, [-2, 2])
  assert.equal(v.res.integrales.length, 0)
  assert.ok(v.res.messages[0].startsWith('La région traverse l’axe des y'))
  const c = courbe('c', 'f', '1')
  const w = volume(sous(c, -1, 2, AY), [c])
  assert.ok(proche(w.res.total, 4 * Math.PI, 1e-6), `${w.res.total}`)
  assert.equal(w.res.latexTotal, '= 4\\pi \\approx 12{,}57')
  assert.ok(proche(hauteurReunie(w.region, 0.5), 1) && proche(hauteurReunie(w.region, 1.5), 1))
})

// ---------- zone touchée (par morceaux, comme la décomposition de l'aire) ----------

test('zone x², 2 − x et l’axe autour de l’axe des x → π/5 + π/3 = 8π/15', () => {
  const f = courbe('f', 'f', 'x^2')
  const h = courbe('h', 'h', '2-x')
  const z: Aire = { genre: 'aire', id: 'z', mode: 'zone', courbe: '', a: 0, b: 2, point: [0.5, 0.1], integrale: false, rang: 2, rotation: AX }
  const v = volume(z, [f, h])
  assert.ok(proche(v.res.total, (8 * Math.PI) / 15, 1e-9), `${v.res.total}`)
  assert.equal(v.res.morceaux.length, 2)
  assert.equal(v.res.latexTotal, '= \\frac{8\\pi}{15} \\approx 1{,}68')
  assert.equal(v.latexNom, 'V_{2}')
})

// ---------- conservation : champs facultatifs ----------

test('ancienne aire (sans rotation) : aucun volume, relue à l’identique ; rotation et vue relues', () => {
  const f = courbe('f', 'f', 'x')
  const a = sous(f, 0, 2)
  assert.equal(resoudreVolume(a, [f, a], page), null)
  assert.equal(rotationDe(a), null)
  assert.deepEqual(rotationDe({ rotation: { axe: 'k', k: 2, integrale: true } }), { axe: 'k', k: 2, integrale: true })
  assert.equal(rotationDe({ rotation: { axe: 'k' } }), null)
  assert.equal(rotationDe({ rotation: { axe: 'z' } }), null)
  const d = valider({ v: 1, pages: [['b:p', [f, a, { ...a, id: 'r', rotation: AX }]]], blanches: { d1: [{ ...page, revolution: { aire: 'r', ouverte: true, theta: 10, phi: 200, zoom: 9, angle: 90, debut: 1000 } }, page] }, vues: {}, fond: 'repere', maj: 0 })!
  assert.deepEqual(d.pages[0][1][1], a)
  assert.deepEqual((d.pages[0][1][2] as Aire).rotation, AX)
  const r = d.blanches.d1[0].revolution!
  assert.equal(r.aire, 'r')
  assert.equal(r.phi, 89)
  assert.equal(r.zoom, 4)
  assert.equal(r.angle, 360, 'animation commencée il y a longtemps : solide complet, arrêtée')
  assert.equal(r.debut, undefined)
  assert.equal(d.blanches.d1[1].revolution, undefined)
  assert.equal(validerVueRevolution({ ouverte: true }), undefined)
})
test('animation : angle de 0 à 360° en 6 s puis arrêt', () => {
  assert.equal(angleRevolution({ angle: 0, debut: 1000 }, 4000), 180)
  assert.equal(angleRevolution({ angle: 0, debut: 1000 }, 99000), 360)
  assert.ok(enRotation({ angle: 0, debut: 1000 }, 4000))
  assert.ok(!enRotation({ angle: 0, debut: 1000 }, 99000))
  assert.ok(!enRotation({ angle: 90 }, 4000))
})

// ---------- géométrie du solide ----------

test('maillage : contour fermé, point tourné, boîte et caméra centrées', () => {
  const f = courbe('f', 'f', 'x')
  const r = regionDeAire(sous(f, 0, 3), [f], page)
  assert.ok(r.ok)
  if (!r.ok) return
  const c = contourRegion(r.region)
  assert.ok(c.length > 60)
  assert.deepEqual(c[0], [0, 0])
  assert.deepEqual(tournerPoint(AX, [2, 2], Math.PI / 2).map((v) => Math.round(v * 1e9) / 1e9 || 0), [2, 0, 2])
  assert.deepEqual(tournerPoint(AY, [2, 5], Math.PI).map((v) => Math.round(v * 1e9) / 1e9 || 0), [-2, 5, 0])
  assert.deepEqual(tournerPoint(k(3), [1, 1], Math.PI).map((v) => Math.round(v * 1e9) / 1e9 || 0), [1, 5, 0])
  const b = boiteSolide(c, AX)
  assert.deepEqual(b, { min: [0, -3, -3], max: [3, 3, 3] })
  const cam = camera(b, { theta: 0, phi: 0, zoom: 1 }, { x: 0, y: 0, w: 1000, h: 600 })
  const [sx, sy] = projeter(cam, [1.5, 0, 0])
  assert.ok(proche(sx, 500) && proche(sy, 300))
})
test('texte d’une intégrale : bornes fractionnaires, carrés', () => {
  assert.equal(texteIntegrale('\\pi \\int_{\\frac{1}{2}}^{3} \\left(\\left[f(x)\\right]^{2} - 1^{2}\\right)\\mathrm{d}x'), 'π ∫ de 1/2 à 3 ([f(x)]² − 1²) dx')
})

console.log(`\n${n} tests réussis.`)
