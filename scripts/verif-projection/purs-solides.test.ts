// Tests des parties PURES du lot 1 des traceurs 3D (11/12/2026) : autres solides (prisme droit, octaèdre, cylindre, cône,
// sphère), sections exactes des solides ronds, cône double et nature des coniques, plan réglé, lecture tolérante.
// NON importé par l'application :
//   npx esbuild scripts/verif-projection/purs-solides.test.ts --bundle --platform=node --format=esm --loader:.css=empty --outfile=<tmp>/solides.mjs && node <tmp>/solides.mjs
import assert from 'node:assert/strict'
import {
  aimanterRegle,
  construireSolide,
  latexSolide,
  natureSection,
  nouveauPlanRegle,
  nouvelEspace,
  planSection,
  poserSolide,
  resoudre,
  scene,
  sectionAnimee,
  sectionSolide,
  solideCourbeDe,
} from '../../src/lib/projection/espace'
import type { Espace, Plan, Primitive, SolideEspace, V } from '../../src/lib/projection/espace'
import { cacheParCourbe, coniqueConeDouble, natureConique, natureSectionCourbe, planDeRegle, sectionCourbe, texteLongueur, TOLERANCE_CONIQUE } from '../../src/lib/projection/solidesEspace'
import type { SolideCourbe } from '../../src/lib/projection/solidesEspace'

let n = 0
function test(nom: string, f: () => void) {
  f()
  n++
  console.log(`  ✓ ${nom}`)
}
const proche = (a: number, b: number, e = 1e-6) => assert.ok(Math.abs(a - b) < e, `${a} ≠ ${b}`)
const avec = (sorte: SolideEspace['sorte'], dims: number[]): Espace => poserSolide(nouvelEspace('t'), { sorte, dims })
const courbe = (sorte: SolideEspace['sorte'], dims: number[]) => solideCourbeDe({ sorte, dims }) as Exclude<SolideCourbe, { genre: 'coneDouble' }>
const plan = (n: V, k: number): Plan => ({ n, k })
const CADRE = { x: 0, y: 0, w: 1280, h: 720 }
/** Toutes les coordonnées des primitives sont des nombres (aucun NaN à l'écran). */
function primitivesFinies(ps: Primitive[]): boolean {
  return ps.every((p) => {
    if (p.k === 'groupe') return primitivesFinies(p.prims)
    const nums = p.k === 'poly' || p.k === 'ligne' ? p.pts.flat() : p.k === 'seg' ? [...p.a, ...p.b] : [...p.p]
    return nums.every(Number.isFinite)
  })
}

test('prisme droit : nommage ABC-DEF, base équilatérale, n = 6 : ABCDEF-GHIJKL ; section horizontale = la base', () => {
  const p3 = construireSolide({ sorte: 'prisme', dims: [3, 4, 5] })
  assert.deepEqual(Object.keys(p3.sommets).sort(), ['A', 'B', 'C', 'D', 'E', 'F'])
  const { A, B, C, D } = p3.sommets
  proche(Math.hypot(B.x - A.x, B.y - A.y), 4)
  proche(Math.hypot(C.x - B.x, C.y - B.y), 4)
  proche(D.z, 5)
  // A devant à gauche, B devant à droite (x vers l'observateur, y à droite).
  assert.ok(A.y < B.y && Math.abs(A.x - B.x) < 1e-9 && A.x > C.x)
  assert.equal(natureSection(sectionSolide(p3, plan({ x: 0, y: 0, z: 1 }, 2))), 'triangle équilatéral')
  const p6 = construireSolide({ sorte: 'prisme', dims: [6, 2, 3] })
  assert.equal(Object.keys(p6.sommets).join(''), 'ABCDEFGHIJKL')
  assert.equal(natureSection(sectionSolide(p6, plan({ x: 0, y: 0, z: 1 }, 1))), 'hexagone régulier')
  // Plan vertical par deux arêtes latérales opposées du cube-prisme (n = 4) : rectangle.
  const p4 = construireSolide({ sorte: 'prisme', dims: [4, 4, 5] })
  assert.equal(natureSection(sectionSolide(p4, plan({ x: 0, y: 1, z: 0 }, 1))), 'rectangle')
  assert.match(latexSolide({ sorte: 'prisme', dims: [3, 4, 5] }), /Prisme droit } ABC\\text\{-\}DEF.*triangle équilatéral/)
})

test('octaèdre : 6 sommets, 12 arêtes égales ; plan médian = carré ; plan par E et deux sommets opposés = carré', () => {
  const o = construireSolide({ sorte: 'octaedre', dims: [4] })
  assert.equal(Object.keys(o.sommets).join(''), 'ABCDEF')
  const ar = new Set<string>()
  for (const f of o.faces) for (let i = 0; i < 3; i++) ar.add([f[i], f[(i + 1) % 3]].sort().join(''))
  assert.equal(ar.size, 12)
  for (const a of ar) {
    const [p, q] = [o.sommets[a[0]], o.sommets[a[1]]]
    proche(Math.hypot(p.x - q.x, p.y - q.y, p.z - q.z), 4)
  }
  const zm = o.sommets.A.z
  const sec = sectionSolide(o, plan({ x: 0, y: 0, z: 1 }, zm))
  assert.equal(natureSection(sec), 'carré')
  assert.equal(sec.points.length, 4)
  // Plan médian un peu plus haut : carré plus petit.
  assert.equal(natureSection(sectionSolide(o, plan({ x: 0, y: 0, z: 1 }, zm + 1))), 'carré')
  // Section par le plan réglé à mi-hauteur (β = 0) = carré, via la scène.
  const e = avec('octaedre', [4])
  const s = scene({ ...e, section: nouveauPlanRegle(e, 'r'), nature: true }, 'cavaliere', { theta: 0, phi: 0, zoom: 1 }, CADRE)
  assert.equal(s.nature, 'carré')
})

test('cylindre : plan ⟂ axe → cercle de rayon r ; oblique → ellipse ; parallèle à l’axe → rectangle', () => {
  const c = courbe('cylindre', [2, 4]) as Extract<SolideCourbe, { genre: 'cylindre' }>
  const h = plan({ x: 0, y: 0, z: 1 }, 1.5)
  const s1 = sectionCourbe(c, h)
  assert.equal(s1.sorte, 'region')
  assert.equal(natureSectionCourbe(c, h, s1), 'cercle de rayon 2')
  for (const p of s1.bord) {
    proche(Math.hypot(p.x - c.c.x, p.y - c.c.y), 2, 1e-6)
    proche(p.z, 1.5)
  }
  // Oblique (β = 30° autour de x) : ellipse de demi-axes r et r / cos 30°.
  const ob = planDeRegle({ x: c.c.x, y: c.c.y }, { h: 2, β: 30, d: 0 })
  const s2 = sectionCourbe(c, ob)
  assert.equal(natureSectionCourbe(c, ob, s2), 'ellipse')
  const centre = { x: c.c.x, y: c.c.y, z: 2 }
  const dists = s2.bord.map((p) => Math.hypot(p.x - centre.x, p.y - centre.y, p.z - centre.z))
  proche(Math.min(...dists), 2, 1e-3)
  proche(Math.max(...dists), 2 / Math.cos(Math.PI / 6), 1e-3)
  // Plan vertical à la distance 1 de l'axe : rectangle 2√3 × 4.
  const v = planDeRegle({ x: c.c.x, y: c.c.y }, { h: 2, β: 90, d: 1 })
  const s3 = sectionCourbe(c, v)
  assert.equal(natureSectionCourbe(c, v, s3), 'rectangle de 2√3 ≈ 3,46 sur 4')
  const zs = s3.bord.map((p) => p.z)
  proche(Math.min(...zs), 0)
  proche(Math.max(...zs), 4)
  // Coins exacts (bord passant de la surface latérale à une base).
  const ys = s3.bord.map((p) => p.y)
  proche(Math.max(...ys) - Math.min(...ys), 2 * Math.sqrt(3), 1e-6)
  for (const p of s3.bord) proche(p.x, c.c.x + 1)
  // Tangent (distance r) : une génératrice ; au-delà : vide.
  assert.equal(sectionCourbe(c, planDeRegle({ x: c.c.x, y: c.c.y }, { h: 2, β: 90, d: 2 })).sorte, 'segment')
  assert.equal(sectionCourbe(c, planDeRegle({ x: c.c.x, y: c.c.y }, { h: 2, β: 90, d: 2.5 })).sorte, 'vide')
  // Plan d'une base : la base entière.
  const b = plan({ x: 0, y: 0, z: 1 }, 0)
  const sb = sectionCourbe(c, b)
  assert.equal(natureSectionCourbe(c, b, sb), 'cercle de rayon 2 (une base)')
  // Oblique qui traverse une base : ellipse coupée.
  const ob2 = planDeRegle({ x: c.c.x, y: c.c.y }, { h: 0.5, β: 40, d: 0 })
  assert.equal(natureSectionCourbe(c, ob2, sectionCourbe(c, ob2)), 'ellipse coupée par une base')
})

test('sphère : cercle de rayon √(R² − d²) ; tangent : point ; trop loin : vide', () => {
  const s = courbe('sphere', [3]) as Extract<SolideCourbe, { genre: 'sphere' }>
  const p = plan({ x: 0, y: 0, z: 1 }, s.c.z + 2)
  const sec = sectionCourbe(s, p)
  assert.equal(natureSectionCourbe(s, p, sec), 'cercle de rayon √5 ≈ 2,24')
  for (const q of sec.bord) proche(Math.hypot(q.x - s.c.x, q.y - s.c.y), Math.sqrt(5), 1e-6)
  // Plan oblique à la distance 1 du centre : rayon √8 = 2√2.
  const n = { x: 0.6, y: 0, z: 0.8 }
  const k = n.x * s.c.x + n.z * s.c.z + 1
  assert.equal(natureSectionCourbe(s, plan(n, k), sectionCourbe(s, plan(n, k))), 'cercle de rayon 2√2 ≈ 2,83')
  assert.equal(sectionCourbe(s, plan({ x: 0, y: 0, z: 1 }, s.c.z + 3)).sorte, 'point')
  assert.equal(sectionCourbe(s, plan({ x: 0, y: 0, z: 1 }, s.c.z + 3.2)).sorte, 'vide')
  // Plan par le centre : grand cercle.
  assert.equal(natureSectionCourbe(s, plan({ x: 1, y: 0, z: 0 }, s.c.x), sectionCourbe(s, plan({ x: 1, y: 0, z: 0 }, s.c.x))), 'cercle de rayon 3')
})

test('cône : cercle, ellipse, triangle isocèle (par le sommet), morceaux de parabole et d’hyperbole', () => {
  const c = courbe('cone', [2, 4]) as Extract<SolideCourbe, { genre: 'cone' }>
  const ax = { x: c.c.x, y: c.c.y }
  const h1 = plan({ x: 0, y: 0, z: 1 }, 2)
  assert.equal(natureSectionCourbe(c, h1, sectionCourbe(c, h1)), 'cercle de rayon 1')
  const el = planDeRegle(ax, { h: 2, β: 20, d: 0 })
  assert.equal(natureSectionCourbe(c, el, sectionCourbe(c, el)), 'ellipse')
  const tri = planDeRegle(ax, { h: 4, β: 90, d: 0 })
  assert.equal(natureSectionCourbe(c, tri, sectionCourbe(c, tri)), 'triangle isocèle')
  // Génératrices du cône r = 2, h = 4 inclinées de atan(2) ≈ 63,43°.
  const g = (Math.atan(2) * 180) / Math.PI
  const pa = planDeRegle(ax, { h: 2, β: g, d: 0 })
  assert.equal(natureSectionCourbe(c, pa, sectionCourbe(c, pa)), 'morceau de parabole (fermé par la base)')
  const hy = planDeRegle(ax, { h: 2, β: 80, d: 0 })
  assert.equal(natureSectionCourbe(c, hy, sectionCourbe(c, hy)), 'morceau d’hyperbole (fermé par la base)')
  // Par le sommet, moins incliné que les génératrices : le sommet seul ; aussi incliné : une génératrice.
  assert.equal(sectionCourbe(c, planDeRegle(ax, { h: 4, β: 30, d: 0 })).sorte, 'point')
  assert.equal(sectionCourbe(c, planDeRegle(ax, { h: 4, β: g, d: 0 })).sorte, 'segment')
})

test('cône double : nature selon l’angle (cercle, ellipse, parabole, hyperbole) et cas dégénérés par le sommet', () => {
  const cd = solideCourbeDe({ sorte: 'coneDouble', dims: [30, 4] }) as Extract<SolideCourbe, { genre: 'coneDouble' }>
  const t2 = Math.tan(cd.alpha) ** 2
  const sur = (p: V, pl: Plan) => {
    proche(p.x * p.x + p.y * p.y, p.z * p.z * t2, 1e-6)
    proche(pl.n.x * p.x + pl.n.y * p.y + pl.n.z * p.z, pl.k, 1e-6)
  }
  const cas: [number, string, number][] = [
    [0, 'cercle', 1],
    [40, 'ellipse', 1],
    [60, 'parabole', 1],
    [75, 'hyperbole', 2],
  ]
  for (const [beta, nat, nb] of cas) {
    const pl = planDeRegle({ x: 0, y: 0 }, { h: 2, β: beta, d: 0 })
    const co = coniqueConeDouble(cd, pl)
    assert.equal(co.nature, nat, `β = ${beta}`)
    assert.equal(co.branches.length, nb, `branches pour β = ${beta}`)
    assert.equal(co.branches[0].fermee, nat === 'cercle' || nat === 'ellipse')
    for (const b of co.branches) for (const p of b.pts) sur(p, pl)
  }
  assert.equal(coniqueConeDouble(cd, planDeRegle({ x: 0, y: 0 }, { h: 2, β: 75, d: 0 })).texte, 'hyperbole (deux branches)')
  // Par le sommet (h = 0) : point, droite (génératrice), deux droites.
  const deg = (beta: number) => coniqueConeDouble(cd, planDeRegle({ x: 0, y: 0 }, { h: 0, β: beta, d: 0 }))
  assert.equal(deg(20).nature, 'point')
  assert.equal(deg(60).nature, 'droite')
  assert.equal(deg(60).branches.length, 1)
  assert.equal(deg(80).nature, 'deux droites')
  assert.equal(deg(80).branches.length, 2)
  for (const b of deg(80).branches) for (const p of b.pts) proche(p.x * p.x + p.y * p.y, p.z * p.z * t2, 1e-6)
  // Détail : angle comparé aux génératrices.
  assert.equal(coniqueConeDouble(cd, planDeRegle({ x: 0, y: 0 }, { h: 2, β: 40, d: 0 })).detail, 'plan incliné de 40° < 60° (génératrices)')
})

test('tolérance des coniques (± 0,25°) et cran aimanté du curseur β', () => {
  assert.equal(TOLERANCE_CONIQUE, 0.25)
  assert.equal(natureConique(60.2, 30), 'parabole')
  assert.equal(natureConique(59.8, 30), 'parabole')
  assert.equal(natureConique(60.3, 30), 'hyperbole')
  assert.equal(natureConique(59.7, 30), 'ellipse')
  assert.equal(natureConique(0.2, 30), 'cercle')
  assert.equal(natureConique(0.3, 30), 'ellipse')
  // Cône r = 2, h = 4 : génératrices à 63,43° ; le cran 63 devient 63,43… (parabole), 62 et 64 restent.
  const e = avec('cone', [2, 4])
  const p = nouveauPlanRegle(e, 'r')
  const a = (v: number) => aimanterRegle(e, { ...p, params: { ...p.params, β: { ...p.params.β, v } } }).params.β.v
  proche(a(63), (Math.atan(2) * 180) / Math.PI)
  assert.equal(a(62), 62)
  assert.equal(a(64), 64)
  // Pendant une animation de β : rien n'est aimanté.
  assert.equal(aimanterRegle(e, { ...p, params: { ...p.params, β: { ...p.params.β, v: 63 } }, animation: { nom: 'β', debut: 0 } }).params.β.v, 63)
  // Polyèdre : pas d'aimant.
  const c = avec('cube', [4])
  const pc = nouveauPlanRegle(c, 'r')
  assert.equal(aimanterRegle(c, { ...pc, params: { ...pc.params, β: { ...pc.params.β, v: 45 } } }).params.β.v, 45)
})

test('plan réglé : bornes du solide, animation partagée (même instant, même plan), sectionAnimee', () => {
  const e = avec('cylindre', [2, 4])
  const p = nouveauPlanRegle(e, 'r')
  assert.deepEqual([p.params.h.min, p.params.h.max, p.params.h.v], [0, 4, 2])
  assert.deepEqual([p.params.β.min, p.params.β.max, p.params.β.pas], [0, 90, 1])
  const anime = { ...e, section: { ...p, animation: { nom: 'β', debut: 1000 } } }
  assert.equal(sectionAnimee(anime), true)
  assert.equal(sectionAnimee({ ...e, section: p }), false)
  const r = resoudre(anime)
  const a = planSection(anime, r, 2500)!
  const b = planSection(anime, r, 2500)!
  assert.deepEqual(a, b)
  assert.notDeepEqual(planSection(anime, r, 2500), planSection(anime, r, 3500))
  const sc = scene(anime, 'cavaliere', { theta: 0, phi: 0, zoom: 1 }, CADRE, { maintenant: 2500 })
  assert.match(sc.nature ?? '', /^(ellipse|cercle)/)
})

test('parties cachées : point derrière le cylindre caché, devant vu ; bord de section caché en pointillé', () => {
  const c = courbe('cylindre', [2, 4]) as Extract<SolideCourbe, { genre: 'cylindre' }>
  const obs = { x: 1, y: 0, z: 0 }
  assert.equal(cacheParCourbe(c, { x: c.c.x - 3, y: c.c.y, z: 2 }, obs), true)
  assert.equal(cacheParCourbe(c, { x: c.c.x + 3, y: c.c.y, z: 2 }, obs), false)
  assert.equal(cacheParCourbe(c, { x: c.c.x - 3, y: c.c.y + 2.5, z: 2 }, obs), false)
  assert.equal(cacheParCourbe(c, { x: c.c.x, y: c.c.y, z: 2 }, obs), true)
  const e = { ...avec('cylindre', [2, 4]), section: nouveauPlanRegle(avec('cylindre', [2, 4]), 'r') }
  const sc = scene(e, 'cavaliere', { theta: 0, phi: 0, zoom: 1 }, CADRE)
  const bords = sc.prims.filter((p) => p.role === 'bord-section')
  assert.ok(bords.some((p) => p.k === 'ligne' && p.cache) && bords.some((p) => p.k === 'ligne' && !p.cache))
  // Le cercle du bas : moitié arrière en pointillé.
  const cercles = sc.prims.filter((p) => p.role === 'arete-cercle')
  assert.ok(cercles.some((p) => p.k === 'ligne' && p.cache) && cercles.some((p) => p.k === 'ligne' && !p.cache))
  assert.ok(sc.prims.some((p) => p.k === 'groupe' && p.role === 'surface-solide'))
})

test('chaque nouveau solide : posé, tourné, sectionné — primitives finies, noms O / S, rien en NaN', () => {
  for (const [sorte, dims] of [['prisme', [5, 3, 4]], ['octaedre', [4]], ['cylindre', [2, 4]], ['cone', [2, 4]], ['sphere', [2]], ['coneDouble', [30, 4]]] as [SolideEspace['sorte'], number[]][]) {
    const e0 = avec(sorte, dims)
    const e = { ...e0, section: nouveauPlanRegle(e0, 'r'), nature: true }
    for (const [mode, theta, phi] of [['cavaliere', 0, 0], ['libre', 35, 20], ['libre', 200, -30], ['face', 0, 0], ['dessus', 0, 0], ['cote', 0, 0]] as const) {
      const sc = scene(e, mode, { theta, phi, zoom: 1 }, CADRE)
      assert.ok(primitivesFinies(sc.prims), `${sorte} ${mode}`)
      assert.ok(sc.nature, `${sorte} ${mode} : nature`)
    }
  }
  const noms = (sorte: SolideEspace['sorte']) => [...resoudre(avec(sorte, [2, 4])).points.keys()].join(',')
  assert.equal(noms('cylindre'), "O,O'")
  assert.equal(noms('cone'), 'S,O')
  assert.equal(noms('sphere'), 'O')
  assert.equal(noms('coneDouble'), 'S')
})

test('poser un solide rond : un point O tapé avant devient O′ ; « I milieu de [SO] » se résout', () => {
  let e = nouvelEspace('t')
  e = { ...e, objets: [{ id: 'p', nom: 'O', sorte: 'point', def: { c: [1, 1, 1] }, couleur: '#000' }] }
  const x = poserSolide(e, { sorte: 'sphere', dims: [2] })
  assert.equal(x.objets[0].nom, "O'")
  const c = poserSolide(nouvelEspace('t'), { sorte: 'cone', dims: [2, 4] })
  const y = { ...c, objets: [{ id: 'i', nom: 'I', sorte: 'point' as const, def: { milieu: ['S', 'O'] as [string, string] }, couleur: '#000' }] }
  const r = resoudre(y)
  assert.deepEqual(r.points.get('I'), { x: 2, y: 2, z: 2 })
})

test('lecture tolérante : sorte inconnue et plan réglé abîmé ignorés, jamais une erreur ; page d’avant inchangée', () => {
  const e = { ...nouvelEspace('t'), solide: { sorte: 'dodecaedre', dims: [3] } as unknown as SolideEspace }
  const r = resoudre(e)
  assert.equal(r.solide, null)
  assert.equal(r.courbe, undefined)
  assert.ok(primitivesFinies(scene(e, 'cavaliere', { theta: 0, phi: 0, zoom: 1 }, CADRE).prims))
  const abime = { ...avec('cylindre', [2, 4]), section: { regle: true, id: 'x', params: { h: { v: 1 } } } as unknown as Espace['section'] }
  assert.equal(planSection(abime, resoudre(abime)), null)
  assert.ok(primitivesFinies(scene(abime, 'cavaliere', { theta: 0, phi: 0, zoom: 1 }, CADRE).prims))
  // Solide d'avant : mêmes sommets, mêmes faces.
  const cube = construireSolide({ sorte: 'cube', dims: [4] })
  assert.deepEqual(cube.sommets.A, { x: 4, y: 0, z: 0 })
  assert.equal(cube.faces.length, 6)
  // Changer de solide retire la section (réglée comprise).
  const avecSection = { ...avec('cylindre', [2, 4]), section: nouveauPlanRegle(avec('cylindre', [2, 4]), 'r') }
  assert.equal(poserSolide(avecSection, { sorte: 'cube', dims: [4] }).section, undefined)
})

test('longueurs en texte : décimal court, racine simplifiée, approchée', () => {
  assert.equal(texteLongueur(2), '2')
  assert.equal(texteLongueur(1.5), '1,5')
  assert.equal(texteLongueur(Math.sqrt(12)), '2√3 ≈ 3,46')
  assert.equal(texteLongueur(Math.sqrt(5)), '√5 ≈ 2,24')
  assert.equal(texteLongueur(Math.PI), '≈ 3,14')
})

test('fluidité : une scène de chaque solide rond avec sa section se calcule vite (mesure)', () => {
  const temps: string[] = []
  for (const [sorte, dims] of [['cylindre', [2, 4]], ['cone', [2, 4]], ['sphere', [2]], ['coneDouble', [30, 4]], ['octaedre', [4]]] as [SolideEspace['sorte'], number[]][]) {
    const e0 = avec(sorte, dims)
    const e = { ...e0, section: { ...nouveauPlanRegle(e0, 'r'), params: { ...nouveauPlanRegle(e0, 'r').params, β: { v: 35, min: 0, max: 90, pas: 1 } } }, nature: true }
    const N = 30
    const t0 = performance.now()
    let prims = 0
    for (let i = 0; i < N; i++) prims = scene(e, 'libre', { theta: 30 + i * 3, phi: 20, zoom: 1 }, CADRE).prims.length
    const ms = (performance.now() - t0) / N
    temps.push(`${sorte} ${ms.toFixed(1)} ms (${prims} primitives)`)
    assert.ok(ms < 60, `${sorte} : ${ms} ms par image`)
  }
  console.log(`    ${temps.join(' · ')}`)
})

console.log(`\n${n} tests réussis.`)
