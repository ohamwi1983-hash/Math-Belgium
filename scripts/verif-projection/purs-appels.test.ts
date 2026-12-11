// Tests des parties PURES des ajouts du professeur au lot 3 du traceur 2D (11/12/2026, `lib/projection/appelsFonctions.ts`) :
// courbe cachée sans être supprimée (ce qui s'appuie sur elle n'est pas dessiné), fonction construite à partir d'autres (appels,
// composition, f′, curseurs de la fonction citée, dépendance vivante, boucle, fonction retirée), ancienne lecture gardée (a(x + 1) avec
// un curseur, page sans `appels`). NON importé par l'application :
//   npx esbuild scripts/verif-projection/purs-appels.test.ts --bundle --platform=node --format=esm --loader:.css=empty --outfile=<tmp>/appels.mjs && node <tmp>/appels.mjs
import assert from 'node:assert/strict'
import { appelsDe, boucleAppels, elementsAffiches, enregistrerFonctionsPage, latexAppels, lireAppels, parametresAppels, resoudreAppels, traceAppels } from '../../src/lib/projection/appelsFonctions'
import type { Courbe, ElementAnnotation, PageBlanche } from '../../src/lib/projection/annotations'
import { fonctionCourbe } from '../../src/lib/projection/traceurEnrichi'
import { asymptotesCourbe } from '../../src/lib/projection/analyse'
import { courbeCachee } from '../../src/lib/projection/suites'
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
const E = (...l: unknown[]) => l as ElementAnnotation[]
const valeur = (c: Courbe, elements: ElementAnnotation[], x: number) => {
  enregistrerFonctionsPage(elements)
  return fonctionCourbe(c, page)!(x)
}

console.log('Courbe cachée')
test('rien de caché : la même liste (même objet) — une ancienne page ne change pas', () => {
  const l = E(courbe('f', 'f', 'x^2'), { genre: 'tangente', id: 't', courbe: 'f', x: 1, triangle: false, couleur: '#000' })
  assert.equal(elementsAffiches(l), l)
})
test('courbe cachée : elle et ses outils (tangente, aire, asymptotes via la courbe, résolution, transformée) ne sont pas dessinés', () => {
  const f = courbe('f', 'f', 'x^2', { masquee: true })
  const g = courbe('g', 'g', 'x')
  const l = E(
    f,
    g,
    { genre: 'tangente', id: 't', courbe: 'f', x: 1, triangle: false, couleur: '#000' },
    { genre: 'aire', id: 'a', courbe: 'g', courbe2: 'f', mode: 'entre', a: 0, b: 1, integrale: false },
    { genre: 'resolution', id: 'r', f: 'g', g: 'f', relation: '<' },
    { genre: 'transformee', id: 'tr', courbe: 'f', transformation: 'symetrieX', params: {}, nom: 'h', couleur: '#000' },
    { genre: 'tangente', id: 't2', courbe: 'g', x: 1, triangle: false, couleur: '#000' },
  )
  assert.deepEqual(
    elementsAffiches(l).map((e) => e.id),
    ['g', 't2'],
  )
  assert.ok(courbeCachee(l, 'f') && !courbeCachee(l, 'g'))
})

console.log('Lecture des appels')
test('f(x)/g(x), 2f(x) + g(x), f(g(x)), f(x − 1), f(x)² : appels lus', () => {
  const noms = ['f', 'g', 'h']
  assert.deepEqual(lireAppels('f(x)/g(x)', noms)!.appels, ['f', 'g'])
  assert.deepEqual(lireAppels('h(x) = 2f(x) + g(x)', noms)!.appels, ['f', 'g'])
  assert.deepEqual(lireAppels('f(g(x))', noms)!.appels, ['f', 'g'])
  assert.deepEqual(lireAppels('f(x-1)', noms)!.appels, ['f'])
  assert.deepEqual(lireAppels('f(x)^2+1', noms)!.appels, ['f'])
  assert.deepEqual(lireAppels('f′(x)', noms)!.derivees, ['f'])
})
test('ambiguïtés : a(x + 1) (curseur a) reste un produit ; k(x − 2)² sans courbe k : « k n’existe pas » mais lu comme avant', () => {
  assert.deepEqual(lireAppels('a(x+1)', ['f', 'g'])!.appels, [])
  const k = lireAppels('k(x-2)^2+1', ['f'])!
  assert.deepEqual(k.appels, [])
  assert.deepEqual(k.inconnus, ['k'])
  assert.deepEqual(lireAppels('f*(x+1)', ['f'])!.appels, [], 'f × (x + 1) écrit avec « * » reste un produit')
  assert.deepEqual(lireAppels('x^2', ['f'])!.appels, [])
})
test('curseurs : les noms appelés et f′ n’en sont pas ; a, b oui', () => {
  assert.deepEqual(parametresAppels('a*f(x) + b', ['f']), ['a', 'b'])
  assert.deepEqual(parametresAppels('f′(x) + g(x)', ['f', 'g']), [])
})
test('LaTeX tel que tapé : f(x)/g(x), f′(x)', () => {
  assert.equal(latexAppels('f(x)/g(x)', ['f', 'g'], 'rad'), '\\dfrac{f\\left(x\\right)}{g\\left(x\\right)}')
  assert.equal(latexAppels('f′(x)', ['f'], 'rad'), "f'\\left(x\\right)")
  assert.equal(latexAppels('2f(x)+g(x)', ['f', 'g'], 'rad'), '2\\,f\\left(x\\right) + g\\left(x\\right)')
})

console.log('Calcul')
const f = courbe('cf', 'f', 'x^2')
const g = courbe('cg', 'g', 'e^x')
test('h(x) = f(x)/g(x) avec f(x) = x², g(x) = eˣ : h(1) = 1/e, h(2) = 4/e²', () => {
  const h = courbe('ch', 'h', 'f(x)/g(x)', { appels: ['f', 'g'] })
  const l = E(f, g, h)
  proche(valeur(h, l, 1), 1 / Math.E)
  proche(valeur(h, l, 2), 4 / Math.E ** 2)
})
test('composition f(g(x)), translation f(x − 1), 2f(x) + g(x), dérivée f′(x)', () => {
  const l = E(f, g)
  proche(valeur(courbe('c1', 'h', 'f(g(x))', { appels: ['f', 'g'] }), [...l, courbe('c1', 'h', 'f(g(x))', { appels: ['f', 'g'] })], 1), Math.E ** 2)
  proche(valeur(courbe('c2', 'h', 'f(x-1)', { appels: ['f'] }), [...l, courbe('c2', 'h', 'f(x-1)', { appels: ['f'] })], 3), 4)
  proche(valeur(courbe('c3', 'h', '2f(x)+g(x)', { appels: ['f', 'g'] }), [...l, courbe('c3', 'h', '2f(x)+g(x)', { appels: ['f', 'g'] })], 0), 1)
  proche(valeur(courbe('c4', 'h', 'f′(x)', { appels: ['f'] }), [...l, courbe('c4', 'h', 'f′(x)', { appels: ['f'] })], 3), 6, 1e-7)
})
test('dépendance vivante : f modifiée → h suit ; curseur a de f (et son animation) agit dans h', () => {
  const h = courbe('ch', 'h', 'f(x)+1', { appels: ['f'] })
  proche(valeur(h, E(f, h), 2), 5)
  const f2 = courbe('cf', 'f', 'x^3')
  proche(valeur(h, E(f2, h), 2), 9)
  const fa = courbe('cf', 'f', 'a*x', { params: { a: { v: 3, min: -5, max: 5, pas: 0.5 } } })
  proche(valeur(h, E(fa, h), 2), 7)
  const fanime = { ...fa, animation: { nom: 'a', debut: Date.now() - 1500 } }
  enregistrerFonctionsPage(E(fanime, h))
  const r = resoudreAppels(h, 'rad', Date.now())
  assert.ok(r.ok && Math.abs(r.f(2) - 7) > 1e-6, 'pendant l’animation de a, h change')
})
test('curseurs propres de h : h(x) = b·f(x)', () => {
  const h = courbe('ch', 'h', 'b*f(x)', { appels: ['f'], params: { b: { v: 2, min: -5, max: 5, pas: 0.5 } } })
  proche(valeur(h, E(f, h), 3), 18)
})
test('fonction citée cachée : toujours utilisable ; fonction citée retirée : h pas tracée, message', () => {
  const h = courbe('ch', 'h', 'f(x)+1', { appels: ['f'] })
  proche(valeur(h, E({ ...f, masquee: true }, h), 2), 5)
  enregistrerFonctionsPage(E(h))
  const r = resoudreAppels(h, 'rad')
  assert.ok(!r.ok && r.erreur === 'f n’existe plus sur cette page : h n’est pas tracée.')
  assert.equal(fonctionCourbe(h, page), null)
  assert.deepEqual(traceAppels(h, 'rad', repereVue(page)).polylignes, [])
})
test('boucles : « h utilise h : impossible », f ↔ g', () => {
  assert.equal(boucleAppels('h', { h: ['h'] }), 'h utilise h : impossible.')
  assert.equal(boucleAppels('f', { f: ['g'], g: ['f'] }), 'f utilise g, qui utilise f : impossible.')
  assert.equal(boucleAppels('h', { h: ['f', 'g'], f: [], g: ['f'] }), null)
  const h = courbe('ch', 'h', 'h(x)+1', { appels: ['h'] })
  enregistrerFonctionsPage(E(h))
  const r = resoudreAppels(h, 'rad')
  assert.ok(!r.ok && /h utilise h/.test(r.erreur))
  const ff = courbe('cf', 'f', 'g(x)', { appels: ['g'] })
  const gg = courbe('cg', 'g', 'f(x)', { appels: ['f'] })
  enregistrerFonctionsPage(E(ff, gg))
  const r2 = resoudreAppels(ff, 'rad')
  assert.ok(!r2.ok && /impossible/.test(r2.erreur))
})
test('asymptotes de h(x) = 1/f(x) avec f(x) = x − 2 : AV x = 2 (arbre développé)', () => {
  const f1 = courbe('cf', 'f', 'x-2')
  const h = courbe('ch', 'h', '1/f(x)', { appels: ['f'] })
  enregistrerFonctionsPage(E(f1, h))
  const as = asymptotesCourbe(h, page)
  assert.ok(as.some((a) => a.sorte === 'AV' && a.latex === 'x = 2'), JSON.stringify(as))
})

console.log('Anciennes pages')
test('courbe sans « appels » : lue comme avant (f(x) = a curseur × (x + 1), même si une courbe f existe)', () => {
  const ancienne = courbe('c9', 'g', 'a(x+1)', { params: { a: { v: 2, min: -5, max: 5, pas: 0.5 } } })
  proche(valeur(ancienne, E(f, ancienne), 1), 4)
  const ambig = courbe('c8', 'g', 'f(x+1)', { params: { f: { v: 3, min: -5, max: 5, pas: 0.5 } } })
  proche(valeur(ambig, E(f, ambig), 1), 6, 1e-12)
  assert.deepEqual(appelsDe(ambig), [])
  assert.deepEqual(appelsDe({ appels: 'f' as unknown as string[] }), [])
})

console.log(`\n${n} tests réussis.`)
