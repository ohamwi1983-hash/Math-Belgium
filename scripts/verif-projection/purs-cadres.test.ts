// Tests des parties PURES des cadres déplaçables du traceur 2D (11/12/2026, `lib/projection/cadres.ts`) : position lue / écrite
// (lecture tolérante), bornage dans la page, retour à la place automatique, nettoyage des boîtes disparues, ancienne page sans
// élément `cadres` identique (lecture), positions des boîtes disparues gardées, clés préfixées par calque, nom accessible,
// « Annuler » avec le vrai magasin.
// NON importé par l'application :
//   npx esbuild scripts/verif-projection/purs-cadres.test.ts --bundle --platform=node --format=esm --loader:.css=empty --outfile=<tmp>/cadres.mjs && node <tmp>/cadres.mjs
import assert from 'node:assert/strict'
import { avecPosition, bornerCadre, BORDS_CADRE, cadresDe, cleCadre, nomCadre, placeCadre, positionsCadres, SEUIL_NETTOYAGE } from '../../src/lib/projection/cadres'
import type { CadresPage } from '../../src/lib/projection/cadres'
import { valider } from '../../src/lib/projection/annotations'
import { MagasinAnnotations } from '../../src/components/projection/magasinAnnotations'
import type { Courbe, ElementAnnotation } from '../../src/lib/projection/annotations'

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
const E = (...l: unknown[]) => l as ElementAnnotation[]
const courbe = (id: string, nom: string, saisie: string, extra: Partial<Courbe> = {}): Courbe => ({ genre: 'courbe', id, nom, saisie, couleur: '#1d52a8', epaisseur: 5, ...extra })

console.log('Position lue / écrite')
test('aucun élément « cadres » : {} (places automatiques)', () => {
  assert.deepEqual(positionsCadres(E(courbe('c1', 'f', 'x^2'))), {})
  assert.equal(cadresDe(E(courbe('c1', 'f', 'x^2'))), null)
  assert.deepEqual(positionsCadres(null), {})
  assert.deepEqual(positionsCadres(undefined), {})
})
test('lecture tolérante : positions abîmées ignorées, jamais une erreur', () => {
  const l = E({ genre: 'cadres', id: 'k1', positions: { 'tr:a1': [100, 200], 'tr:x': [NaN, 2], 'tr:y': 'abc', 'tr:z': [1], '': [1, 2], 'tr:w': [1, 2, 3], 'tr:inf': [Infinity, 1] } })
  assert.deepEqual(positionsCadres(l), { 'tr:a1': [100, 200] })
  assert.deepEqual(positionsCadres(E({ genre: 'cadres', id: 'k1', positions: 'rien' })), {})
  assert.deepEqual(positionsCadres(E({ genre: 'cadres', id: 'k1' })), {})
  assert.equal(cadresDe(E({ genre: 'cadres', positions: {} })), null, 'sans id : ignoré')
  assert.deepEqual(positionsCadres(E(null, 3, 'x', { genre: 'cadres', id: 'k', positions: { 'tr:a': [1, 2] } })), { 'tr:a': [1, 2] })
})
test('le dernier élément « cadres » lisible de la page fait foi', () => {
  const l = E({ genre: 'cadres', id: 'k1', positions: { 'tr:a': [1, 2] } }, courbe('c', 'f', 'x'), { genre: 'cadres', id: 'k2', positions: { 'tr:b': [3, 4] } })
  assert.equal(cadresDe(l)?.id, 'k2')
  assert.deepEqual(positionsCadres(l), { 'tr:b': [3, 4] })
})
test('écrire : nouvel élément, puis même id ; nombres arrondis ; autres positions gardées', () => {
  const a = avecPosition(null, 'k9', 'tr:a1', [100.4, 200.6])
  assert.deepEqual(a, { genre: 'cadres', id: 'k9', positions: { 'tr:a1': [100, 201] } })
  const b = avecPosition(a, 'autre', 'tr:c1', [10, 20])
  assert.equal(b.id, 'k9')
  assert.deepEqual(b.positions, { 'tr:a1': [100, 201], 'tr:c1': [10, 20] })
  assert.deepEqual(a.positions, { 'tr:a1': [100, 201] }, 'élément d’avant intact (Annuler le remet)')
})
test('retour à la place automatique : la clé part, les autres restent', () => {
  const a: CadresPage = { genre: 'cadres', id: 'k', positions: { 'tr:a1': [1, 2], 'eq:p1': [3, 4] } }
  assert.deepEqual(avecPosition(a, 'x', 'tr:a1', null).positions, { 'eq:p1': [3, 4] })
  assert.deepEqual(placeCadre(avecPosition(a, 'x', 'tr:a1', null).positions, 'tr:a1', [500, 300], 100, 40), [500, 300])
})
test('boîtes disparues (outil retiré, courbe cachée) : positions gardées ; oubliées seulement au-delà du seuil', () => {
  const a: CadresPage = { genre: 'cadres', id: 'k', positions: { 'tr:a1': [1, 2], 'tr:vieux': [3, 4] } }
  assert.deepEqual(positionsCadres(E(a)), a.positions, 'lecture : rien de nettoyé (séance relue à l’identique)')
  assert.deepEqual(avecPosition(a, 'x', 'tr:c1', [5, 6], new Set(['tr:a1', 'tr:c1'])).positions, { 'tr:a1': [1, 2], 'tr:vieux': [3, 4], 'tr:c1': [5, 6] })
  const beaucoup: CadresPage = { genre: 'cadres', id: 'k', positions: Object.fromEntries(Array.from({ length: SEUIL_NETTOYAGE }, (_, i) => [`tr:x${i}`, [i, i] as [number, number]])) }
  const nettoye = avecPosition(beaucoup, 'x', 'tr:c1', [5, 6], new Set(['tr:x3', 'tr:c1']))
  assert.deepEqual(nettoye.positions, { 'tr:x3': [3, 3], 'tr:c1': [5, 6] })
})
test('conservation : l’élément « cadres » traverse `valider` tel quel', () => {
  const d = valider({ v: 1, pages: [['b:p', [courbe('c', 'f', 'x'), { genre: 'cadres', id: 'k', positions: { 'tr:c1': [10, 20] } }]]], blanches: {}, vues: {}, fond: 'uni', maj: 1 })
  assert.deepEqual(positionsCadres(d!.pages[0][1]), { 'tr:c1': [10, 20] })
})

test('Annuler (même suite d’appels que le glissement) : un déplacement = une étape', () => {
  const m = new MagasinAnnotations([['b:p', E(courbe('c', 'f', 'x'))]])
  // Premier déplacement : l'élément est créé (les mouvements intermédiaires le remplacent), « Annuler » le retire.
  const a = avecPosition(null, 'k1', 'tr:a1', [10, 10])
  m.ajouter('b:p', a as unknown as ElementAnnotation)
  m.remplacer('b:p', avecPosition(a, 'k1', 'tr:a1', [50, 60]) as unknown as ElementAnnotation)
  assert.deepEqual(positionsCadres(m.liste('b:p')), { 'tr:a1': [50, 60] })
  m.annuler('b:p')
  assert.deepEqual(positionsCadres(m.liste('b:p')), {})
  assert.equal(m.liste('b:p').length, 1)
  // Élément déjà là : noterModif(avant) à la fin du geste, « Annuler » remet l'avant.
  const b = avecPosition(null, 'k2', 'tr:a1', [100, 100])
  m.ajouter('b:p', b as unknown as ElementAnnotation)
  const c = avecPosition(b, 'x', 'tr:a1', [300, 200])
  m.remplacer('b:p', avecPosition(b, 'x', 'tr:a1', [200, 150]) as unknown as ElementAnnotation)
  m.remplacer('b:p', c as unknown as ElementAnnotation)
  m.noterModif('b:p', b as unknown as ElementAnnotation)
  assert.deepEqual(positionsCadres(m.liste('b:p')), { 'tr:a1': [300, 200] })
  m.annuler('b:p')
  assert.deepEqual(positionsCadres(m.liste('b:p')), { 'tr:a1': [100, 100] })
  // Double-clic : place automatique, puis « Annuler » la remet.
  const d = cadresDe(m.liste('b:p'))!
  m.noterModif('b:p', d as unknown as ElementAnnotation)
  m.remplacer('b:p', avecPosition(d, d.id, 'tr:a1', null) as unknown as ElementAnnotation)
  assert.deepEqual(positionsCadres(m.liste('b:p')), {})
  m.annuler('b:p')
  assert.deepEqual(positionsCadres(m.liste('b:p')), { 'tr:a1': [100, 100] })
})

console.log('Bornage')
test('la boîte reste entière dans la page (1 280 × 720, mêmes bornes que la place automatique)', () => {
  assert.deepEqual(bornerCadre([-50, -50], 200, 40), [BORDS_CADRE.gauche, BORDS_CADRE.haut])
  assert.deepEqual(bornerCadre([5000, 5000], 200, 40), [1276 - 200, 700 - 40])
  assert.deepEqual(bornerCadre([300, 200], 200, 40), [300, 200])
  // Plus large que la page : collée à gauche, jamais de bornes inversées.
  assert.deepEqual(bornerCadre([300, 200], 2000, 40), [4, 200])
})
test('boîte qui s’allonge (« a = 2… ») : coin gardé, recalée pour rester dans l’écran', () => {
  const pos = { 'tr:c1': [1000, 600] as [number, number] }
  assert.deepEqual(placeCadre(pos, 'tr:c1', [0, 0], 200, 43), [1000, 600])
  assert.deepEqual(placeCadre(pos, 'tr:c1', [0, 0], 400, 43), [876, 600])
  assert.deepEqual(placeCadre(pos, 'tr:c1', [0, 0], 400, 120), [876, 580])
})
test('clés préfixées par calque : jamais de collision entre traceur, équations et lieux', () => {
  assert.equal(cleCadre('tr', 'c1'), 'tr:c1')
  assert.notEqual(cleCadre('tr', 'c1'), cleCadre('li', 'c1'))
  assert.notEqual(cleCadre('eq', 'p1'), cleCadre('tr', 'p1'))
})
test('nom accessible lisible', () => {
  assert.equal(nomCadre('\\text{Aire} \\approx 2{,}67'), 'Cadre : Aire ≈ 2,67 — déplaçable')
  assert.match(nomCadre('\\displaystyle\\int_{0}^{2} x^2\\,\\mathrm{d}x = \\dfrac{8}{3}'), /^Cadre : intégrale de 0 à 2 de x\^2 dx = \(8\)\/\(3\) — déplaçable$/)
  assert.ok(!/[\\{}]/.test(nomCadre('X \\sim \\mathcal{N}(10\\,;2)')))
})

// Clés stables et uniques des boîtes RENDUES, rendu identique d'une ancienne page, pile intacte : vérifiés dans la vraie page
// (`verif-cadres-deplacables.mjs`) — les calques d'étiquettes tirent tout le panneau du traceur, trop lourd pour ce banc.
console.log(`\n${n} tests réussis.`)
