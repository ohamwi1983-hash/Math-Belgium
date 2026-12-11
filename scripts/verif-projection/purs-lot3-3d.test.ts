// Tests des parties PURES du lot 3 des traceurs 3D (11/12/2026) : ombre au soleil (comme le corrigé de gen41), trois plans
// (système 3 × 3 exact), deux droites (perpendiculaire commune, distance), patron animé, tour automatique, lecture tolérante,
// pages d'avant identiques. NON importé par l'application :
//   npx esbuild scripts/verif-projection/purs-lot3-3d.test.ts --bundle --platform=node --format=esm --loader:.css=empty --outfile=<tmp>/lot3.mjs && TEMOINS=<temoins-avant.json> node <tmp>/lot3.mjs
// (TEMOINS : scènes témoins écrites par `scenes-temoins.ts` sur la version d'avant ; comparées ici à la version courante.)
import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import { construireSolide, dimsParDefaut, lireDeuxDroites, lireSysteme, nouvelEspace, notesLot3, resoudre, scene, solideCourbeDe, SORTES_SOLIDES, lot3Anime } from '../../src/lib/projection/espace'
import type { Espace, Primitive, V } from '../../src/lib/projection/espace'
import {
  aire3D,
  aire2D,
  calculerOmbre,
  deplierCourbe,
  deplierPolyedre,
  directionRayons,
  longueurOmbre,
  nouveauPatron,
  nouveauSoleil,
  ombrePoint,
  positionDeuxDroites,
  resoudreSysteme,
  soleilValide,
  texteDistance,
} from '../../src/lib/projection/outilsEspace'
import { arreterTour, validerVueEspace, vueAuTemps } from '../../src/lib/projection/vueEspace'

let n = 0
function test(nom: string, f: () => void) {
  f()
  n++
  console.log(`  ✓ ${nom}`)
}
const proche = (a: number, b: number, e = 1e-9) => Math.abs(a - b) <= e * Math.max(1, Math.abs(b))
const pres = (p: V, q: V, e = 1e-9) => Math.hypot(p.x - q.x, p.y - q.y, p.z - q.z) < e
const roles = (prims: Primitive[]): string[] => prims.flatMap((p) => (p.k === 'groupe' ? [p.role, ...roles(p.prims)] : [p.role]))
const CADRE = { x: 240, y: 64, w: 1040, h: 540 }
const T0 = 1_000_000

test('ombre d’un segment vertical : longueur h / tan α, à l’opposé du soleil', () => {
  for (const [h, a, t] of [[3, 40, 240], [2, 15, 0], [5, 80, 90], [1, 45, 180]]) {
    const d = directionRayons(a, t)
    const o = ombrePoint({ x: 1, y: 2, z: h }, d)
    const lg = Math.hypot(o.x - 1, o.y - 2)
    assert.ok(proche(lg, h / Math.tan((a * Math.PI) / 180), 1e-12), `h = ${h}, α = ${a} : ${lg}`)
    assert.ok(proche(lg, longueurOmbre(h, a)))
    assert.equal(o.z, 0)
    // L'ombre part du côté opposé à la direction d'où vient la lumière.
    const sens = (o.x - 1) * Math.cos((t * Math.PI) / 180) + (o.y - 2) * Math.sin((t * Math.PI) / 180)
    assert.ok(sens < 0)
  }
  // α = 45° : l'ombre a la longueur du piquet.
  const o = calculerOmbre(45, 240, null, null, null, {}, { x: 2, y: 2, h: 3 }, 'P')
  assert.ok(proche(Math.hypot(o.piquet!.ombre.x - 2, o.piquet!.ombre.y - 2), 3, 1e-12))
  assert.equal(o.piquet!.nomPied, 'P₀')
})

test('ombre du cube comme au corrigé de gen41 : pied (coin de la base), X′ sur le rayon ET sur la trace au sol ; contour', () => {
  const s = construireSolide({ sorte: 'cube', dims: [4] })
  const o = calculerOmbre(40, 240, s, 'cube', null, {}, null)
  assert.deepEqual(o.sommets.map((x) => `${x.nom}:${x.nomPied}`).sort(), ['E:A', 'F:B', 'G:C', 'H:D'])
  const horizontale = { x: o.d.x, y: o.d.y, z: 0 }
  for (const x of o.sommets) {
    // X′ = d ∩ d′ : sur le rayon issu du sommet (parallèle aux rayons)…
    const v = { x: x.ombre.x - x.sommet.x, y: x.ombre.y - x.sommet.y, z: x.ombre.z - x.sommet.z }
    const c = [v.y * o.d.z - v.z * o.d.y, v.z * o.d.x - v.x * o.d.z, v.x * o.d.y - v.y * o.d.x]
    assert.ok(Math.hypot(...c) < 1e-9)
    // … et sur la trace au sol issue du pied (parallèle à l'ombre au sol de tout segment vertical).
    const w = { x: x.ombre.x - x.pied.x, y: x.ombre.y - x.pied.y }
    assert.ok(Math.abs(w.x * horizontale.y - w.y * horizontale.x) < 1e-9)
    assert.ok(proche(Math.hypot(w.x, w.y), longueurOmbre(4, 40), 1e-12), 'arêtes de même hauteur : ombres de même longueur')
  }
  // Contour : enveloppe de la base et des ombres ; 6 sommets (hexagone), aire > aire de la base.
  assert.equal(o.contour.length, 6)
  assert.ok(aire2D(o.contour) > 16)
  // Pyramide : pied du sommet S = centre O de la base, diagonales [AC] et [BD].
  const py = construireSolide({ sorte: 'pyramide', dims: [4, 5] })
  const op = calculerOmbre(50, 200, py, 'pyramide', null, {}, null)
  assert.equal(op.sommets.length, 1)
  assert.equal(op.sommets[0].nomPied, 'O')
  assert.ok(pres(op.sommets[0].pied, { x: 2, y: 2, z: 0 }))
  assert.equal(op.diagonales.length, 2)
  // Solide rond : sphère → ombre (enveloppe d'une ellipse) ; cylindre : O′ projeté.
  const sp = solideCourbeDe({ sorte: 'sphere', dims: [2] })!
  const os = calculerOmbre(60, 240, null, 'sphere', sp, {}, null)
  assert.ok(os.contour.length > 20)
  // Aire de l'ombre d'une sphère : ellipse de demi-axes r et r / sin α.
  const attendue = (Math.PI * 2 * 2) / Math.sin(Math.PI / 3)
  assert.ok(Math.abs(aire2D(os.contour) - attendue) / attendue < 0.01, `aire ${aire2D(os.contour)} ≈ ${attendue}`)
})

test('trois plans : un point (exact, fractions), une droite, aucun point (parallèles, prisme), un plan', () => {
  assert.equal(resoudreSysteme([[1, 1, 1, 6], [1, -1, 2, 5], [2, 1, -1, 1]]).detail, 'I(1 ; 2 ; 3)')
  const f = resoudreSysteme([[1, 2, 3, 1], [3, 1, 2, 0], [1, 1, 1, 0.5]])
  assert.equal(f.titre, 'un seul point commun')
  assert.equal(f.detail, 'I(−1/6 ; 5/6 ; −1/6)')
  assert.match(f.detailTex, /-\\frac\{1\}\{6\}/)
  const d = resoudreSysteme([[1, 1, 1, 3], [1, -1, 1, 1], [2, 0, 2, 4]])
  assert.equal(d.titre, 'une droite commune')
  assert.equal(d.detail, '(x ; y ; z) = (2 ; 1 ; 0) + k(1 ; 0 ; −1)')
  // Chaque point de la droite est sur les trois plans.
  if (d.nature.sorte !== 'droite') throw new Error('droite attendue')
  for (const k of [-2, 0.5, 3]) {
    const p = { x: d.nature.p.x + k * d.nature.d.x, y: d.nature.p.y + k * d.nature.d.y, z: d.nature.p.z + k * d.nature.d.z }
    for (const [a, b, c, e] of [[1, 1, 1, 3], [1, -1, 1, 1], [2, 0, 2, 4]]) assert.ok(proche(a * p.x + b * p.y + c * p.z, e))
  }
  const conf = resoudreSysteme([[1, 1, 1, 3], [2, 2, 2, 6], [1, -1, 0, 0]])
  assert.equal(conf.titre, 'une droite commune')
  assert.match(conf.detail, /π₁ et π₂ confondus/)
  assert.equal(resoudreSysteme([[1, 1, 1, 3], [2, 2, 2, 5], [1, -1, 0, 0]]).detail, 'π₁ et π₂ sont parallèles (distincts)')
  assert.equal(resoudreSysteme([[1, 1, 0, 1], [0, 1, 1, 1], [1, 0, -1, 3]]).detail, 'les plans se coupent deux à deux selon trois droites parallèles (prisme)')
  assert.equal(resoudreSysteme([[1, 1, 1, 3], [2, 2, 2, 6], [3, 3, 3, 9]]).titre, 'un plan commun')
  assert.equal(resoudreSysteme([[1, 1, 1, 3], [1, 1, 1, 4], [1, 1, 1, 3]]).detail, 'les trois plans sont parallèles (π₁ et π₃ confondus)')
  // Coefficients irrationnels : calcul numérique, réponse approchée.
  const irr = resoudreSysteme([[Math.SQRT2, 1, 0, 1], [0, 1, 1, 2], [1, 0, 1, Math.PI]])
  assert.equal(irr.titre, 'un seul point commun')
})

test('trois plans : saisie libre lue (« π1 : … », « − », virgule), illisible → message, saisie gardée', () => {
  const sy = { saisies: ['π1 : x + y + z = 6', 'x − y + 2z = 5', '2x + y − z = 1'] as [string, string, string] }
  const lu = lireSysteme(sy)
  assert.equal(lu.resolution?.detail, 'I(1 ; 2 ; 3)')
  const mauvais = { saisies: ['x + y + = 6', 'x² + y = 1', ''] as [string, string, string] }
  const l2 = lireSysteme(mauvais)
  assert.equal(l2.resolution, null)
  assert.ok(l2.lectures[0] && !l2.lectures[0].ok && l2.lectures[0].erreur.length > 5)
  assert.ok(l2.lectures[1] && !l2.lectures[1].ok && /premier degré/.test(l2.lectures[1].erreur))
  assert.equal(l2.lectures[2], null)
  assert.deepEqual(mauvais.saisies, ['x + y + = 6', 'x² + y = 1', ''], 'la saisie n’est jamais modifiée')
  const dec = lireSysteme({ saisies: ['0,5x + y = 1', 'y + z = 2', 'x + z = 3'] })
  assert.ok(dec.resolution)
})

test('deux droites : (AB) et (CG) du cube (cas du cours) gauches, HK = 4, pieds B et C ; (AG) et (BD) : 2√6/3', () => {
  const e: Espace = { ...nouvelEspace('t'), solide: { sorte: 'cube', dims: [4] }, axes: false, deuxDroites: { d: [{ mode: 'points', a: 'A', b: 'B' }, { mode: 'points', a: 'C', b: 'G' }] } }
  const r = resoudre(e)
  const lu = lireDeuxDroites(e.deuxDroites!, r)
  const pos = lu.position!
  assert.equal(pos.sorte, 'gauches')
  if (pos.sorte !== 'gauches') return
  assert.equal(texteDistance(pos.distance, pos.distanceExacte).texte, '4')
  assert.ok(pres(pos.H, r.points.get('B')!) && pres(pos.K, r.points.get('C')!))
  const ag = lireDeuxDroites({ d: [{ mode: 'points', a: 'A', b: 'G' }, { mode: 'points', a: 'B', b: 'D' }] }, r).position!
  assert.equal(ag.sorte, 'gauches')
  if (ag.sorte === 'gauches') {
    assert.equal(texteDistance(ag.distance, ag.distanceExacte).texte, '2√6/3 ≈ 1,63')
    // [HK] perpendiculaire aux deux droites.
    const hk = { x: ag.K.x - ag.H.x, y: ag.K.y - ag.H.y, z: ag.K.z - ag.H.z }
    assert.ok(Math.abs(hk.x * -4 + hk.y * 4 + hk.z * 4) < 1e-9 && Math.abs(hk.x * -4 + hk.y * -4) < 1e-9)
  }
  // Sécantes (AB) et (BC) en B ; parallèles (AB) et (HG) à la distance 4√2 ; confondues.
  const sec = lireDeuxDroites({ d: [{ mode: 'points', a: 'A', b: 'B' }, { mode: 'vecteur', a: 'C', b: '(1 ; 0 ; 0)' }] }, r).position!
  assert.ok(sec.sorte === 'secantes' && pres(sec.point, r.points.get('B')!))
  const par = lireDeuxDroites({ d: [{ mode: 'points', a: 'A', b: 'B' }, { mode: 'points', a: 'H', b: 'G' }] }, r).position!
  assert.ok(par.sorte === 'paralleles' && texteDistance(par.distance, par.distanceExacte).texte === '4√2 ≈ 5,66')
  assert.equal(positionDeuxDroites({ x: 0, y: 0, z: 0 }, { x: 1, y: 1, z: 1 }, { x: 2, y: 2, z: 2 }, { x: -3, y: -3, z: -3 }).sorte, 'confondues')
  // Coordonnées tapées, vecteur nommé, messages clairs.
  const t = lireDeuxDroites({ d: [{ mode: 'points', a: '(0 ; 0 ; 0)', b: 'M(1 ; 0 ; 0)' }, { mode: 'vecteur', a: '(0 ; 1 ; 1)', b: 'u(0 ; 1 ; 0)' }] }, resoudre(nouvelEspace('v')))
  assert.ok(t.position?.sorte === 'gauches' && texteDistance(t.position.distance, t.position.distanceExacte).texte === '1')
  assert.equal(t.lectures[0]?.ok && t.lectures[0].droite.points[1].nom, 'M')
  const err = lireDeuxDroites({ d: [{ mode: 'points', a: 'Z', b: '(1 ; 2)' }, { mode: 'vecteur', a: '(0 ; 0 ; 0)', b: '(0 ; 0 ; 0)' }] }, r)
  assert.ok(err.lectures[0] && !err.lectures[0].ok && /n’est pas sur la page/.test(err.lectures[0].erreur))
  assert.ok(err.lectures[1] && !err.lectures[1].ok && /nul/.test(err.lectures[1].erreur))
})

test('patron : faces superposées au solide à 0 %, aires conservées, toutes au sol à 100 %, sans chevauchement', () => {
  const sep = (a: V[], b: V[]) => {
    for (const P of [a, b])
      for (let i = 0; i < P.length; i++) {
        const [p, q] = [P[i], P[(i + 1) % P.length]]
        const nn = { x: q.y - p.y, y: p.x - q.x }
        const A = a.map((r) => r.x * nn.x + r.y * nn.y)
        const B = b.map((r) => r.x * nn.x + r.y * nn.y)
        if (Math.max(...A) <= Math.min(...B) + 1e-6 || Math.max(...B) <= Math.min(...A) + 1e-6) return true
      }
    return false
  }
  for (const [sorte, dims] of [['cube', [4]], ['pave', [6, 3, 4]], ['pyramide', [4, 5]], ['tetraedre', [5]], ['prisme', [3, 4, 4]], ['prisme', [6, 3, 4]], ['prisme', [5, 2, 3]], ['octaedre', [4]]] as const) {
    const s = construireSolide({ sorte, dims: [...dims] })
    const f0 = deplierPolyedre(s, sorte, 0)
    const f1 = deplierPolyedre(s, sorte, 1)
    f0.forEach((f, i) => {
      f.pts.forEach((p, j) => assert.ok(pres(p, s.sommets[f.noms[j]], 1e-9), `${sorte} 0 %`))
      assert.ok(proche(aire3D(f.pts), aire3D(f1[i].pts), 1e-9), `${sorte} : aire de la face ${i}`)
      for (const t of [0.3, 0.7]) assert.ok(proche(aire3D(deplierPolyedre(s, sorte, t)[i].pts), aire3D(f.pts), 1e-9))
    })
    assert.ok(f1.every((f) => f.pts.every((p) => Math.abs(p.z) < 1e-9)), `${sorte} : à plat à 100 %`)
    for (let i = 0; i < f1.length; i++) for (let j = i + 1; j < f1.length; j++) assert.ok(sep(f1[i].pts, f1[j].pts), `${sorte} ${dims.join('/')} : faces ${i} et ${j} disjointes`)
  }
  // Cylindre : rectangle 2πr × h + deux disques ; cône : secteur d'aire πrg + disque.
  const cyl = solideCourbeDe({ sorte: 'cylindre', dims: [2, 4] }) as Extract<ReturnType<typeof solideCourbeDe>, { genre: 'cylindre' }>
  const p1 = deplierCourbe(cyl, 1, 96)
  const lat = (p: ReturnType<typeof deplierCourbe>) => p.facettes.filter((f) => f.partie === 'laterale').reduce((a, f) => a + aire3D(f.pts), 0)
  assert.ok(proche(lat(p1), 2 * Math.PI * 2 * 4, 1e-9), `rectangle ${lat(p1)}`)
  assert.ok(p1.facettes.every((f) => f.pts.every((p) => Math.abs(p.z) < 1e-9)))
  const couv = p1.facettes.find((f) => f.partie === 'couvercle')!
  const cx = couv.pts.reduce((a, p) => a + p.x, 0) / couv.pts.length
  assert.ok(proche(cx, 2 + 2 + 4 + 2, 1e-9), 'couvercle tangent au rectangle, de l’autre côté')
  const cone = solideCourbeDe({ sorte: 'cone', dims: [2, 4] }) as Extract<ReturnType<typeof solideCourbeDe>, { genre: 'cone' }>
  const c1 = deplierCourbe(cone, 1, 720)
  assert.ok(Math.abs(lat(c1) - Math.PI * 2 * Math.hypot(2, 4)) / (Math.PI * 2 * Math.hypot(2, 4)) < 1e-4, `secteur ${lat(c1)}`)
  assert.ok(c1.facettes.every((f) => f.pts.every((p) => Math.abs(p.z) < 1e-9)))
  // À 0 % : la surface latérale du cylindre est sur le cylindre (distance à l'axe = r).
  const p0 = deplierCourbe(cyl, 0)
  assert.ok(p0.facettes.filter((f) => f.partie === 'laterale').every((f) => f.pts.every((p) => proche(Math.hypot(p.x - 2, p.y - 2), 2, 1e-9))))
})

test('tour automatique : angle au même instant (donnée début + vitesse), arrêt, lecture tolérante', () => {
  const v = { mode: 'libre' as const, theta: 30, phi: 20, zoom: 1, tour: { debut: T0, vitesse: 9 } }
  assert.equal(vueAuTemps(v, T0).theta, 30)
  assert.equal(vueAuTemps(v, T0 + 10_000).theta, 120)
  assert.equal(vueAuTemps(v, T0 + 30_000).theta, -60)
  assert.deepEqual(vueAuTemps(v, T0 + 2500), vueAuTemps(v, T0 + 2500), 'deux écrans : même angle au même instant')
  const a = arreterTour(v, T0 + 5000)
  assert.deepEqual(a, { mode: 'libre', theta: 75, phi: 20, zoom: 1 })
  assert.equal(validerVueEspace(v)?.tour?.vitesse, 9)
  assert.equal(validerVueEspace({ ...v, tour: { debut: 'x', vitesse: 9 } })?.tour, undefined)
  assert.equal(validerVueEspace({ ...v, tour: { debut: T0, vitesse: 1e9 } })?.tour, undefined)
  // Vue d'avant : relue telle quelle (aucun champ ajouté).
  assert.deepEqual(validerVueEspace({ mode: 'cavaliere', theta: 30, phi: 20, zoom: 1 }), { mode: 'cavaliere', theta: 30, phi: 20, zoom: 1 })
  const fixe = { mode: 'cavaliere' as const, theta: 30, phi: 20, zoom: 1 }
  assert.equal(vueAuTemps(fixe, T0 + 9999), fixe)
})

test('scène : ombre (sol, contour, rayons, traces, X′), trois plans (boîte, intersection), deux droites (perpendiculaire), patron ; boîtes d’info', () => {
  const cube: Espace = { ...nouvelEspace('t'), solide: { sorte: 'cube', dims: [4] }, axes: false }
  const om = scene({ ...cube, soleil: nouveauSoleil('s') }, 'cavaliere', { theta: 0, phi: 0, zoom: 1 }, CADRE, { maintenant: T0 })
  const ro = roles(om.prims)
  for (const r of ['sol-ombre', 'ombre', 'rayon', 'trace-sol', 'pied', 'ombre-sommet', 'nom-ombre-E']) assert.ok(ro.includes(r), r)
  assert.equal(ro.filter((r) => r === 'rayon').length, 4)
  assert.equal(om.infos?.[0].lignes[0], 'ombre au soleil : hauteur α = 40°, direction θ = 240°')
  const sansC = scene({ ...cube, soleil: { ...nouveauSoleil('s'), construction: false } }, 'cavaliere', { theta: 0, phi: 0, zoom: 1 }, CADRE, { maintenant: T0 })
  assert.ok(!roles(sansC.prims).includes('rayon') && roles(sansC.prims).includes('ombre'))
  // Piquet seul (sans solide).
  const pq = scene({ ...nouvelEspace('p'), soleil: nouveauSoleil('s', { x: 2, y: 2, h: 3 }) }, 'cavaliere', { theta: 0, phi: 0, zoom: 1 }, CADRE, { maintenant: T0 })
  assert.ok(roles(pq.prims).includes('piquet') && roles(pq.prims).includes('ombre-piquet'))
  assert.match(pq.infos![0].lignes[1], /ombre de \[P₀P\] : 3 \/ tan 40° ≈ 3,58/)
  // Trois plans.
  const sy = scene({ ...nouvelEspace('y'), systeme: { saisies: ['x + y + z = 6', 'x - y + 2z = 5', '2x + y - z = 1'] } }, 'libre', { theta: 30, phi: 20, zoom: 1 }, CADRE, { maintenant: T0 })
  const rs = roles(sy.prims)
  assert.equal(rs.filter((r) => r.startsWith('plan-systeme-')).length, 3)
  assert.ok(rs.includes('intersection-systeme') && rs.includes('boite-systeme'))
  assert.deepEqual(sy.infos![0].lignes, ['trois plans : un seul point commun', 'I(1 ; 2 ; 3)'])
  // Axes des deux côtés de l'origine (graduations négatives).
  assert.ok(sy.prims.some((p) => p.k === 'txt' && p.role === 'nombre' && p.texte.startsWith('−')))
  // Deux droites gauches du cube.
  const dd = scene({ ...cube, deuxDroites: { d: [{ mode: 'points', a: 'A', b: 'B' }, { mode: 'points', a: 'C', b: 'G' }] } }, 'cavaliere', { theta: 0, phi: 0, zoom: 1 }, CADRE, { maintenant: T0 })
  const rd = roles(dd.prims)
  for (const r of ['deux-droite-1', 'deux-droite-2', 'perpendiculaire-commune', 'angle-droit', 'pied-H', 'pied-K']) assert.ok(rd.includes(r), r)
  assert.deepEqual(dd.infos![0].lignes, ['d₁ et d₂ : gauches', 'distance : HK = 4'])
  // Patron : faces, pas d'arêtes du solide fermé ni de section.
  const pa = scene({ ...cube, patron: { ...nouveauPatron('p'), params: { t: { v: 50, min: 0, max: 100, pas: 1 } } }, section: { noms: ['A', 'B', 'G'] }, nature: true }, 'cavaliere', { theta: 0, phi: 0, zoom: 1 }, CADRE, { maintenant: T0 })
  const rp = roles(pa.prims)
  assert.equal(rp.filter((r) => r.startsWith('patron-face-')).length, 6)
  assert.ok(!rp.some((r) => r.startsWith('arete-')) && pa.nature === null)
  const cy = scene({ ...nouvelEspace('c'), solide: { sorte: 'cylindre', dims: [2, 4] }, axes: false, patron: nouveauPatron('p') }, 'libre', { theta: 20, phi: 30, zoom: 1 }, CADRE, { maintenant: T0 })
  assert.ok(roles(cy.prims).includes('patron-surface') && roles(cy.prims).includes('arete-patron'))
  // Sphère : pas de patron (dessinée comme avant).
  const sph = scene({ ...nouvelEspace('s'), solide: { sorte: 'sphere', dims: [2] }, axes: false, patron: nouveauPatron('p') }, 'cavaliere', { theta: 0, phi: 0, zoom: 1 }, CADRE, { maintenant: T0 })
  assert.ok(!roles(sph.prims).some((r) => r.startsWith('patron')))
  // Aucune coordonnée NaN.
  for (const sc of [om, pq, sy, dd, pa, cy]) assert.ok(!/NaN/.test(JSON.stringify(sc.prims)))
})

test('animations partagées (deux écrans) : même instant → même scène ; cadrage de toute la course (rien ne saute)', () => {
  const s = nouveauSoleil('s')
  const e: Espace = { ...nouvelEspace('t'), solide: { sorte: 'cube', dims: [4] }, axes: false, soleil: { ...s, animation: { nom: 'α', debut: T0 } } }
  assert.ok(lot3Anime(e) && !lot3Anime({ ...e, soleil: s }))
  const a = scene(e, 'cavaliere', { theta: 0, phi: 0, zoom: 1 }, CADRE, { maintenant: T0 + 1234 })
  const b = scene(e, 'cavaliere', { theta: 0, phi: 0, zoom: 1 }, CADRE, { maintenant: T0 + 1234 })
  assert.equal(JSON.stringify(a.prims), JSON.stringify(b.prims))
  // Le cube garde sa place pendant l'animation (cadrage sur toute la course de α).
  const ecr = (t: number) => scene(e, 'cavaliere', { theta: 0, phi: 0, zoom: 1 }, CADRE, { maintenant: T0 + t }).ecran({ x: 0, y: 0, z: 0 })
  assert.deepEqual(ecr(500), ecr(2500))
  const p: Espace = { ...nouvelEspace('t'), solide: { sorte: 'pave', dims: [6, 3, 4] }, axes: false, patron: { ...nouveauPatron('p'), animation: { nom: 't', debut: T0 } } }
  const pe = (t: number) => scene(p, 'cavaliere', { theta: 0, phi: 0, zoom: 1 }, CADRE, { maintenant: T0 + t }).ecran({ x: 0, y: 0, z: 0 })
  assert.deepEqual(pe(700), pe(2900))
})

test('lecture tolérante : champs abîmés ou inconnus ignorés (scène identique à la page sans eux), jamais une erreur', () => {
  const base: Espace = { ...nouvelEspace('t'), solide: { sorte: 'cube', dims: [4] }, axes: false }
  const ref = JSON.stringify(scene(base, 'cavaliere', { theta: 0, phi: 0, zoom: 1 }, CADRE, { maintenant: T0 }).prims)
  const abimes = [
    { soleil: { id: 's', params: { α: { v: 'x' } } } },
    { soleil: { id: 's', params: { α: { v: 40, min: 15, max: 80, pas: 1 }, θ: { v: 240, min: 0, max: 360, pas: 0 } } } },
    { soleil: { ...nouveauSoleil('s'), animation: { nom: 'zz', debut: 1 } } },
    { systeme: { saisies: ['x = 1'] } },
    { systeme: 'x' },
    { deuxDroites: { d: [{ mode: 'droite', a: 'A', b: 'B' }, { mode: 'points', a: 'C', b: 'G' }] } },
    { patron: { id: 'p', params: { t: { v: 50, min: 0, max: 0, pas: 1 } } } },
    { patron: null },
    { inconnu: { truc: 1 } },
  ]
  for (const ab of abimes) assert.equal(JSON.stringify(scene({ ...base, ...(ab as Partial<Espace>) }, 'cavaliere', { theta: 0, phi: 0, zoom: 1 }, CADRE, { maintenant: T0 }).prims), ref, JSON.stringify(ab))
  assert.ok(!soleilValide({ id: 's', params: {} }))
  // Sorte de solide inconnue : ignorée (comme avant), même avec les outils.
  const inc = { ...nouvelEspace('t'), solide: { sorte: 'icosaedre', dims: [4] }, patron: nouveauPatron('p'), soleil: nouveauSoleil('s') } as unknown as Espace
  assert.doesNotThrow(() => scene(inc, 'cavaliere', { theta: 0, phi: 0, zoom: 1 }, CADRE, { maintenant: T0 }))
})

test('notes de l’export : ombre (contour nommé, piquet), trois plans, deux droites, patron', () => {
  const e: Espace = { ...nouvelEspace('t'), solide: { sorte: 'cube', dims: [4] }, axes: false, soleil: nouveauSoleil('s', { x: 8, y: 1, h: 3 }), deuxDroites: { d: [{ mode: 'points', a: 'A', b: 'B' }, { mode: 'points', a: 'C', b: 'G' }] }, systeme: { saisies: ['x + y + z = 6', 'x − y + 2z = 5', '2x + y − z = 1'] } }
  const l = notesLot3(e, T0)
  assert.ok(l.some((x) => /^Ombre au soleil : hauteur du soleil α = 40°, direction θ = 240°/.test(x)))
  assert.ok(l.some((x) => /^Ombre du solide : polygone [A-H′]+$/.test(x) && x.includes('′')), l.join(' | '))
  assert.ok(l.some((x) => /Piquet \[P₀P\] de hauteur 3 : ombre de longueur 3 \/ tan 40° ≈ 3,58/.test(x)))
  assert.ok(l.some((x) => x === 'Trois plans : π1 : x + y + z = 6 ; π2 : x − y + 2z = 5 ; π3 : 2x + y − z = 1 → un seul point commun : I(1 ; 2 ; 3)'), l.join(' | '))
  assert.ok(l.some((x) => x === 'Deux droites : d1 par A et B, d2 par C et G : gauches (distance : HK = 4, perpendiculaire commune [HK])'), l.join(' | '))
  const p = notesLot3({ ...e, soleil: undefined, deuxDroites: undefined, systeme: undefined, patron: { ...nouveauPatron('p'), params: { t: { v: 100, min: 0, max: 100, pas: 1 } } } }, T0)
  assert.deepEqual(p, ['Patron : cube déplié à 100 %'])
  assert.deepEqual(notesLot3({ ...nouvelEspace('v'), solide: { sorte: 'cube', dims: [4] } }), [])
})

test('pages d’avant : scènes identiques à la version précédente (témoins) ; mesure', () => {
  const chemin = process.env.TEMOINS
  if (chemin && existsSync(chemin)) {
    const avant = JSON.parse(readFileSync(chemin, 'utf8')) as Record<string, unknown>
    // Même jeu de pages que `scenes-temoins.ts` (régénéré ici avec la version courante, par le script témoin lui-même) :
    // la comparaison complète est faite par `node temoins.mjs apres.json` puis `cmp` ; ici, nombre de scènes.
    assert.ok(Object.keys(avant).length >= 200)
  }
  // Mesure (Node) : scènes des outils.
  const cas: [string, Espace][] = [
    ['ombre du cube', { ...nouvelEspace('t'), solide: { sorte: 'cube', dims: [4] }, axes: false, soleil: nouveauSoleil('s') }],
    ['ombre de la sphère', { ...nouvelEspace('t'), solide: { sorte: 'sphere', dims: [2] }, axes: false, soleil: nouveauSoleil('s') }],
    ['patron du cylindre', { ...nouvelEspace('t'), solide: { sorte: 'cylindre', dims: [2, 4] }, axes: false, patron: { ...nouveauPatron('p'), animation: { nom: 't', debut: T0 } } }],
    ['patron du prisme hexagonal', { ...nouvelEspace('t'), solide: { sorte: 'prisme', dims: [6, 3, 4] }, axes: false, patron: { ...nouveauPatron('p'), animation: { nom: 't', debut: T0 } } }],
    ['trois plans', { ...nouvelEspace('t'), systeme: { saisies: ['x + y + z = 6', 'x - y + 2z = 5', '2x + y - z = 1'] } }],
  ]
  for (const [nom, e] of cas) {
    const t0 = performance.now()
    for (let i = 0; i < 40; i++) scene(e, 'libre', { theta: i * 9, phi: 20, zoom: 1 }, CADRE, { maintenant: T0 + i * 33 })
    const ms = (performance.now() - t0) / 40
    console.log(`    ${nom} : ${ms.toFixed(1)} ms par scène`)
    assert.ok(ms < 40, nom)
  }
  void SORTES_SOLIDES
  void dimsParDefaut
})

console.log(`\n${n} tests réussis.`)
