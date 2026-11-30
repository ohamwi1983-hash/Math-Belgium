// Tests des parties PURES de la planche 5 de « projection 2 » (outils des diapos : texte tapé, formes).
// NON importé par l'application :
//   npx esbuild scripts/verif-projection/purs-p5.test.ts --bundle --platform=node --format=esm --loader:.css=empty --outfile=<tmp>/p5.mjs && node <tmp>/p5.mjs
import assert from 'node:assert/strict'
import {
  ancreDansZone,
  boiteForme,
  chevauche,
  distanceForme,
  formeDepuisGlisser,
  formuleEnLatex,
  formeTropPetite,
  morceauxNatifs,
  plusGrandeZoneLibre,
  poigneesForme,
  policePptx,
  renduTexte,
  retaillerForme,
  tailleSuivante,
  texteSimple,
  TAILLES_TEXTE,
} from '../../src/lib/projection/posees'
import type { Boite, Forme } from '../../src/lib/projection/posees'
import { contraste } from '../../src/lib/projection/couleurs'

let n = 0
function test(nom: string, f: () => void) {
  f()
  console.log(`ok ${++n} — ${nom}`)
}
const proche = (a: number, b: number, e = 0.11) => Math.abs(a - b) < e
const forme = (f: Partial<Forme>): Forme => ({ genre: 'forme', id: 'f', forme: 'rectangle', x0: 100, y0: 100, x1: 300, y1: 200, couleur: '#b23a3a', epaisseur: 5, ...f })

test('formule : virgule décimale, fois, comparaisons, pi, tirets', () => {
  assert.equal(formuleEnLatex('f(x) = (x-1)^2 - 4'), 'f(x) = (x-1)^2 - 4')
  assert.equal(formuleEnLatex('2,5 * 3'), '2{,}5 \\times  3')
  assert.equal(formuleEnLatex('x <= 2 et y >= 0 et z != 1'), 'x \\leq  2 et y \\geq  0 et z \\neq  1')
  assert.equal(formuleEnLatex('2pi'), '2\\pi')
  assert.equal(formuleEnLatex('\\pi + pipe'), '\\pi + pipe')
  assert.equal(formuleEnLatex('x − 1'), 'x - 1')
  // « (1 ; 2) » : virgule sans chiffres autour, intacte.
  assert.equal(formuleEnLatex('(a, b)'), '(a, b)')
})

test('rendu : formule entière, phrase, $…$ toujours lu comme une phrase', () => {
  assert.deepEqual(renduTexte({ saisie: 'x^2', formule: true }), { sorte: 'formule', latex: 'x^2' })
  assert.deepEqual(renduTexte({ saisie: 'forme canonique :', formule: false }), { sorte: 'phrase', texte: 'forme canonique :' })
  assert.deepEqual(renduTexte({ saisie: 'si $x=2,5$ alors', formule: true }), { sorte: 'phrase', texte: 'si $x=2{,}5$ alors' })
})

test('PowerPoint : phrase sans formule = zone de texte (gras compris), formule = image', () => {
  assert.deepEqual(morceauxNatifs({ saisie: 'un **maximum** ici', formule: false }), [
    { text: 'un ', gras: false },
    { text: 'maximum', gras: true },
    { text: ' ici', gras: false },
  ])
  assert.equal(morceauxNatifs({ saisie: 'a $x^2$', formule: false }), null)
  assert.equal(morceauxNatifs({ saisie: 'x^2', formule: true }), null)
  assert.equal(texteSimple({ saisie: 'un **gras** et $x$', formule: false }), 'un gras et x')
})

test('A+ : tailles proposées en boucle', () => {
  assert.equal(tailleSuivante(TAILLES_TEXTE[0]), TAILLES_TEXTE[1])
  assert.equal(tailleSuivante(TAILLES_TEXTE[2]), TAILLES_TEXTE[0])
  assert.equal(tailleSuivante(33), TAILLES_TEXTE[1])
  assert.equal(tailleSuivante(200), TAILLES_TEXTE[0])
})

test('glisser : rectangle libre, carré / cercle et 45° avec Maj', () => {
  assert.deepEqual(formeDepuisGlisser('rectangle', [10, 10], [110, 60]), { x0: 10, y0: 10, x1: 110, y1: 60 })
  assert.deepEqual(formeDepuisGlisser('rectangle', [10, 10], [110, 60], true), { x0: 10, y0: 10, x1: 110, y1: 110 })
  assert.deepEqual(formeDepuisGlisser('ellipse', [100, 100], [40, 130], true), { x0: 100, y0: 100, x1: 40, y1: 160 })
  const l = formeDepuisGlisser('fleche', [0, 0], [100, 10], true)
  assert.ok(proche(l.y1, 0) && proche(l.x1, 100.5))
  const d = formeDepuisGlisser('ligne', [0, 0], [100, 90], true)
  assert.ok(proche(d.x1, d.y1))
})

test('distance au TRAIT (pas à l’intérieur), flèche avec sa pointe', () => {
  const r = forme({})
  assert.equal(distanceForme(r, [200, 100]), 0)
  assert.ok(distanceForme(r, [200, 150]) > 40)
  const e = forme({ forme: 'ellipse', x0: 0, y0: 0, x1: 200, y1: 100 })
  assert.ok(distanceForme(e, [200, 50]) < 1 && distanceForme(e, [100, 50]) > 40)
  const f = forme({ forme: 'fleche', x0: 0, y0: 0, x1: 100, y1: 0, epaisseur: 5 })
  assert.ok(distanceForme(f, [50, 1]) < 1 && distanceForme(f, [50, 30]) > 20)
})

test('poignées et retailler : le coin opposé reste, Maj = carré', () => {
  const r = forme({})
  assert.deepEqual(
    poigneesForme(r).map((q) => q.p),
    ['no', 'ne', 'so', 'se'],
  )
  const g = retaillerForme(r, 'se', [400, 260])
  assert.deepEqual(boiteForme(g), { x: 100, y: 100, w: 300, h: 160 })
  const h = retaillerForme(r, 'no', [50, 80], true)
  const b = boiteForme(h)
  assert.ok(b.w === b.h && b.x + b.w === 300 && b.y + b.h === 200)
  const l = forme({ forme: 'ligne', x0: 0, y0: 0, x1: 100, y1: 0 })
  assert.deepEqual(retaillerForme(l, 'a', [-50, 20]), { ...l, x0: -50, y0: 20, x1: 100, y1: 0 })
  assert.ok(formeTropPetite(forme({ x1: 103, y1: 102 })) && !formeTropPetite(r))
})

// ---------- correctifs P5 (30/11/2026) ----------

test('jaune des formes lisible : contraste ≥ 3 sur la diapo et sur la page blanche', () => {
  assert.ok(contraste('#a87900') >= 3, `diapo : ${contraste('#a87900')}`)
  assert.ok(contraste('#a87900', '#ffffff') >= 3)
  assert.ok(contraste('#e0b000') < 3)
})

test('police : PowerPoint nomme Caveat pour un texte manuscrit, Calibri sinon', () => {
  assert.equal(policePptx({ police: 'manuscrite' }), 'Caveat')
  assert.equal(policePptx({ police: 'site' }), 'Calibri')
  assert.equal(policePptx({}), 'Calibri')
})

test('place d’un nouveau texte : plus grande zone libre, hors du texte de la diapo', () => {
  const cadre: Boite = { x: 16, y: 12, w: 1248, h: 636 }
  // Vide : tout le cadre.
  assert.deepEqual(plusGrandeZoneLibre([], cadre), { x: 16, y: 12, w: 1248, h: 624 })
  // Diapo chargée : titre en haut, lignes de texte jusqu'en bas à gauche, figure à droite ; le bas droit est libre.
  const diapo: Boite[] = [
    { x: 130, y: 60, w: 700, h: 70 },
    ...Array.from({ length: 7 }, (_, i) => ({ x: 130, y: 160 + i * 64, w: 640, h: 44 })),
    { x: 860, y: 140, w: 360, h: 300 },
  ]
  const z = plusGrandeZoneLibre(diapo, cadre, { minL: 320, minH: 76 })!
  assert.ok(z && !diapo.some((b) => chevauche(b, z)), JSON.stringify(z))
  assert.ok(z.w >= 320 && z.h >= 76)
  const [x, y] = ancreDansZone(z)
  const texte = { x, y, w: 300, h: 50 }
  assert.ok(!diapo.some((b) => chevauche(b, texte)))
  // Avec un texte déjà posé dans cette zone, le suivant va ailleurs (toujours sans chevaucher).
  const z2 = plusGrandeZoneLibre([...diapo, texte], cadre, { minL: 320, minH: 76 })!
  assert.ok(z2 && !chevauche(z2, texte) && !diapo.some((b) => chevauche(b, z2)))
  // Tout pris : null.
  assert.equal(plusGrandeZoneLibre([{ x: 0, y: 0, w: 1280, h: 720 }], cadre), null)
})

console.log(`\n${n} tests réussis.`)
