// Tests des parties PURES des surfaces z = f(x ; y) du traceur 3D (08/12/2026) : lecture des saisies, maillage et trous, coupes
// et lignes de niveau, point et plan tangent, paramètres, conservation (une page sans surface relue et dessinée à l'identique).
// Relations F(x ; y ; z) = G(x ; y ; z) (08/12/2026) : lecture (plan et z = f(x ; y) comme avant), marching cubes, coupes et
// leurs équations, scène, conservation, notes.
// NON importé par l'application :
//   npx esbuild scripts/verif-projection/purs-surfaces.test.ts --bundle --platform=node --format=esm --loader:.css=empty --outfile=<tmp>/surfaces.mjs && node <tmp>/surfaces.mjs
import assert from 'node:assert/strict'
import { construireSolide, lireSaisieEspace, nouvelEspace, scene } from '../../src/lib/projection/espace'
import type { ContexteSaisie, Espace, Primitive } from '../../src/lib/projection/espace'
import {
  aimanterCoef,
  chainer,
  courbeCoupe,
  echelleZ,
  equationCoupe,
  estPremierDegre,
  facette,
  fonctionSurface,
  latexNb,
  latexSurface,
  lireIntervalle,
  lireSurface,
  ligneNiveau,
  maillage,
  niveauxReguliers,
  notesSurface,
  planTangent,
  polynomeDe,
  preparerSurfaces,
  surfacesAnimees,
  surfacesDe,
  tracerEncart,
  valeursSurface,
} from '../../src/lib/projection/surfaces'
import type { SurfaceEspace } from '../../src/lib/projection/surfaces'
import { coupeRelation, equationCoupeRelation, estPlanRelation, fonctionRelation, maillerRelation } from '../../src/lib/projection/surfacesImplicites'
import { arreterAnimation, basculerAnimation, valeursCourbe } from '../../src/lib/projection/traceurEnrichi'

let n = 0
function test(nom: string, f: () => void) {
  f()
  console.log(`ok ${++n} — ${nom}`)
}
const proche = (a: number, b: number, e = 1e-9) => Math.abs(a - b) < e
const ctx = (e: Partial<ContexteSaisie> = {}): ContexteSaisie => ({ points: [], vecteurs: [], pris: [], quatrieme: false, ...e })
const surf = (saisie: string, autres: Partial<SurfaceEspace> = {}): SurfaceEspace => ({ id: `s-${saisie}`, nom: 'f', saisie, teinte: 'vif', domaine: [-3, 3, -3, 3], ...autres })
const f = (saisie: string, valeurs: Record<string, number> = {}) => fonctionSurface({ saisie }, 'rad', valeurs)!
const CADRE = { x: 240, y: 64, w: 738, h: 540 }
/** LaTeX sans les accolades autour d'une lettre seule (« {x}^{2} » → « x^{2} »). */
const net = (t: string | null | undefined) => (t ?? '').replace(/\{([a-z])\}/g, '$1')

// ---------- lecture des saisies ----------

test('« z = x² − y² », « f(x ; y) = sin(x)·cos(y) », « f(x,y) = … » et l’expression seule : des surfaces', () => {
  const a = lireSaisieEspace('z = x² − y²', ctx())
  assert.ok(a.ok && a.sorte === 'surface' && a.nom === 'f' && a.saisie === 'x² - y²', JSON.stringify(a))
  assert.ok(a.ok && net(a.latex).includes('x^{2}') && a.latex.startsWith('f(x'))
  const b = lireSaisieEspace('f(x ; y) = sin(x)·cos(y)', ctx())
  assert.ok(b.ok && b.sorte === 'surface' && b.nom === 'f' && b.latex.includes('\\sin'), JSON.stringify(b))
  const c = lireSaisieEspace('g(x,y) = x*y', ctx())
  assert.ok(c.ok && c.sorte === 'surface' && c.nom === 'g')
  const d = lireSaisieEspace('x² + y²', ctx())
  assert.ok(d.ok && d.sorte === 'surface', JSON.stringify(d))
  // Nom libre : f pris → g.
  const e = lireSaisieEspace('z = x·y', ctx({ pris: ['f'] }))
  assert.ok(e.ok && e.sorte === 'surface' && e.nom === 'g')
  const pris = lireSaisieEspace('f(x ; y) = x·y', ctx({ pris: ['f'] }))
  assert.ok(!pris.ok && /déjà pris/.test(pris.erreur))
})

test('Paramètres : « z = a·x² + y² » → curseur a (y n’est pas un paramètre)', () => {
  const l = lireSaisieEspace('z = a·x² + y²', ctx())
  assert.ok(l.ok && l.sorte === 'surface' && l.params.join(',') === 'a', JSON.stringify(l))
  const l2 = lireSurface('z = a(x − h)² + k·y')
  assert.ok(l2.ok && l2.params.join(',') === 'a,h,k')
  // « z = a·x + y » : un paramètre → une surface (pas un plan à lettre inconnue).
  const l3 = lireSaisieEspace('z = a·x + y', ctx())
  assert.ok(l3.ok && l3.sorte === 'surface')
})

test('Saisies illisibles : message clair, rien n’est effacé ; « z = x + y » reste un plan comme avant', () => {
  for (const s of ['z = x² + * y', 'z = ', 'f(x ; y) = x = y']) {
    const l = lireSaisieEspace(s, ctx())
    assert.ok(!l.ok && l.erreur.length > 10, `${s} → ${JSON.stringify(l)}`)
  }
  // z des deux côtés (08/12/2026) : ce n'est plus une erreur, c'est une relation F(x ; y ; z) = G(x ; y ; z).
  const zz = lireSaisieEspace('z = 2z + x²', ctx())
  assert.ok(zz.ok && zz.sorte === 'relation', JSON.stringify(zz))
  assert.ok(estPremierDegre('x + y') && estPremierDegre('2x - 4y + 3') && !estPremierDegre('x² - y²') && !estPremierDegre('x·y'))
  const plan = lireSaisieEspace('z = x + y', ctx())
  assert.ok(plan.ok && plan.sorte === 'plan', JSON.stringify(plan))
  // 4e : le plan reste refusé comme avant ; une surface est acceptée.
  const p4 = lireSaisieEspace('z = x + y', ctx({ quatrieme: true }))
  assert.ok(!p4.ok && /plan ABC/.test(p4.erreur))
  // Les autres saisies sont lues comme avant.
  const pt = lireSaisieEspace('A(2 ; 1 ; 3)', ctx())
  assert.ok(pt.ok && pt.sorte === 'point')
  const inc = lireSaisieEspace('AB', ctx())
  assert.ok(!inc.ok)
})

test('Point sur une surface : « P(1 ; 2) sur f » ; hors domaine, non définie, sans « sur f »', () => {
  const s = surf('x² - y²')
  const p = lireSaisieEspace('P(1 ; 2) sur f', ctx(), [s])
  assert.ok(p.ok && p.sorte === 'pointSurface' && p.nom === 'P' && p.x === 1 && p.y === 2 && p.surface === 'f', JSON.stringify(p))
  const q = lireSaisieEspace('(0,5 ; −1) sur f', ctx(), [s])
  assert.ok(q.ok && q.sorte === 'pointSurface' && q.nom === 'A' && q.x === 0.5 && q.y === -1, JSON.stringify(q))
  const hors = lireSaisieEspace('P(9 ; 2) sur f', ctx(), [s])
  assert.ok(!hors.ok && /hors du domaine/.test(hors.erreur))
  const nd = lireSaisieEspace('P(2 ; 2) sur f', ctx(), [surf('sqrt(1 - x² - y²)')])
  assert.ok(!nd.ok && /pas définie/.test(nd.erreur))
  const inconnue = lireSaisieEspace('P(1 ; 2) sur g', ctx(), [s])
  assert.ok(!inconnue.ok && /n’existe pas/.test(inconnue.erreur))
  const sans = lireSaisieEspace('P(1 ; 2)', ctx(), [s])
  assert.ok(!sans.ok && /sur f/.test(sans.erreur), JSON.stringify(sans))
  assert.ok(lireIntervalle('−3 ; 3').ok && !lireIntervalle('3 ; −3').ok && !lireIntervalle('3').ok)
})

// ---------- maillage ----------

test('Maillage de la selle z = x² − y² : valeurs aux nœuds, rien de coupé (z de −9 à 9) ; axe des z réduit à l’échelle 1/3', () => {
  const m = maillage(f('x² - y²'), [-3, 3, -3, 3], 40)
  assert.equal(m.xs.length, 41)
  assert.ok(proche(m.z[0], 0) && proche(m.z[20 * 41 + 20], 0) && proche(m.z[40 * 41 + 20], 9))
  assert.ok(proche(m.zlo, -9) && proche(m.zhi, 9) && !m.coupee && m.trous === 0)
  let nb = 0
  let hauteurMax = 0
  for (let i = 0; i < 40; i++)
    for (let j = 0; j < 40; j++) {
      const p = facette(m, i, j)
      if (!p) continue
      nb++
      for (const q of p) {
        assert.ok(q.z >= m.zlo - 1e-9 && q.z <= m.zhi + 1e-9)
        hauteurMax = Math.max(hauteurMax, Math.abs(q.z))
      }
    }
  assert.equal(nb, 1600)
  assert.ok(proche(hauteurMax, 9, 1e-9))
  // Échelle des z : 1 pour sin(x)·cos(y) (z de −1 à 1), 1/3 pour la selle (18 de haut pour 6 de large), stable pour z = a·x² + y².
  const prep = (saisie: string, autres: Partial<SurfaceEspace> = {}) => preparerSurfaces([surf(saisie, autres)], 'rad', 0, 24)
  assert.equal(echelleZ(prep('x² - y²')), 1 / 3)
  assert.equal(echelleZ(prep('sin(x)cos(y)')), 1)
  const pa = (v: number) => echelleZ(prep('a·x² + y²', { params: { a: { v, min: -5, max: 5, pas: 0.5 } } }))
  assert.equal(pa(1), pa(-3))
  // z = sin(x)·cos(y) : rien de coupé, plage [−1 ; 1] à peu près.
  const m2 = maillage(f('sin(x)cos(y)'), [-3, 3, -3, 3], 40)
  assert.ok(!m2.coupee && m2.zmax <= 1 && m2.zmin >= -1 && m2.zmax > 0.9)
})

test('Trous : 1/(x² + y²) explose en 0 (trou, pas de facette géante) ; √(1 − x² − y²) n’existe que dans le disque', () => {
  const m = maillage(f('1/(x² + y²)'), [-3, 3, -3, 3], 40)
  assert.ok(m.trous >= 1 && m.zhi < 44)
  assert.equal(facette(m, 19, 19), null)
  assert.equal(facette(m, 20, 20), null)
  let geante = 0
  for (let i = 0; i < 40; i++)
    for (let j = 0; j < 40; j++) {
      const p = facette(m, i, j)
      if (p && Math.max(...p.map((q) => q.z)) - Math.min(...p.map((q) => q.z)) > 0.6 * (m.zhi - m.zlo)) geante++
    }
  assert.equal(geante, 0)
  const d = maillage(f('sqrt(1 - x² - y²)'), [-3, 3, -3, 3], 40)
  assert.ok(d.trous > 1200)
  assert.equal(facette(d, 0, 0), null)
  assert.ok(facette(d, 20, 20) !== null)
})

// ---------- coupes et lignes de niveau ----------

test('Coupes x = k et y = k exactes : z = −y² + 1 et z = x² − 1 pour la selle ; points sur la surface', () => {
  assert.equal(equationCoupe({ saisie: 'x² - y²' }, 'x', 1, 'rad'), 'z = -y^{2} + 1')
  assert.equal(equationCoupe({ saisie: 'x² - y²' }, 'y', 1, 'rad'), 'z = x^{2} - 1')
  assert.equal(equationCoupe({ saisie: 'a·x² + y²' }, 'y', 2, 'rad', { a: 0.5 }), 'z = 0{,}5x^{2} + 4')
  const sc = equationCoupe({ saisie: 'sin(x)cos(y)' }, 'x', 1, 'rad')!
  assert.ok(sc.includes('\\sin') && sc.includes('1') && sc.includes('\\cos'), sc)
  const g = f('x² - y²')
  const courbes = courbeCoupe(g, [-3, 3, -3, 3], 'y', 1, -3, 3)
  assert.ok(courbes.length >= 1)
  for (const pl of courbes) for (const p of pl) assert.ok(proche(p.y, 1) && proche(p.z, p.x * p.x - 1, 1e-9))
  assert.deepEqual(polynomeDe((t) => 3 * t * t - 2 * t + 0.5), [0.5, -2, 3, 0, 0])
  assert.equal(polynomeDe((t) => Math.sin(t)), null)
})

test('Ligne de niveau x² + y² = 4 : un cercle de rayon 2 (marching squares), relié en une boucle', () => {
  const g = f('x² + y²')
  const segs = ligneNiveau(g, [-3, 3, -3, 3], 4, 160)
  assert.ok(segs.length > 100)
  let ecart = 0
  for (const [p, q] of segs) for (const r of [p, q]) ecart = Math.max(ecart, Math.abs(Math.hypot(r[0], r[1]) - 2))
  assert.ok(ecart < 0.01, `écart ${ecart}`)
  const lignes = chainer(segs)
  assert.equal(lignes.length, 1)
  assert.equal(net(equationCoupe({ saisie: 'x² + y²' }, 'z', 4, 'rad')), 'x^{2} + y^{2} = 4')
  assert.deepEqual(niveauxReguliers(0, 4.5), [1, 2, 3, 4])
  assert.deepEqual(niveauxReguliers(-1, 1), [-0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75])
})

// ---------- point et plan tangent ----------

test('Point (1 ; 2) de la selle : z = −3 ; plan tangent z = 2x − 4y + 3', () => {
  const g = f('x² - y²')
  assert.equal(g(1, 2), -3)
  assert.equal(latexNb(g(1, 2)), '-3')
  const t = planTangent(g, 1, 2)!
  assert.ok(t.exacte && t.fx === 2 && t.fy === -4 && t.c === 3 && t.z0 === -3)
  assert.equal(t.latex, 'z = 2x - 4y + 3')
  // Sommet du paraboloïde : plan horizontal z = 0 ; aimantage des coefficients.
  assert.equal(planTangent(f('x² + y²'), 0, 0)!.latex, 'z = 0')
  assert.equal(aimanterCoef(0.4999999), 0.5)
  // Pas dérivable (pointe du cône) : pas de plan tangent.
  assert.equal(planTangent(f('sqrt(x² + y²)'), 0, 0), null)
  // Coefficients non reconnus : équation arrondie « ≈ ».
  const e = planTangent(f('e^(x·y)'), 0.3, 0.7)!
  assert.ok(!e.exacte && e.latex.startsWith('z \\approx'), e.latex)
  assert.ok(latexNb(Math.sqrt(2)) === '\\sqrt{2}' && latexNb(0.123456).startsWith('\\approx'))
})

// ---------- paramètres animés ----------

test('Paramètres : mêmes curseurs et animation que le traceur 2D (valeur partagée par les deux écrans)', () => {
  const s = surf('a·x² + y²', { params: { a: { v: 1, min: -2, max: 2, pas: 0.5 } }, animation: null })
  assert.deepEqual(valeursSurface(s), { a: 1 })
  const t0 = 1_000_000
  const anim = basculerAnimation(s, 'a', t0)
  assert.ok(anim.animation && anim.animation.nom === 'a' && anim.nom === 'f' && anim.domaine === s.domaine)
  assert.ok(surfacesAnimees([anim]) && !surfacesAnimees([s]))
  // Même instant → même valeur, quelle que soit la fenêtre.
  assert.equal(valeursSurface(anim, t0 + 750).a, valeursSurface({ ...anim }, t0 + 750).a)
  assert.ok(Math.abs(valeursSurface(anim, t0 + 750).a - 1) > 0.1)
  const arretee = arreterAnimation(anim, t0 + 750)
  assert.ok(arretee.animation === null && arretee.saisie === s.saisie)
  // La coupe et les points sont des objets à paramètres eux aussi.
  const coupe = { id: 'c', axe: 'x' as const, params: { k: { v: 0, min: -3, max: 3, pas: 0.1 } }, animation: null }
  const ca = basculerAnimation(coupe, 'k', t0)
  assert.ok(ca.axe === 'x' && valeursCourbe(ca, t0 + 1500)!.k > 0)
  // Le maillage suit la valeur animée.
  const p1 = preparerSurfaces([anim], 'rad', t0, 24)[0]
  const p2 = preparerSurfaces([anim], 'rad', t0 + 750, 24)[0]
  assert.ok(p1.m.z[0] !== p2.m.z[0])
})

// ---------- scène ----------

const espaceSurfaces = (surfaces: SurfaceEspace[]): Espace => ({ ...nouvelEspace('e'), surfaces })
const roles = (prims: Primitive[], pre: string) => prims.filter((p) => p.role.startsWith(pre))

test('Scène : facettes dans l’ordre du peintre, coloriées selon la hauteur ; axes en partie cachés par la selle', () => {
  const e = espaceSurfaces([surf('x² - y²')])
  const sc = scene(e, 'libre', { theta: 30, phi: 25, zoom: 1 }, CADRE)
  const fac = roles(sc.prims, 'surface-f')
  assert.ok(fac.length > 900)
  // Filet : ≈ 10 lignes de grille par direction, pas une par facette.
  const filet = roles(sc.prims, 'filet-f').length
  assert.ok(filet > 200 && filet < 1000, `${filet} morceaux de filet`)
  assert.equal(sc.prims[0].role, 'surface-f')
  const couleurs = new Set(fac.map((p) => (p.k === 'poly' ? p.fill : '')))
  assert.ok(couleurs.size > 100)
  const axes = sc.prims.filter((p) => p.k === 'seg' && p.role.startsWith('axe-'))
  assert.ok(axes.some((p) => p.k === 'seg' && p.cache) && axes.some((p) => p.k === 'seg' && !p.cache), 'axes : parties vues et cachées')
  // Axes des deux côtés de l'origine : graduation « −3 ».
  assert.ok(sc.prims.some((p) => p.k === 'txt' && p.texte === '−3'))
  assert.equal(sc.surfaces.length, 1)
  assert.equal(sc.echelleZ, 1 / 3)
  assert.ok(roles(sc.prims, 'sol').length === 0, 'pas de sol quadrillé avec une surface')
  // Vue de face (θ = 0, φ = 0) : y horizontal, z vertical — 9 en z mesure à l'écran autant que 3 en y.
  const face = scene(e, 'libre', { theta: 0, phi: 0, zoom: 1 }, CADRE)
  const o = face.ecran({ x: 0, y: 0, z: 0 })
  const [hz, hy] = [face.ecran({ x: 0, y: 0, z: 9 }), face.ecran({ x: 0, y: 3, z: 0 })]
  assert.ok(proche(Math.hypot(hz[0] - o[0], hz[1] - o[1]), Math.hypot(hy[0] - o[0], hy[1] - o[1]), 1e-6))
  // Cachée (œil) : plus rien.
  const cachee = scene(espaceSurfaces([surf('x² - y²', { cache: true })]), 'libre', { theta: 30, phi: 25, zoom: 1 }, CADRE)
  assert.equal(roles(cachee.prims, 'surface').length, 0)
})

test('Scène : coupe y = 1 (courbe épaisse, plan de coupe), lignes de niveau, point P et son plan tangent', () => {
  const s = surf('x² - y²', {
    coupe: { id: 'c', axe: 'y', params: { k: { v: 1, min: -3, max: 3, pas: 0.1 } }, animation: null },
    niveaux: true,
    points: [{ id: 'p', nom: 'P', params: { x: { v: 1, min: -3, max: 3, pas: 0.1 }, y: { v: 2, min: -3, max: 3, pas: 0.1 } }, animation: null, tangent: true }],
  })
  const sc = scene(espaceSurfaces([s]), 'cavaliere', { theta: 0, phi: 0, zoom: 1 }, CADRE)
  assert.ok(roles(sc.prims, 'coupe-f').length >= 1 && roles(sc.prims, 'plan-coupe-f').length === 1)
  assert.ok(roles(sc.prims, 'niveau-f').length > 20)
  assert.ok(roles(sc.prims, 'tangent-P').length === 1 && roles(sc.prims, 'point-P').length === 1 && roles(sc.prims, 'nom-P').length === 1)
  const sp = sc.surfaces[0]
  assert.equal(sp.coupe!.equation, 'z = x^{2} - 1')
  assert.equal(sp.points[0].z, -3)
  assert.equal(sp.points[0].tangent!.latex, 'z = 2x - 4y + 3')
  const notes = notesSurface(sp, (t) => t)
  assert.ok(notes.some((l) => l.includes('Coupe de f par y = 1')) && notes.some((l) => l.includes('plan tangent')))
  // Ligne de niveau (z = 2) de x² + y² dans l'encart : des segments sur le cercle de rayon √2.
  const bol = scene(espaceSurfaces([surf('x² + y²', { coupe: { id: 'c', axe: 'z', params: { k: { v: 2, min: 0, max: 3, pas: 0.5 } }, animation: null } })]), 'libre', { theta: 30, phi: 25, zoom: 1 }, CADRE)
  const cz = bol.surfaces[0].coupe!
  assert.ok(cz.segments2D.length > 100 && cz.courbes.length === 1 && net(cz.equation) === 'x^{2} + y^{2} = 2')
})

test('Plusieurs surfaces, points, droites, plans et solide cohabitent', () => {
  const e: Espace = {
    ...nouvelEspace('e'),
    objets: [
      { id: 'a', nom: 'A', sorte: 'point', def: { c: [1, 1, 3] }, couleur: '#1d52a8' },
      { id: 'pl', nom: 'pi1', sorte: 'plan', def: { eq: [0, 0, 1, 2] }, couleur: '#d9822b' },
      { id: 'd', nom: 'd', sorte: 'droite', def: { point: [0, 0, 0], dir: [1, 1, 1] }, couleur: '#33434f' },
    ],
    surfaces: [surf('x² - y²'), surf('sin(x)cos(y)', { id: 's2', nom: 'g', teinte: 'feu' })],
  }
  const sc = scene(e, 'libre', { theta: 30, phi: 25, zoom: 1 }, CADRE)
  assert.ok(roles(sc.prims, 'surface-f').length > 500 && roles(sc.prims, 'surface-g').length > 500)
  assert.ok(roles(sc.prims, 'plan-pl').length === 1 && roles(sc.prims, 'droite-d').length >= 1 && roles(sc.prims, 'point-A').length === 1)
  assert.equal(sc.surfaces.length, 2)
  const avecCube = scene({ ...e, solide: { sorte: 'cube', dims: [4] } }, 'cavaliere', { theta: 0, phi: 0, zoom: 1 }, CADRE)
  assert.ok(roles(avecCube.prims, 'arete-').length === 12)
  void construireSolide
})

// ---------- conservation ----------

test('Conservation : une page sans surface est relue et dessinée À L’IDENTIQUE ; lecture tolérante des surfaces abîmées', () => {
  const ancienne: Espace = {
    ...nouvelEspace('e'),
    objets: [{ id: 'a', nom: 'A', sorte: 'point', def: { c: [2, 1, 3] }, couleur: '#1d52a8' }],
    solide: { sorte: 'cube', dims: [4] },
    section: { noms: ['A', 'B', 'C'] },
  }
  const relue = JSON.parse(JSON.stringify(ancienne)) as Espace
  assert.ok(!('surfaces' in relue))
  for (const mode of ['cavaliere', 'libre', 'face', 'dessus', 'cote'] as const) {
    const vue = { theta: 30, phi: 20, zoom: 1 }
    const a = scene(ancienne, mode, vue, { x: 240, y: 64, w: 1040, h: 540 })
    const b = scene(relue, mode, vue, { x: 240, y: 64, w: 1040, h: 540 })
    const c = scene({ ...ancienne, surfaces: [] }, mode, vue, { x: 240, y: 64, w: 1040, h: 540 })
    assert.deepEqual(b.prims, a.prims)
    assert.deepEqual(c.prims, a.prims)
    assert.equal(a.surfaces.length, 0)
  }
  assert.deepEqual(surfacesDe(relue), [])
  // Abîmées : ignorées, jamais une erreur ; valeurs réparées (domaine, teinte, paramètres).
  const lu = surfacesDe({
    surfaces: [
      null,
      42,
      { id: 1, nom: 'f', saisie: 'x' },
      { id: 's', nom: 'f', saisie: 'x² - y²', teinte: 'arc-en-ciel', domaine: [3, -3, 0, 1], params: { a: { v: 1, min: 2, max: 1, pas: 1 }, b: { v: 1, min: -5, max: 5, pas: 0.5 } }, animation: { nom: 'a', debut: 3 }, coupe: { axe: 'w' }, points: [{ id: 'p', nom: 'P' }] },
    ],
  })
  assert.equal(lu.length, 1)
  assert.deepEqual(lu[0].domaine, [-3, 3, -3, 3])
  assert.equal(lu[0].teinte, 'vif')
  assert.deepEqual(Object.keys(lu[0].params!), ['b'])
  assert.equal(lu[0].animation, null)
  assert.equal(lu[0].coupe, undefined)
  assert.equal(lu[0].points, undefined)
  // Une page avec surface survit à l'aller-retour JSON (conservation, autre écran) : même dessin.
  const avec = espaceSurfaces([surf('x² - y²', { niveaux: true, coupe: { id: 'c', axe: 'x', params: { k: { v: 1, min: -3, max: 3, pas: 0.1 } }, animation: null } })])
  const vue = { theta: 30, phi: 25, zoom: 1 }
  assert.deepEqual(scene(JSON.parse(JSON.stringify(avec)), 'libre', vue, CADRE, { maintenant: 5 }).prims, scene(avec, 'libre', vue, CADRE, { maintenant: 5 }).prims)
  assert.ok(net(latexSurface({ nom: 'f', saisie: 'x² - y²' })).startsWith('f(x\\,;y) = x^{2}'))
})

// ---------- relations F(x ; y ; z) = G(x ; y ; z) (08/12/2026) ----------

const rel = (saisie: string, autres: Partial<SurfaceEspace> = {}): SurfaceEspace => ({ id: `r-${saisie}`, nom: 'S1', saisie, teinte: 'vif', domaine: [-4, 4, -4, 4], domaineZ: [-4, 4], relation: true, ...autres })
const BOITE: [number, number, number, number, number, number] = [-4, 4, -4, 4, -4, 4]
const F3 = (saisie: string, valeurs: Record<string, number> = {}) => fonctionRelation({ saisie }, 'rad', valeurs)!

test('Relations : cône, sphère, cylindre, ellipsoïde, hyperboloïde, paraboloïde « x = y² + z² » ; plan et z = f(x ; y) comme avant', () => {
  for (const t of ['z² = x² + y²', 'x² + y² + z² = 9', 'x² + y² = 4', 'x²/4 + y²/9 + z² = 1', 'z² − x² − y² = 1', 'x = y² + z²', 'y = x²']) {
    const l = lireSaisieEspace(t, ctx())
    assert.ok(l.ok && l.sorte === 'relation' && l.nom === 'S1' && l.latex.startsWith('S_{1} : '), `${t} → ${JSON.stringify(l)}`)
  }
  const sph = lireSaisieEspace('x² + y² + z² = 9', ctx())
  assert.ok(sph.ok && sph.sorte === 'relation' && sph.saisie === 'x² + y² + z² = 9' && net(sph.latex) === 'S_{1} : x^{2} + y^{2} + z^{2} = 9', JSON.stringify(sph))
  // Premier degré sans paramètre : un PLAN, comme avant (et refusé en 4e comme avant).
  const p = lireSaisieEspace('x + y + z = 3', ctx())
  assert.ok(p.ok && p.sorte === 'plan')
  const p4 = lireSaisieEspace('x + y + z = 3', ctx({ quatrieme: true }))
  assert.ok(!p4.ok && /En 4e/.test(p4.erreur))
  // « z = … » sans z à droite : surface-fonction (point, plan tangent) comme avant.
  const f1 = lireSaisieEspace('z = x² + y²', ctx())
  assert.ok(f1.ok && f1.sorte === 'surface')
  const z2 = lireSaisieEspace('z = x + y', ctx())
  assert.ok(z2.ok && z2.sorte === 'plan')
  // Droite paramétrique (« ; ») : inchangée.
  const d = lireSaisieEspace('(x ; y ; z) = (2 ; 1 ; 3) + k(1 ; 2 ; −1)', ctx())
  assert.ok(d.ok && d.sorte === 'droite')
  // Paramètres, nom donné, noms libres.
  const a = lireSaisieEspace('x² + y² = a·z²', ctx())
  assert.ok(a.ok && a.sorte === 'relation' && JSON.stringify(a.params) === '["a"]', JSON.stringify(a))
  const nomme = lireSaisieEspace('S : x² + y² + z² = 9', ctx())
  assert.ok(nomme.ok && nomme.nom === 'S')
  const deux = lireSaisieEspace('z² = x² + y²', ctx({ pris: ['S1'] }))
  assert.ok(deux.ok && deux.nom === 'S2')
  // Lecture tolérante : « − », espaces ; messages clairs, la saisie n'est pas touchée.
  for (const [t, motif] of [['x² + y² = ', /à droite/], ['= x² + y²', /à gauche/], ['x² + y = z = 1', /un seul « = »/], ['x² + * y = 4', /Exemple/], ['A² + x = 1', /pas connue/]] as const) {
    const l = lireSaisieEspace(t, ctx())
    assert.ok(!l.ok && motif.test(l.erreur), `${t} → ${JSON.stringify(l)}`)
  }
  // Point et plan tangent : seulement sur une surface-fonction.
  const pt = lireSaisieEspace('P(1 ; 2) sur S1', ctx(), [rel('x² + y² + z² = 9')])
  assert.ok(!pt.ok && /non disponibles|pas disponibles/.test(pt.erreur), JSON.stringify(pt))
})

test('Marching cubes : sphère x² + y² + z² = 9 (points à 3 près de 0,01, normales vers l’extérieur), cylindre, trous', () => {
  const m = maillerRelation(F3('x² + y² + z² = 9'), BOITE, 32)
  assert.ok(m.polys.length > 1500, `${m.polys.length} polygones`)
  let ecart = 0
  let dehors = 0
  for (const p of m.polys) {
    for (const q of p.pts) ecart = Math.max(ecart, Math.abs(Math.hypot(q.x, q.y, q.z) - 3))
    const c = p.pts[0]
    if (c.x * p.n.x + c.y * p.n.y + c.z * p.n.z > 0) dehors++
    assert.ok(p.pts.length >= 3 && p.pts.length <= 12)
  }
  assert.ok(ecart < 0.01, `écart ${ecart}`)
  assert.equal(dehors, m.polys.length)
  assert.ok(proche(m.zmin, -3, 0.01) && proche(m.zmax, 3, 0.01), `${m.zmin} ${m.zmax}`)
  // Plus léger pendant un geste.
  assert.ok(maillerRelation(F3('x² + y² + z² = 9'), BOITE, 16).polys.length < m.polys.length / 3)
  // Cylindre x² + y² = 4 : tous les points sur le cercle de rayon 2, sur toute la hauteur de la boîte.
  const cyl = maillerRelation(F3('x² + y² = 4'), BOITE, 24)
  assert.ok(cyl.polys.every((p) => p.pts.every((q) => Math.abs(Math.hypot(q.x, q.y) - 2) < 0.02)))
  assert.ok(proche(cyl.zmin, -4) && proche(cyl.zmax, 4))
  // Trous : √(x) = z n'existe que pour x ≥ 0 (aucun polygone de l'autre côté), jamais d'erreur ; ensemble vide : aucun polygone.
  const racine = maillerRelation(F3('√(x) = z'), BOITE, 20)
  assert.ok(racine.trous > 0 && racine.polys.every((p) => p.pts.every((q) => q.x >= -1e-9)))
  assert.equal(maillerRelation(F3('x² + y² + z² = -1'), BOITE, 16).polys.length, 0)
  assert.ok(estPlanRelation('x + 2y - z = 4') && !estPlanRelation('x² + y = 1'))
})

test('Coupes d’une relation : cône par z = 2 → cercle x² + y² = 4 (marching squares) ; équations simplifiées', () => {
  const c = coupeRelation(F3('z² = x² + y²'), BOITE, 'z', 2)
  assert.ok(c.courbes.length >= 1 && c.segs.length > 100)
  for (const l of c.courbes) for (const p of l) assert.ok(Math.abs(Math.hypot(p.x, p.y) - 2) < 0.01 && p.z === 2)
  const eq = (s: string, axe: 'x' | 'y' | 'z', k: number, v: Record<string, number> = {}) => equationCoupeRelation({ saisie: s }, axe, k, 'rad', v)
  assert.equal(eq('z² = x² + y²', 'z', 2), 'x^{2} + y^{2} = 4')
  assert.equal(eq('x² + y² + z² = 9', 'x', 1), 'y^{2} + z^{2} = 8')
  assert.equal(eq('x²/4 + y²/9 + z² = 1', 'z', 0), '\\frac{x^{2}}{4} + \\frac{y^{2}}{9} = 1')
  assert.equal(eq('z² - x² - y² = 1', 'y', 0), 'z^{2} - x^{2} = 1')
  assert.equal(eq('x = y² + z²', 'x', 2), 'y^{2} + z^{2} = 2')
  assert.equal(eq('2x² + 2y² = 8 + 0z', 'z', 1), 'x^{2} + y^{2} = 4')
  assert.equal(eq('x² + y² = a·z²', 'z', 1, { a: 2 }), 'x^{2} + y^{2} = 2')
  // Pas un polynôme : la relation avec k remplacé.
  assert.ok(/\\sin/.test(eq('sin(x) + y = z', 'x', 1) ?? ''))
  // Encart « à plat » : repère orthonormé, lettres du plan de coupe.
  const sp = preparerSurfaces([rel('z² = x² + y²', { coupe: { id: 'c', axe: 'z', params: { k: { v: 2, min: -4, max: 4, pas: 0.1 } }, animation: null } })], 'rad', 5)[0]
  assert.equal(sp.coupe?.equation, 'x^{2} + y^{2} = 4')
  assert.deepEqual(sp.coupe?.plat?.lettres, ['x', 'y'])
  const tr = tracerEncart(sp, { x: 0, y: 0, w: 200, h: 100 })!
  const rayons = tr.segs.flat().map(([u, v]) => Math.hypot(u - 100, v - 50))
  assert.ok(Math.max(...rayons) - Math.min(...rayons) < 0.5, 'le cercle reste un cercle dans l’encart')
})

test('Scène avec une relation : facettes coloriées (ordre du peintre), axes cachés en pointillé, filet, coupe ; paramètres animés', () => {
  const e = espaceSurfaces([rel('x² + y² + z² = 9', { coupe: { id: 'c', axe: 'z', params: { k: { v: 1, min: -4, max: 4, pas: 0.1 } }, animation: null } })])
  const vue = { theta: 30, phi: 25, zoom: 1 }
  const sc = scene(e, 'libre', vue, CADRE, { maintenant: 5 })
  const fac = sc.prims.filter((p) => p.k === 'poly' && p.role === 'surface-S1') as Extract<Primitive, { k: 'poly' }>[]
  assert.ok(fac.length > 1500, `${fac.length}`)
  assert.ok(new Set(fac.map((p) => p.fill)).size > 20, 'couleurs selon la hauteur')
  assert.ok(sc.prims.some((p) => p.k === 'seg' && p.role === 'filet-S1'), 'filet')
  assert.ok(sc.prims.some((p) => p.k === 'seg' && p.role.startsWith('axe-') && p.cache), 'axes en partie cachés par la sphère')
  assert.ok(sc.prims.some((p) => p.k === 'ligne' && p.role === 'coupe-S1') && sc.prims.some((p) => p.role === 'plan-coupe-S1'))
  assert.equal(sc.echelleZ, 1)
  // Maillage allégé (geste, animation) : moins de facettes, même cadrage.
  const leger = scene(e, 'libre', vue, CADRE, { maintenant: 5, maillageRelation: 16 })
  assert.ok(leger.prims.filter((p) => p.role === 'surface-S1').length < fac.length / 3)
  assert.deepEqual(leger.ecran({ x: 1, y: 2, z: 3 }), sc.ecran({ x: 1, y: 2, z: 3 }))
  // Paramètre animé : x² + y² = a·z² (a : curseur, valeur partagée par les deux écrans au même instant).
  const cone = rel('x² + y² = a·z²', { params: { a: { v: 1, min: 0.5, max: 2, pas: 0.1 } }, animation: null })
  const anime = basculerAnimation(cone, 'a', 1000)
  const v1 = valeursSurface(anime, 1500).a
  const v2 = valeursSurface(anime, 3000).a
  assert.ok(v1 !== v2)
  const s1 = scene(espaceSurfaces([anime]), 'libre', vue, CADRE, { maintenant: 1500, maillageRelation: 16 })
  const s2 = scene(espaceSurfaces([anime]), 'libre', vue, CADRE, { maintenant: 3000, maillageRelation: 16 })
  assert.notDeepEqual(s1.prims.filter((p) => p.role === 'surface-S1'), s2.prims.filter((p) => p.role === 'surface-S1'))
  assert.ok(surfacesAnimees([anime]))
  // Avec une surface-fonction et un plan : tout cohabite.
  const mix = { ...espaceSurfaces([rel('x² + y² = 4'), surf('x² - y²')]), objets: [{ id: 'p', nom: 'pi1', sorte: 'plan', def: { eq: [0, 0, 1, 1] }, couleur: '#d9822b' }] } as Espace
  const sm = scene(mix, 'libre', vue, CADRE, { maintenant: 5 })
  assert.ok(sm.prims.some((p) => p.role === 'surface-S1') && sm.prims.some((p) => p.role === 'surface-f') && sm.prims.some((p) => p.role === 'plan-p'))
})

test('Conservation et notes : relation relue à l’identique (JSON), lecture tolérante ; notes du PowerPoint', () => {
  const avec = espaceSurfaces([rel('z² = x² + y²', { coupe: { id: 'c', axe: 'z', params: { k: { v: 2, min: -4, max: 4, pas: 0.1 } }, animation: null } })])
  const vue = { theta: 40, phi: 20, zoom: 1 }
  assert.deepEqual(scene(JSON.parse(JSON.stringify(avec)), 'libre', vue, CADRE, { maintenant: 5 }).prims, scene(avec, 'libre', vue, CADRE, { maintenant: 5 }).prims)
  const lu = surfacesDe({ surfaces: [{ id: 'r', nom: 'S1', saisie: 'x² + y² + z² = 9', relation: true, domaine: 'abîmé', domaineZ: [3, -3], niveaux: true, points: [{ id: 'p', nom: 'P', params: { x: { v: 1, min: -3, max: 3, pas: 0.1 }, y: { v: 1, min: -3, max: 3, pas: 0.1 } } }] }] })
  assert.equal(lu.length, 1)
  assert.equal(lu[0].relation, true)
  assert.deepEqual(lu[0].domaine, [-4, 4, -4, 4])
  assert.deepEqual(lu[0].domaineZ, [-4, 4])
  assert.equal(lu[0].niveaux, undefined)
  assert.equal(lu[0].points, undefined)
  // Une surface-fonction d'avant n'a ni `relation` ni `domaineZ` : relue exactement comme avant.
  const f0 = surfacesDe({ surfaces: [surf('x² - y²')] })[0]
  assert.ok(!('relation' in f0) && !('domaineZ' in f0))
  const sp = preparerSurfaces(surfacesDe(avec), 'rad', 5)[0]
  const notes = notesSurface(sp, (t) => t.replace(/\\,|\{|\}|\\left|\\right/g, '').replace(/\^2/g, '²'))
  assert.ok(/S_1 : z² = x² \+ y² dans \[−4 ; 4\] × \[−4 ; 4\] × \[−4 ; 4\]/.test(notes[0]), notes[0])
  assert.ok(/Coupe de S1 par z = 2 : x² \+ y² = 4/.test(notes[1]), notes[1])
  assert.ok(latexSurface(rel('x² + y² = 4')).startsWith('S_{1} : '))
})

console.log(`\n${n} tests réussis.`)
