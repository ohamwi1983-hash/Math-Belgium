// Tests des parties PURES de « Copier » sur le générateur projeté (retours du professeur du 02/12/2026, point 1).
// NON importé par l'application :
//   npx esbuild scripts/verif-projection/purs-copier.test.ts --bundle --platform=node --format=esm --loader:.css=empty --outfile=<tmp>/copier.mjs && node <tmp>/copier.mjs
import assert from 'node:assert/strict'
import { attributPermis, balisePermise, instantaneDepuis, nettoyerStyle, styleAffiche, TAILLE_MAX_INSTANTANE } from '../../src/lib/projection/instantane'
import { copieDepuis, placerMorceau } from '../../src/lib/projection/morceaux'

let n = 0
const test = (nom: string, f: () => void) => {
  f()
  n++
  console.log(`  ✓ ${nom}`)
}

test('nettoyerStyle garde les déclarations ordinaires', () => {
  assert.equal(nettoyerStyle('color: rgb(24, 36, 48); font-family: "Inter", sans-serif; width: 120px'), 'color: rgb(24, 36, 48); font-family: "Inter", sans-serif; width: 120px')
})

test('nettoyerStyle retire url() externes, expression, behavior, échappements, !important', () => {
  assert.equal(nettoyerStyle('background: url(https://exemple.invalid/x.png); color: red'), 'color: red')
  assert.equal(nettoyerStyle('background-image: url("javascript:alert(1)")'), '')
  assert.equal(nettoyerStyle('width: expression(alert(1)); height: 2px'), 'height: 2px')
  assert.equal(nettoyerStyle('behavior: url(x.htc)'), '')
  assert.equal(nettoyerStyle('color: \\72 ed'), '')
  assert.equal(nettoyerStyle('color: red !important'), 'color: red')
  assert.equal(nettoyerStyle('content: "<script>"'), '')
})

test('nettoyerStyle garde url(#id) et images data:, ramène fixed à absolute', () => {
  assert.equal(nettoyerStyle('fill: url("#i1-g"); marker-end: url(#i1-fleche)'), 'fill: url("#i1-g"); marker-end: url(#i1-fleche)')
  assert.equal(nettoyerStyle('background-image: url("data:image/png;base64,iVBORw0KGgo=")'), 'background-image: url("data:image/png;base64,iVBORw0KGgo=")')
  assert.equal(nettoyerStyle('background-image: url("data:image/svg+xml;utf8,<svg onload=x>")'), '')
  assert.equal(nettoyerStyle('position: fixed; top: 0px'), 'position: absolute; top: 0px')
})

test('nettoyerStyle : « ; » dans des guillemets ou parenthèses ne coupe pas', () => {
  assert.equal(nettoyerStyle('font-family: "A;B", serif; color: rgba(0, 0, 0, 0.5)'), 'font-family: "A;B", serif; color: rgba(0, 0, 0, 0.5)')
})

test('styleAffiche met chaque déclaration en !important', () => {
  assert.equal(styleAffiche('color: red; width: 3px'), 'color: red !important; width: 3px !important')
  assert.equal(styleAffiche(''), '')
})

test('attributs : on*, liens externes, src non image refusés ; #id permis', () => {
  assert.equal(attributPermis('img', 'onerror', 'x()'), false)
  assert.equal(attributPermis('use', 'href', 'https://exemple.invalid/s.svg#a'), false)
  assert.equal(attributPermis('use', 'href', '#i1-a'), true)
  assert.equal(attributPermis('a', 'href', 'javascript:alert(1)'), false)
  assert.equal(attributPermis('img', 'src', 'https://exemple.invalid/x.png'), false)
  assert.equal(attributPermis('img', 'src', 'data:image/png;base64,iVBORw0KGgo='), true)
  assert.equal(attributPermis('circle', 'fill', 'url(#i1-g)'), true)
  assert.equal(attributPermis('circle', 'fill', 'url(https://x/y#g)'), false)
  assert.equal(attributPermis('input', 'type', 'text'), true)
  assert.equal(attributPermis('input', 'type', 'image'), false)
  assert.equal(attributPermis('div', 'id', 'a b'), false)
  assert.equal(attributPermis('span', 'class', 'mord mathnormal'), true)
})

test('balises : script, iframe, object, a, style refusés ; svg et KaTeX permis', () => {
  for (const b of ['script', 'iframe', 'object', 'embed', 'a', 'style', 'link', 'meta', 'form', 'textarea']) assert.equal(balisePermise(b, false), false, b)
  for (const b of ['span', 'div', 'table', 'td', 'input', 'img', 'sup']) assert.equal(balisePermise(b, false), true, b)
  for (const b of ['svg', 'path', 'clipPath', 'linearGradient', 'foreignObject', 'text']) assert.equal(balisePermise(b, true), true, b)
  for (const b of ['script', 'animate', 'set', 'a', 'image', 'feImage']) assert.equal(balisePermise(b, true), false, b)
})

test('instantaneDepuis : lecture tolérante', () => {
  assert.equal(instantaneDepuis(null), null)
  assert.equal(instantaneDepuis({ html: '', w: 10, h: 10 }), null)
  assert.equal(instantaneDepuis({ html: '<b>x</b>', w: 0, h: 10 }), null)
  assert.equal(instantaneDepuis({ html: 'x'.repeat(TAILLE_MAX_INSTANTANE + 1), w: 10, h: 10 }), null)
  const i = instantaneDepuis({ html: '<b>x</b>', w: 300, h: 80, gen: 'gen7', texte: 'Soit f', fond: 'url(x)' })
  assert.deepEqual(i, { html: '<b>x</b>', w: 300, h: 80, gen: 'gen7', texte: 'Soit f' })
  assert.equal(instantaneDepuis({ html: '<b>x</b>', w: 3, h: 8, fond: 'rgb(255, 255, 255)' })?.fond, 'rgb(255, 255, 255)')
})

test('copieDepuis : copie de diapo (ancienne forme) et copie du générateur', () => {
  assert.deepEqual(copieDepuis({ source: 's:1', pas: 2, cadre: { x: 1, y: 2, w: 30, h: 40 } }), { source: 's:1', pas: 2, cadre: { x: 1, y: 2, w: 30, h: 40 } })
  assert.equal(copieDepuis({ source: 's:1', cadre: { x: 1, y: 2, w: 0, h: 40 } }), null)
  assert.equal(copieDepuis({ source: 's:1', cadre: { x: 1, y: 2, w: 3, h: 4 }, generateur: { html: '' } }), null)
  const c = copieDepuis({ source: 'e:1', pas: 0, cadre: { x: 60, y: 90, w: 840, h: 210 }, lasso: [[0, 0], [10, 0], [5, 9]], generateur: { html: '<p>Soit</p>', w: 646, h: 161, gen: 'gen7', texte: 'Soit' } })
  assert.equal(c?.generateur?.gen, 'gen7')
  assert.equal(c?.lasso?.length, 3)
})

test('placerMorceau garde l’instantané du générateur (Coller)', () => {
  const m = placerMorceau({ source: 'e:1', pas: 0, cadre: { x: 60, y: 90, w: 840, h: 210 }, generateur: { html: '<p>Soit</p>', w: 646, h: 161, gen: 'gen7', texte: 'Soit' } }, 'm1')
  assert.equal(m.genre, 'morceau')
  assert.equal(m.generateur?.html, '<p>Soit</p>')
  assert.ok(m.k >= 1 && m.k <= 3)
})

console.log(`\n${n} tests purs réussis.`)
