// Tests des parties PURES de la planche 4 de « projection 2 » (traceur 3D : objets, positions relatives, solides, section).
// NON importé par l'application :
//   npx esbuild scripts/verif-projection/purs-p4.test.ts --bundle --platform=node --format=esm --loader:.css=empty --outfile=<tmp>/p4.mjs && node <tmp>/p4.mjs
import assert from 'node:assert/strict'
import {
  ANGLES_CAVALIERE,
  boite,
  cartesPositions,
  construireSolide,
  directionPropre,
  droiteDansBoite,
  etapesSection,
  faceVisible,
  lireEquationPlan,
  lireSaisie,
  modifierObjetEspace,
  morceaux,
  natureSection,
  nommerSection,
  nouvelEspace,
  ordonnerObjets,
  planParPoints,
  poserSolide,
  pointCache,
  positionDroitePlan,
  positionDroites,
  positionPlans,
  projecteur,
  resoudre,
  scene,
  sectionSolide,
  texteEdition,
  tourner,
  validerVueEspace,
} from '../../src/lib/projection/espace'
import type { ContexteSaisie, Espace, ObjetEspace, Plan, V } from '../../src/lib/projection/espace'
import { calculerPolygoneSection } from '../../src/entrainement/4e/generateurs/sectionPlaneSolide/polygoneSection'

let n = 0
function test(nom: string, f: () => void) {
  f()
  console.log(`ok ${++n} — ${nom}`)
}
const proche = (a: number, b: number, e = 1e-9) => Math.abs(a - b) < e
const v = (x: number, y: number, z: number): V => ({ x, y, z })
const egalV = (a: V, b: V, e = 1e-9) => proche(a.x, b.x, e) && proche(a.y, b.y, e) && proche(a.z, b.z, e)
const dist = (a: V, b: V) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z)
const cube = construireSolide({ sorte: 'cube', dims: [4] })
const S = cube.sommets
const milieu = (a: V, b: V) => v((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2)
const ctx = (e: Partial<ContexteSaisie> = {}): ContexteSaisie => ({ points: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'], vecteurs: [], pris: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'], quatrieme: false, longueur: () => 4, ...e })
const espaceAvec = (objets: ObjetEspace[], solide = true): Espace => ({ ...nouvelEspace('e'), objets, ...(solide ? { solide: { sorte: 'cube', dims: [4] } } : {}) })

// ---------- solide, repère, nommage ----------

test('cube ABCDEFGH du cours : A devant à gauche, D derrière, arête 4, nommage des générateurs', () => {
  assert.deepEqual(Object.keys(S).join(''), 'ABCDEFGH')
  assert.ok(egalV(S.A, v(4, 0, 0)) && egalV(S.B, v(4, 4, 0)) && egalV(S.D, v(0, 0, 0)) && egalV(S.G, v(0, 4, 4)))
  for (const [a, b] of [['A', 'B'], ['B', 'C'], ['C', 'G'], ['E', 'H']]) assert.ok(proche(dist(S[a], S[b]), 4))
  const pave = construireSolide({ sorte: 'pave', dims: [6, 3, 4] })
  assert.ok(proche(dist(pave.sommets.A, pave.sommets.B), 6) && proche(dist(pave.sommets.A, pave.sommets.D), 3) && proche(dist(pave.sommets.A, pave.sommets.E), 4))
  const pyr = construireSolide({ sorte: 'pyramide', dims: [4, 5] })
  assert.ok(proche(pyr.sommets.S.z, 5) && Object.keys(pyr.sommets).length === 5)
})

test('perspective cavalière (45°, ½) : arêtes cachées DA, DC, DH en pointillé (comme au cours)', () => {
  const pr = projecteur('cavaliere', 0, 0)
  // x vers l'observateur : oblique vers le bas à gauche, moitié de la longueur.
  const [u, w] = pr.proj(v(1, 0, 0))
  assert.ok(proche(u, -Math.SQRT2 / 4) && proche(w, -Math.SQRT2 / 4))
  assert.deepEqual(pr.proj(v(0, 1, 0)), [1, 0])
  const sc = scene(espaceAvec([]), 'cavaliere', { theta: 0, phi: 0, zoom: 1 }, { x: 0, y: 0, w: 1280, h: 720 })
  const caches = sc.prims.filter((p) => p.k === 'seg' && p.role.startsWith('arete-') && p.cache).map((p) => p.role).sort()
  assert.deepEqual(caches, ['arete-AD', 'arete-CD', 'arete-DH'])
  assert.equal(sc.prims.filter((p) => p.k === 'seg' && p.role.startsWith('arete-') && !p.cache).length, 9)
})

test('vues face / dessus / côté et vue libre : visibilité des faces cohérente', () => {
  const face = projecteur('face', 0, 0)
  assert.deepEqual(face.proj(v(3, 1, 2)).map((x) => +x.toFixed(9)), [1, 2])
  const dessus = projecteur('dessus', 0, 0)
  assert.deepEqual(dessus.proj(v(3, 1, 2)).map((x) => +x.toFixed(9)), [1, -3])
  const cote = projecteur('cote', 0, 0)
  assert.deepEqual(cote.proj(v(3, 1, 2)).map((x) => +x.toFixed(9)), [-3, 2])
  // Vue libre (30°, 20°) : faces avant (x = 4), droite (y = 4), dessus (z = 4) visibles ; les trois autres cachées.
  const lib = projecteur('libre', 30, 20)
  const vis = cube.faces.map((_, i) => faceVisible(cube, i, lib.obs))
  assert.deepEqual(cube.faces.filter((_, i) => vis[i]).map((f) => f.join('')).sort(), ['ABFE', 'BCGF', 'EFGH'].sort())
  assert.ok(ANGLES_CAVALIERE[0] > 19 && ANGLES_CAVALIERE[0] < 20 && ANGLES_CAVALIERE[1] > 18 && ANGLES_CAVALIERE[1] < 19)
  const [t, f] = tourner(30, 20, 50, 1000)
  assert.ok(proche(t, 10) && f === 89)
})

// ---------- saisie libre ----------

test('saisie : point, vecteur, droite paramétrique (nommée ou non), « d : A + k·u », virgule, « − »', () => {
  const a = lireSaisie('A(2 ; 1 ; 3)', ctx({ points: [], pris: [] }))
  assert.ok(a.ok && a.sorte === 'point' && a.nom === 'A' && JSON.stringify(a.def) === JSON.stringify({ c: [2, 1, 3] }))
  const b = lireSaisie('B(1,5 ; −2 ; 0)', ctx({ points: [], pris: [] }))
  assert.ok(b.ok && JSON.stringify(b.def) === JSON.stringify({ c: [1.5, -2, 0] }))
  const u = lireSaisie('vecteur u(1 ; 2 ; −1)', ctx())
  assert.ok(u.ok && u.sorte === 'vecteur' && u.nom === 'u')
  const d = lireSaisie('d : A + k·u', ctx({ vecteurs: ['u'] }))
  assert.ok(d.ok && d.sorte === 'droite' && d.nom === 'd' && JSON.stringify(d.def) === JSON.stringify({ point: 'A', dir: 'u' }))
  const d2 = lireSaisie('(x ; y ; z) = (2 ; 1 ; 3) + k(1 ; 2 ; −1)', ctx())
  assert.ok(d2.ok && d2.sorte === 'droite' && JSON.stringify(d2.def) === JSON.stringify({ point: [2, 1, 3], dir: [1, 2, -1] }))
  const d3 = lireSaisie('d ≡ (x;y;z) = (0;0;0) + k(1;1;1)', ctx({ pris: [] }))
  assert.ok(d3.ok && d3.nom === 'd')
  const e = lireSaisie('d : A + k·w', ctx({ vecteurs: ['u'] }))
  assert.ok(!e.ok && /vecteur w/.test(e.erreur))
  const f = lireSaisie('A(1,2,3)', ctx({ points: [], pris: [] }))
  assert.ok(!f.ok && /« ; »/.test(f.erreur))
})

test('saisie : « droite AB », « (AB) », « plan ABC », milieu, « J sur [BC], BJ = 1 », points inconnus', () => {
  const d = lireSaisie('droite AB', ctx())
  assert.ok(d.ok && d.sorte === 'droite' && JSON.stringify(d.def) === JSON.stringify({ par: ['A', 'B'] }))
  assert.ok((lireSaisie('(AG)', ctx()) as { sorte: string }).sorte === 'droite')
  const p = lireSaisie('plan ABC', ctx())
  assert.ok(p.ok && p.sorte === 'plan' && JSON.stringify(p.def) === JSON.stringify({ par: ['A', 'B', 'C'] }))
  const i = lireSaisie('I milieu de [AB]', ctx())
  assert.ok(i.ok && i.nom === 'I' && JSON.stringify(i.def) === JSON.stringify({ milieu: ['A', 'B'] }))
  const j = lireSaisie('J sur [BC], BJ = 1', ctx())
  assert.ok(j.ok && JSON.stringify(j.def) === JSON.stringify({ arete: ['B', 'C'], t: 0.25 }))
  const j2 = lireSaisie('J sur [BC], CJ = 1', ctx())
  assert.ok(j2.ok && 'arete' in j2.def && proche((j2.def as { t: number }).t, 0.75))
  const trop = lireSaisie('J sur [BC], BJ = 5', ctx())
  assert.ok(!trop.ok && /entre 0 et 4/.test(trop.erreur))
  const inc = lireSaisie('plan ABZ', ctx())
  assert.ok(!inc.ok && /Z n’est pas encore placé/.test(inc.erreur))
  assert.ok(!lireSaisie('n’importe quoi', ctx()).ok)
})

test('saisie : équations de plans (5e, 6e), refusées en 4e (« plan ABC » à la place)', () => {
  assert.deepEqual(lireEquationPlan('x + y + z = 3'), [1, 1, 1, 3])
  assert.deepEqual(lireEquationPlan('-x+y+z=1'), [-1, 1, 1, 1])
  assert.deepEqual(lireEquationPlan('2x + 2y + 2z = 1'), [2, 2, 2, 1])
  assert.deepEqual(lireEquationPlan('z = 2x - 1'), [-2, 0, 1, -1])
  assert.throws(() => lireEquationPlan('x^2 + y = 1'), /premier degré/)
  assert.throws(() => lireEquationPlan('x + a = 1'), /lettre « a »/)
  const p = lireSaisie('π1 : x + y + z = 3', ctx())
  assert.ok(p.ok && p.sorte === 'plan' && p.nom === 'pi1')
  const q = lireSaisie('x + y + z = 3', ctx({ quatrieme: true }))
  assert.ok(!q.ok && /plan ABC/.test(q.erreur))
})

// ---------- positions relatives et intersections ----------

const pl = (a: number, b: number, c: number, k: number): Plan => ({ n: v(a, b, c), k })
test('plan ∩ plan : sécants selon (1 ; 0 ; 2) + k(0 ; 1 ; −1) (maquette), parallèles, confondus', () => {
  const p = positionPlans(pl(1, 1, 1, 3), pl(-1, 1, 1, 1))
  assert.equal(p.sorte, 'secants-droite')
  if (p.sorte !== 'secants-droite') return
  assert.ok(egalV(p.droite.p, v(1, 0, 2)) && egalV(p.droite.d, v(0, 1, -1)))
  assert.equal(positionPlans(pl(1, 1, 1, 3), pl(2, 2, 2, 1)).sorte, 'paralleles')
  assert.equal(positionPlans(pl(1, 1, 1, 3), pl(2, 2, 2, 6)).sorte, 'confondus')
  // Droite d'intersection : chacun de ses points est sur les deux plans.
  const q = positionPlans(pl(1, 2, -1, 4), pl(3, -1, 2, 1))
  assert.equal(q.sorte, 'secants-droite')
  if (q.sorte === 'secants-droite')
    for (const t of [-2, 0, 3.5]) {
      const X = v(q.droite.p.x + t * q.droite.d.x, q.droite.p.y + t * q.droite.d.y, q.droite.p.z + t * q.droite.d.z)
      assert.ok(proche(X.x + 2 * X.y - X.z, 4, 1e-9) && proche(3 * X.x - X.y + 2 * X.z, 1, 1e-9))
    }
})

test('droite ∩ plan : point de percée exact, parallèle, incluse ; droite ∩ droite : sécantes, parallèles, confondues, gauches', () => {
  const d = { p: v(2, 1, 3), d: v(1, 2, -1) }
  const r = positionDroitePlan(d, pl(1, 1, 1, 3))
  assert.equal(r.sorte, 'secants-point')
  if (r.sorte === 'secants-point') assert.ok(egalV(r.point, v(0.5, -2, 4.5)))
  assert.equal(positionDroitePlan({ p: v(0, 0, 5), d: v(1, -1, 0) }, pl(1, 1, 1, 3)).sorte, 'paralleles')
  assert.equal(positionDroitePlan({ p: v(3, 0, 0), d: v(1, -1, 0) }, pl(1, 1, 1, 3)).sorte, 'incluse')
  const s = positionDroites({ p: v(0, 0, 0), d: v(1, 1, 0) }, { p: v(2, 0, 0), d: v(-1, 1, 0) })
  assert.ok(s.sorte === 'secants-point' && egalV(s.point, v(1, 1, 0)))
  assert.equal(positionDroites({ p: v(0, 0, 0), d: v(1, 1, 0) }, { p: v(0, 1, 0), d: v(-2, -2, 0) }).sorte, 'paralleles')
  assert.equal(positionDroites({ p: v(0, 0, 0), d: v(1, 1, 0) }, { p: v(3, 3, 0), d: v(2, 2, 0) }).sorte, 'confondus')
  // Arêtes (AB) et (CG) du cube : gauches.
  assert.equal(positionDroites({ p: S.A, d: v(0, 4, 0) }, { p: S.C, d: v(0, 0, 4) }).sorte, 'gauches')
})

test('cartes des positions : chaque paire, cachée un clic (masquees), intersection surlignée seulement si montrée', () => {
  const objets: ObjetEspace[] = [
    { id: 'p1', nom: 'pi1', sorte: 'plan', def: { eq: [1, 1, 1, 3] }, couleur: '#d9822b' },
    { id: 'p2', nom: 'pi2', sorte: 'plan', def: { eq: [-1, 1, 1, 1] }, couleur: '#3a78c2' },
    { id: 'p3', nom: 'pi3', sorte: 'plan', def: { eq: [2, 2, 2, 1] }, couleur: '#7a8791' },
  ]
  const e = espaceAvec(objets, false)
  const cartes = cartesPositions(e)
  assert.equal(cartes.length, 3)
  assert.equal(cartes.find((c) => c.cle === 'p1|p2')!.mot, 'sécants')
  assert.equal(cartes.find((c) => c.cle === 'p1|p3')!.mot, 'parallèles')
  const vue = { theta: 30, phi: 20, zoom: 1 }
  const cadre = { x: 0, y: 0, w: 1280, h: 720 }
  assert.equal(scene(e, 'libre', vue, cadre).prims.filter((p) => p.role === 'intersection-droite').length, 2)
  assert.equal(scene({ ...e, masquees: ['p1|p2'] }, 'libre', vue, cadre).prims.filter((p) => p.role === 'intersection-droite').length, 1)
  // Plan caché (œil) : plus de carte pour lui.
  assert.equal(cartesPositions({ ...e, objets: objets.map((o) => (o.id === 'p3' ? { ...o, cache: true } : o)) }).length, 1)
  // Plans translucides : trois polygones.
  assert.equal(scene(e, 'libre', vue, cadre).prims.filter((p) => p.k === 'poly' && p.role.startsWith('plan-')).length, 3)
})

// ---------- sections ----------

test('section du cube par IJK (milieux de [AB], [BC], [CG]) : hexagone RÉGULIER, sommets aux milieux de six arêtes', () => {
  const I = milieu(S.A, S.B)
  const J = milieu(S.B, S.C)
  const K = milieu(S.C, S.G)
  const plan = planParPoints(I, J, K)!
  assert.ok(egalV(plan.n, v(1, 1, 1)) && proche(plan.k, 6))
  const sec = sectionSolide(cube, plan)
  assert.equal(sec.sorte, 'polygone')
  assert.equal(sec.points.length, 6)
  const attendus = [['A', 'B'], ['B', 'C'], ['C', 'G'], ['G', 'H'], ['H', 'E'], ['E', 'A']].map(([a, b]) => milieu(S[a], S[b]))
  for (const m of attendus) assert.ok(sec.points.some((p) => egalV(p, m)))
  const cotes = sec.points.map((p, i) => dist(p, sec.points[(i + 1) % 6]))
  for (const c of cotes) assert.ok(proche(c, 2 * Math.SQRT2))
  assert.equal(natureSection(sec), 'hexagone régulier')
  // Même polygone que le moteur du générateur « Section plane » (cas transversal).
  const gen = calculerPolygoneSection(cube, [I, J, K])!
  assert.equal(gen.points.length, 6)
  // Côtés : chacun dans une face du cube (six faces différentes).
  assert.equal(new Set(sec.faces).size, 6)
  assert.ok(sec.faces.every((f) => f >= 0))
})

test('sections triangle (coin), quadrilatère (rectangle, trapèze), pentagone ; plans par des sommets (repli robuste)', () => {
  // Triangle : I milieu [AB], milieu [AD], milieu [AE] — coin A.
  const t = sectionSolide(cube, planParPoints(milieu(S.A, S.B), milieu(S.A, S.D), milieu(S.A, S.E))!)
  assert.equal(t.points.length, 3)
  assert.equal(natureSection(t), 'triangle équilatéral')
  // Triangle par trois sommets BDE (le plan passe par des sommets : repli).
  const bde = sectionSolide(cube, planParPoints(S.B, S.D, S.E)!)
  assert.equal(bde.points.length, 3)
  assert.equal(natureSection(bde), 'triangle équilatéral')
  // Rectangle diagonal ABGH.
  const r = sectionSolide(cube, planParPoints(S.A, S.B, S.G)!)
  assert.equal(r.points.length, 4)
  assert.equal(natureSection(r), 'rectangle')
  // Carré : plan parallèle à une face (z = 1).
  const c = sectionSolide(cube, { n: v(0, 0, 1), k: 1 })
  assert.equal(natureSection(c), 'carré')
  // Trapèze IJGD : milieux de [AB], [BF] et sommet D (le plan contient aussi G ; [IJ] ∥ [DG], deux fois plus court).
  const tr = sectionSolide(cube, planParPoints(milieu(S.A, S.B), milieu(S.B, S.F), S.D)!)
  assert.equal(tr.points.length, 4)
  assert.equal(natureSection(tr), 'trapèze')
  // Pentagone : milieux de [AB], [BC] et point de [CG] tel que CK = 1 (plan x + y + 2z = 6).
  const p = sectionSolide(cube, planParPoints(milieu(S.A, S.B), milieu(S.B, S.C), v(0, 4, 1))!)
  assert.equal(p.points.length, 5)
  assert.equal(natureSection(p), 'pentagone')
  // Plan qui contient une face : la section est la face.
  const f = sectionSolide(cube, planParPoints(S.A, S.B, S.C)!)
  assert.equal(f.points.length, 4)
  assert.ok(f.faceEntiere !== undefined)
  // Plan qui ne touche pas : vide ; qui touche un sommet seulement : point.
  assert.equal(sectionSolide(cube, { n: v(1, 1, 1), k: 20 }).sorte, 'vide')
  assert.equal(sectionSolide(cube, { n: v(1, 1, 1), k: 12 }).sorte, 'point')
  // Tétraèdre coupé par le milieu de trois arêtes issues d'un sommet : triangle.
  const tet = construireSolide({ sorte: 'tetraedre', dims: [5] })
  const T = tet.sommets
  assert.equal(sectionSolide(tet, planParPoints(milieu(T.A, T.D), milieu(T.B, T.D), milieu(T.C, T.D))!).points.length, 3)
  // … par les milieux de [AB], [AC], [BD], [CD] (plan parallèle à deux arêtes opposées) : parallélogramme.
  const q = sectionSolide(tet, planParPoints(milieu(T.A, T.B), milieu(T.A, T.C), milieu(T.C, T.D))!)
  assert.equal(q.points.length, 4)
  assert.ok(['parallélogramme', 'rectangle', 'losange', 'carré'].includes(natureSection(q)!))
})

test('face par face (hexagone IJK) : IJ, JK joints ; point d’appui X = (IJ) ∩ (DC) ; parallèles par faces parallèles', () => {
  const objets: ObjetEspace[] = [
    { id: 'i', nom: 'I', sorte: 'point', def: { milieu: ['A', 'B'] }, couleur: '#1d52a8' },
    { id: 'j', nom: 'J', sorte: 'point', def: { milieu: ['B', 'C'] }, couleur: '#1d52a8' },
    { id: 'k', nom: 'K', sorte: 'point', def: { milieu: ['C', 'G'] }, couleur: '#1d52a8' },
  ]
  const e: Espace = { ...espaceAvec(objets), section: { noms: ['I', 'J', 'K'] }, sectionMode: 'faces', sectionPas: 6 }
  const r = resoudre(e)
  const sec = sectionSolide(r.solide!, planParPoints(r.points.get('I')!, r.points.get('J')!, r.points.get('K')!)!)
  const noms = nommerSection(sec, r.points)
  // Nouveaux sommets nommés L, M, N (comme la maquette : L sur [GH], M sur [EH], N sur [AE]).
  assert.ok(egalV(noms.get('L')!, milieu(S.G, S.H)) || egalV(noms.get('L')!, milieu(S.E, S.H)) || egalV(noms.get('L')!, milieu(S.A, S.E)))
  const et = etapesSection(r.solide!, sec, ['I', 'J', 'K'].map((n) => r.points.get(n)!), noms)
  assert.equal(et.length, 6)
  assert.match(et[0].raison, /I et J sont dans la face ABCD/)
  assert.match(et[1].raison, /J et K sont dans la face BCGF/)
  const appui = et.find((x) => x.appui)!
  assert.ok(appui && egalV(appui.appui!.point, v(0, 6, 0)))
  assert.ok(et.some((x) => /sont parallèles/.test(x.raison)))
  // Scène face par face : 2 côtés, pas encore colorié ; 6 côtés : colorié.
  const vue = { theta: 0, phi: 0, zoom: 1 }
  const cadre = { x: 0, y: 0, w: 1280, h: 720 }
  const deux = scene({ ...e, sectionPas: 2 }, 'cavaliere', vue, cadre)
  assert.equal(deux.prims.filter((p) => p.role.startsWith('cote-section')).length, 2)
  assert.equal(deux.prims.filter((p) => p.role === 'section').length, 0)
  const tout = scene(e, 'cavaliere', vue, cadre)
  assert.equal(tout.prims.filter((p) => p.role === 'section').length, 1)
  assert.equal(tout.nature, 'hexagone régulier')
  // Côtés cachés en pointillé (maquette : sur les faces ADHE, ABCD (dessous) et CDHG — cachées en cavalière).
  const caches = tout.prims.filter((p) => p.k === 'seg' && p.role.startsWith('cote-section') && p.cache).length
  assert.equal(caches, 3)
  // « D'un coup » : tout de suite colorié.
  assert.equal(scene({ ...e, sectionMode: 'coup' }, 'cavaliere', vue, cadre).prims.filter((p) => p.role === 'section').length, 1)
})

// ---------- parties cachées ----------

test('parties cachées : point derrière / sur une face visible / dedans ; droite qui traverse le cube découpée', () => {
  const obs = projecteur('cavaliere', 0, 0).obs
  assert.equal(pointCache(cube, S.D, obs), true)
  assert.equal(pointCache(cube, S.F, obs), false)
  assert.equal(pointCache(cube, milieu(S.A, S.G), obs), true)
  assert.equal(pointCache(cube, milieu(S.A, S.F), obs), false)
  // Droite (DF) : traverse le cube en diagonale — dedans caché, devant visible, derrière caché.
  const m = morceaux(cube, v(-2, -2, -2), v(6, 6, 6), obs)
  assert.ok(m.length >= 2)
  // Jusqu'à F : cachée (derrière le cube puis dedans) ; au-delà de F : vue.
  assert.equal(m.length, 2)
  assert.ok(m[0].cache && !m[1].cache && egalV(m[1].a, S.F, 1e-3))
  // Droite dans la boîte du repère.
  const seg = droiteDansBoite({ p: v(2, 1, 3), d: v(1, 2, -1) }, -1, 4.5)!
  assert.ok(seg && seg[0].y >= -1 - 1e-9 && seg[1].y <= 4.5 + 1e-9)
  assert.equal(droiteDansBoite({ p: v(9, 9, 9), d: v(1, 0, 0) }, -1, 4.5), null)
  assert.equal(sectionSolide(boite(-1, 4.5), { n: v(1, 1, 1), k: 3 }).sorte, 'polygone')
})

test('poser un cube après A(2 ; 1 ; 3) : le point est renommé A′ partout (droite comprise), le sommet A reste celui du cube', () => {
  const e: Espace = {
    ...nouvelEspace('e'),
    objets: [
      { id: 'a', nom: 'A', sorte: 'point', def: { c: [2, 1, 3] }, couleur: '' },
      { id: 'u', nom: 'u', sorte: 'vecteur', def: { c: [1, 2, -1] }, couleur: '' },
      { id: 'd', nom: 'd', sorte: 'droite', def: { point: 'A', dir: 'u' }, couleur: '' },
    ],
  }
  const x = poserSolide(e, { sorte: 'cube', dims: [4] })
  assert.equal(x.axes, false)
  assert.deepEqual(x.objets.map((o) => o.nom), ["A'", 'u', 'd'])
  assert.equal((x.objets[2].def as { point: string }).point, "A'")
  const r = resoudre(x)
  assert.ok(egalV(r.points.get('A')!, S.A) && egalV(r.points.get("A'")!, v(2, 1, 3)) && egalV(r.droites.get('d')!.p, v(2, 1, 3)))
  // Changer de solide : les points posés sur l'ancien partent, la section aussi.
  const y = poserSolide({ ...x, objets: [...x.objets, { id: 'i', nom: 'I', sorte: 'point', def: { milieu: ['A', 'B'] }, couleur: '' }], section: { noms: ['I', 'A', 'B'] } }, { sorte: 'pyramide', dims: [4, 5] })
  assert.ok(!y.objets.some((o) => o.nom === 'I') && !y.section)
})

test('outils : direction propre, vue gardée relue', () => {
  assert.deepEqual(directionPropre(v(0, -2, 2)), v(0, 1, -1))
  assert.deepEqual(directionPropre(v(0.5, 1, -1.5)), v(1, 2, -3))
  assert.deepEqual(validerVueEspace({ mode: 'libre', theta: 12, phi: 200, zoom: 99 }), { mode: 'libre', theta: 12, phi: 90, zoom: 5 })
  assert.equal(validerVueEspace({ mode: 'n’importe' }), undefined)
})

// ---------- modifier un objet tapé (08/12/2026, « comme le traceur 2D ») ----------

const obj = (o: Partial<ObjetEspace> & Pick<ObjetEspace, 'id' | 'nom' | 'sorte'>): ObjetEspace => ({ couleur: '#1d52a8', ...o }) as ObjetEspace
const page = (objets: ObjetEspace[], autres: Partial<Espace> = {}): Espace => ({ ...nouvelEspace('e'), objets, ...autres })

test('Modifier : texte remis dans la case pour chaque objet, relu à l’identique (rien ne change)', () => {
  const e = page([
    obj({ id: 'a', nom: 'A', sorte: 'point', def: { c: [2, -1, 1.5] } }),
    obj({ id: 'b', nom: 'B', sorte: 'point', def: { c: [0, 1 / 3, 3] } }),
    obj({ id: 'i', nom: 'I', sorte: 'point', def: { milieu: ['A', 'B'] } }),
    obj({ id: 'u', nom: 'u', sorte: 'vecteur', def: { c: [1, 2, -1] } }),
    obj({ id: 'ab', nom: 'AB', sorte: 'vecteur', def: { de: 'A', a: 'B' } }),
    obj({ id: 'd', nom: 'd', sorte: 'droite', def: { point: 'A', dir: 'u' } }),
    obj({ id: 'g', nom: 'g', sorte: 'droite', def: { point: [2, 1, 3], dir: [1, 2, -1] } }),
    obj({ id: 'e', nom: 'e', sorte: 'droite', def: { par: ['A', 'B'] } }),
    obj({ id: 'p', nom: 'pi1', sorte: 'plan', def: { eq: [1, -2, 1, 3] } }),
    obj({ id: 'q', nom: 'pi2', sorte: 'plan', def: { par: ['A', 'B', 'I'] } }),
  ])
  const attendus: Record<string, string> = {
    a: 'A(2 ; -1 ; 1,5)',
    b: 'B(0 ; 1/3 ; 3)',
    i: 'I milieu de [AB]',
    u: 'vecteur u(1 ; 2 ; -1)',
    ab: 'vecteur AB',
    d: 'd : A + k·u',
    g: 'g : (2 ; 1 ; 3) + k(1 ; 2 ; -1)',
    e: 'droite AB',
    p: 'pi1 : x - 2y + z = 3',
    q: 'plan ABI',
  }
  for (const o of e.objets) {
    const t = texteEdition(e, { genre: 'objet', id: o.id })
    assert.equal(t, attendus[o.id], o.id)
    const m = modifierObjetEspace(e, { genre: 'objet', id: o.id }, t!, false)
    assert.ok(m.ok && m.inchange, `${o.id} : ${JSON.stringify(m)}`)
  }
  // Point sur une arête : distance remise (« J sur [BC], BJ = 1 »).
  const cube = poserSolide(page([]), { sorte: 'cube', dims: [4] })
  const avecJ = { ...cube, objets: [obj({ id: 'j', nom: 'J', sorte: 'point', def: { arete: ['B', 'C'], t: 0.25 } })] }
  assert.equal(texteEdition(avecJ, { genre: 'objet', id: 'j' }), 'J sur [BC], BJ = 1')
  assert.equal(texteEdition(avecJ, { genre: 'objet', id: 'absent' }), null)
})

test('Modifier un point : MÊME objet (id, nom, couleur) ; la droite et le plan qui l’utilisent suivent ; une étape', () => {
  const e = page([
    obj({ id: 'a', nom: 'A', sorte: 'point', def: { c: [1, 0, 0] }, couleur: '#123456' }),
    obj({ id: 'b', nom: 'B', sorte: 'point', def: { c: [0, 1, 0] } }),
    obj({ id: 'd', nom: 'd', sorte: 'droite', def: { par: ['A', 'B'] } }),
  ])
  const m = modifierObjetEspace(e, { genre: 'objet', id: 'a' }, 'A(3 ; 0 ; 0)', false)
  assert.ok(m.ok && !m.inchange)
  if (!m.ok) return
  const a = m.espace.objets.find((o) => o.id === 'a')!
  assert.equal(a.nom, 'A')
  assert.equal(a.couleur, '#123456')
  assert.deepEqual(a.def, { c: [3, 0, 0] })
  assert.deepEqual(resoudre(m.espace).droites.get('d')!.p, { x: 3, y: 0, z: 0 })
  assert.equal(e.objets[0].def && (e.objets[0].def as { c: number[] }).c[0], 1, 'la page d’avant n’est pas touchée (annuler)')
  // Un autre nom tapé : le nom reste (on modifie A, on ne le renomme pas).
  const m2 = modifierObjetEspace(e, { genre: 'objet', id: 'a' }, 'K(3 ; 0 ; 0)', false)
  assert.ok(m2.ok && m2.espace.objets[0].nom === 'A')
})

test('Modifier : illisible, autre famille, boucle → message (rien n’est changé) ; ordre refait quand un point utilise un point posé après', () => {
  const e = page([
    obj({ id: 'a', nom: 'A', sorte: 'point', def: { c: [1, 0, 0] } }),
    obj({ id: 'b', nom: 'B', sorte: 'point', def: { c: [0, 1, 0] } }),
    obj({ id: 'i', nom: 'I', sorte: 'point', def: { milieu: ['A', 'B'] } }),
    obj({ id: 'c', nom: 'C', sorte: 'point', def: { c: [0, 0, 4] } }),
  ])
  const ill = modifierObjetEspace(e, { genre: 'objet', id: 'a' }, 'A(1 ; 2', false)
  assert.ok(!ill.ok && ill.erreur.length > 10)
  const fam = modifierObjetEspace(e, { genre: 'objet', id: 'a' }, 'droite BC', false)
  assert.ok(!fam.ok && /On modifie le point A/.test(fam.erreur), JSON.stringify(fam))
  const boucle = modifierObjetEspace(e, { genre: 'objet', id: 'a' }, 'A milieu de [IB]', false)
  assert.ok(!boucle.ok && /I dépend de A/.test(boucle.erreur), JSON.stringify(boucle))
  const soi = modifierObjetEspace(e, { genre: 'objet', id: 'a' }, 'A milieu de [AB]', false)
  assert.ok(!soi.ok)
  // A devient le milieu de [BC] (C est posé après) : A passe après C, tout se résout.
  const m = modifierObjetEspace(e, { genre: 'objet', id: 'a' }, 'A milieu de [BC]', false)
  assert.ok(m.ok)
  if (!m.ok) return
  assert.deepEqual(m.espace.objets.map((o) => o.nom), ['B', 'C', 'A', 'I'])
  const r = resoudre(m.espace)
  assert.deepEqual(r.points.get('A'), { x: 0, y: 0.5, z: 2 })
  assert.deepEqual(r.points.get('I'), { x: 0, y: 0.75, z: 1 })
  assert.deepEqual(ordonnerObjets(e.objets), e.objets)
  // Plan par équation modifié ; refusé en 4e comme à la création.
  const p = page([obj({ id: 'p', nom: 'pi1', sorte: 'plan', def: { eq: [1, 1, 1, 3] } })])
  const mp = modifierObjetEspace(p, { genre: 'objet', id: 'p' }, 'pi1 : 2x + z = 4', false)
  assert.ok(mp.ok && JSON.stringify(mp.espace.objets[0].def) === JSON.stringify({ eq: [2, 0, 1, 4] }) && mp.espace.objets[0].nom === 'pi1')
  assert.ok(!modifierObjetEspace(p, { genre: 'objet', id: 'p' }, 'x + z = 4', true).ok)
})

test('Modifier une surface : même id, teinte, domaine, coupe ; paramètres gardés par nom ; fonction ↔ relation ; point posé', () => {
  const coupe = { id: 'c', axe: 'x' as const, params: { k: { v: 1, min: -3, max: 3, pas: 0.1 } }, animation: null }
  const f = { id: 's', nom: 'f', saisie: 'a·x² + y²', teinte: 'feu' as const, domaine: [-2, 2, -3, 3] as [number, number, number, number], params: { a: { v: 2, min: 0, max: 4, pas: 0.5 } }, animation: { nom: 'a', debut: 0 }, coupe, niveaux: true, points: [{ id: 'p', nom: 'P', params: { x: { v: 1, min: -2, max: 2, pas: 0.1 }, y: { v: 1, min: -3, max: 3, pas: 0.1 } }, animation: null }] }
  const e = page([], { surfaces: [f] })
  assert.equal(texteEdition(e, { genre: 'surface', id: 's' }), 'f(x ; y) = a·x² + y²')
  const m = modifierObjetEspace(e, { genre: 'surface', id: 's' }, 'f(x ; y) = a·x² - b·y²', false, 'rad', 1000)
  assert.ok(m.ok && !m.inchange)
  if (!m.ok) return
  const s = m.espace.surfaces![0]
  assert.equal(s.id, 's')
  assert.equal(s.nom, 'f')
  assert.equal(s.teinte, 'feu')
  assert.deepEqual(s.domaine, [-2, 2, -3, 3])
  assert.deepEqual(s.coupe, coupe)
  assert.equal(s.niveaux, true)
  assert.equal(s.points?.length, 1)
  assert.deepEqual(Object.keys(s.params!), ['a', 'b'])
  assert.equal(s.params!.a.max, 4, 'a garde ses bornes')
  assert.equal(s.animation, null, 'animation arrêtée')
  // « z = … » relu pareil ; même texte : rien ne change.
  assert.ok((modifierObjetEspace(e, { genre: 'surface', id: 's' }, 'z = a·x² + y²', false) as { inchange?: boolean }).inchange)
  // Fonction → relation : nom S1, boîte en z, points et lignes de niveau partis ; la coupe reste.
  const r = modifierObjetEspace(e, { genre: 'surface', id: 's' }, 'x² + y² + z² = 4', false)
  assert.ok(r.ok)
  if (!r.ok) return
  const sr = r.espace.surfaces![0]
  assert.ok(sr.relation && sr.nom === 'S1' && sr.id === 's' && sr.teinte === 'feu' && !sr.points && !sr.niveaux && sr.coupe)
  assert.deepEqual(sr.domaineZ, [-4, 4])
  assert.equal(texteEdition(r.espace, { genre: 'surface', id: 's' }), 'S1 : x² + y² + z² = 4')
  // Relation modifiée : z² = x² + y² (même nom).
  const r2 = modifierObjetEspace(r.espace, { genre: 'surface', id: 's' }, 'S1 : z² = x² + y²', false)
  assert.ok(r2.ok && r2.espace.surfaces![0].saisie === 'z² = x² + y²' && r2.espace.surfaces![0].nom === 'S1')
  // Un plan à la place d'une surface : autre famille.
  const pl = modifierObjetEspace(e, { genre: 'surface', id: 's' }, 'x + y + z = 1', false)
  assert.ok(!pl.ok && /On modifie la surface f/.test(pl.erreur))
  // Point posé sur f : P(1 ; 1) sur f → P(−1 ; 2) sur f (mêmes bornes) ; texte remis dans la case.
  assert.equal(texteEdition(e, { genre: 'point', surface: 's', id: 'p' }), 'P(1 ; 1) sur f')
  const mp = modifierObjetEspace(e, { genre: 'point', surface: 's', id: 'p' }, 'P(-1 ; 2) sur f', false)
  assert.ok(mp.ok)
  if (!mp.ok) return
  const p = mp.espace.surfaces![0].points![0]
  assert.ok(p.id === 'p' && p.nom === 'P' && p.params.x.v === -1 && p.params.y.v === 2 && p.params.x.min === -2)
})

console.log(`\n${n} tests réussis.`)
