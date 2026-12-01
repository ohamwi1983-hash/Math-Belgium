// Tests des parties PURES des gabarits de la planche « Nouveaux gabarits » (29/11/2026) — NON importé par l'application :
//   npx esbuild scripts/verif-projection/purs-gabarits.test.ts --bundle --platform=node --format=esm --outfile=<tmp>/g.mjs && node <tmp>/g.mjs
import assert from 'node:assert/strict'
import {
  ajouterColonne,
  ajouterLigne,
  angleAccroche,
  cadreCercle,
  disposer,
  latexAngle,
  latexNombre,
  latexProba,
  lireAngle,
  lireCinq,
  nouveauGabarit,
  peutAjouterColonne,
  peutAjouterLigne,
  reglagesComplets,
  REGLAGES_DEFAUT,
  retirerColonneDE,
  retirerLigneDE,
  texteAngle,
  totauxDE,
  TYPES_GABARITS,
  valeursTrigo,
} from '../../src/lib/projection/gabarits'
import type { Gabarit } from '../../src/lib/projection/gabarits'
import { carreauDe, valider } from '../../src/lib/projection/annotations'

let n = 0
function test(nom: string, f: () => void) {
  f()
  console.log(`ok ${++n} — ${nom}`)
}
const avec = (g: Gabarit, cases: Record<string, string>, p: Partial<Gabarit> = {}): Gabarit => ({ ...g, ...p, cases: { ...g.cases, ...cases } })

test('menu : les sept gabarits d’avant d’abord, les trois nouveaux à la fin', () => {
  assert.deepEqual(TYPES_GABARITS, ['signes', 'variations', 'arbre', 'venn', 'droite', 'statistique', 'valeurs', 'moustaches', 'doubleEntree', 'cercle'])
})
test('réglages : données anciennes ou abîmées → valeurs par défaut', () => {
  const r = reglagesComplets({ facteurs: 3 } as never)
  assert.equal(r.facteurs, 3)
  assert.equal(r.axeDe, 0)
  assert.equal(r.axeA, 14)
  assert.equal(r.lignesDE, 2)
  assert.equal(r.gradCercle, '30-45')
  const x = reglagesComplets({ axeDe: 5, axeA: 2, lignesDE: 40, colonnesDE: 1, gradCercle: 'n’importe' } as never)
  assert.deepEqual([x.axeDe, x.axeA, x.lignesDE, x.colonnesDE, x.gradCercle], [0, 14, 6, 2, '30-45'])
  // Plus de 40 graduations : retour à l'axe par défaut.
  const y = reglagesComplets({ axeDe: 0, axeA: 100, axePas: 1 })
  assert.deepEqual([y.axeDe, y.axeA, y.axePas], [0, 14, 1])
})
test('les sept gabarits existants se disposent comme avant (dimensions relevées sur la version d’avant, 98a3f56)', () => {
  const dims = (['signes', 'variations', 'arbre', 'venn', 'droite', 'statistique', 'valeurs'] as const).map((t) => {
    const d = disposer(nouveauGabarit(t, REGLAGES_DEFAUT, 'x'))
    return [t, Math.round(d.w), Math.round(d.h), d.cases.length]
  })
  assert.deepEqual(dims, [
    ['signes', 854, 288, 23],
    ['variations', 708, 292, 17],
    ['arbre', 756, 472, 16],
    ['venn', 560, 390, 6],
    ['droite', 1140, 170, 0],
    ['statistique', 820, 192, 21],
    ['valeurs', 600, 128, 12],
  ])
})

// ---------- boîte à moustaches ----------
test('boîte : rien tant que vide, attente, erreurs claires, dessin quand les cinq sont rangés', () => {
  const g = nouveauGabarit('moustaches', REGLAGES_DEFAUT, 'b')
  assert.equal(lireCinq(g, 'a').etat, 'vide')
  assert.equal(lireCinq(avec(g, { a0: '2' }), 'a').etat, 'attente')
  const e = lireCinq(avec(g, { a0: '2', a1: '6', a2: '6', a3: '9', a4: '12abc' }), 'a')
  assert.equal(e.etat, 'erreur')
  assert.match(e.message!, /max : « 12abc » n'est pas un nombre/)
  assert.match(lireCinq(avec(g, { a0: '2', a1: '9', a2: '6', a3: '9', a4: '12' }), 'a').message!, /croissant/)
  assert.match(lireCinq(avec(g, { a0: '−2', a1: '6', a2: '6', a3: '9', a4: '12' }), 'a').message!, /sort de l'axe \(de 0 à 14\)/)
  const ok = lireCinq(avec(g, { a0: '2', a1: '6', a2: '6', a3: '9', a4: '12' }), 'a')
  assert.deepEqual(ok.valeurs, [2, 6, 6, 9, 12])
  // Virgule décimale et « − » acceptés.
  const g2 = { ...g, r: reglagesComplets({ ...g.r, axeDe: -5, axeA: 5 }) }
  assert.deepEqual(lireCinq(avec(g2, { a0: '−4,5', a1: '-1', a2: '0,5', a3: '2', a4: '4' }), 'a').valeurs, [-4.5, -1, 0.5, 2, 4])
})
test('boîte : le gabarit dessine ce qui est tapé (rectangle de Q₁ à Q₃, médiane), deuxième série en option', () => {
  const g = avec(nouveauGabarit('moustaches', REGLAGES_DEFAUT, 'b'), { a0: '2', a1: '6', a2: '6', a3: '9', a4: '12' })
  const d = disposer(g)
  const rect = d.formes.find((f) => f.f === 'rect')
  assert.ok(rect && rect.f === 'rect')
  // Axe de 0 à 14 : 14 graduations de U px ; Q₁ = 6, Q₃ = 9 → largeur 3 U.
  const U = (d.w - 190 - 60) / 14
  assert.ok(Math.abs(rect.w - 3 * U) < 1e-6)
  assert.equal(d.cases.filter((c) => !c.inerte).length, 5)
  const g2 = { ...g, r: reglagesComplets({ ...g.r, series: 2 }) }
  const d2 = disposer(g2)
  assert.equal(d2.cases.filter((c) => !c.inerte).length, 10)
  assert.ok(d2.h > d.h)
  // Rien n'est calculé : aucune case imposée hors des étiquettes.
  assert.ok(d2.cases.every((c) => c.inerte || c.latex === undefined))
})

// ---------- tableau à double entrée ----------
test('double entrée : totaux calculés (gris, « calculé »), seulement quand la ligne est complète', () => {
  const g = nouveauGabarit('doubleEntree', REGLAGES_DEFAUT, 'd')
  const d0 = disposer(g)
  assert.equal(d0.cases.find((c) => c.id === 'tg')!.latex, '')
  const p = avec(g, { 'c0-0': '6', 'c0-1': '12', 'c1-0': '9' })
  const d1 = disposer(p)
  const c = (id: string) => d1.cases.find((x) => x.id === id)!
  assert.equal(c('tl0').latex, '18')
  assert.equal(c('tl0').calcule, true)
  assert.equal(c('tl0').inerte, true)
  assert.equal(c('tl1').latex, '')
  assert.equal(c('tc0').latex, '15')
  const t = totauxDE(avec(p, { 'c1-1': '13' }))
  assert.deepEqual([t.lignes, t.colonnes, t.total], [[18, 22], [15, 25], 40])
  // Décimaux (probabilités tapées) : virgule.
  assert.equal(totauxDE(avec(g, { 'c0-0': '0,15', 'c0-1': '0,3', 'c1-0': '0,25', 'c1-1': '0,3' })).total, 1)
  assert.equal(latexNombre(0.45), '0{,}45')
  assert.equal(latexNombre(1 / 3), '\\frac{1}{3}')
})
test('double entrée : vérifier (coche verte si juste) et pas calculés', () => {
  const g = avec(nouveauGabarit('doubleEntree', REGLAGES_DEFAUT, 'd'), { 'c0-0': '6', 'c0-1': '12', 'c1-0': '9', 'c1-1': '13', tl0: '18', tl1: '21' }, { totaux: 'verifier' })
  const d = disposer(g)
  assert.equal(d.cases.find((c) => c.id === 'tl0')!.inerte, undefined)
  const coches = d.formes.filter((f) => f.f === 'chemin' && f.bord === '#009E73')
  assert.equal(coches.length, 1)
  const aucun = disposer({ ...g, totaux: 'aucun' })
  assert.equal(aucun.formes.filter((f) => f.f === 'chemin').length, 0)
  assert.ok(aucun.cases.filter((c) => /^t/.test(c.id)).every((c) => !c.inerte && !c.calcule))
})
test('double entrée : vue « probabilités » (fraction non simplifiée ou décimal), N inconnu dit en clair', () => {
  const base = avec(nouveauGabarit('doubleEntree', REGLAGES_DEFAUT, 'd'), { 'c0-0': '6', 'c0-1': '12', 'c1-0': '9', 'c1-1': '13' }, { vueDE: 'probabilites' })
  const d = disposer(base)
  const c = (id: string) => d.cases.find((x) => x.id === id)!
  assert.equal(c('c0-0').latex, '\\frac{6}{40}')
  assert.equal(c('tl0').latex, '\\frac{18}{40}')
  assert.equal(c('tg').latex, '1')
  assert.match(c('etq-n').latex!, /N = 40/)
  const dd = disposer({ ...base, formatProba: 'decimal' })
  assert.equal(dd.cases.find((x) => x.id === 'c0-0')!.latex, '0{,}15')
  assert.equal(latexProba(6, 40, 'fraction'), '\\frac{6}{40}')
  const vide = disposer(avec(base, { 'c1-1': '' }))
  assert.match(vide.cases.find((x) => x.id === 'etq-n')!.latex!, /remplissez d'abord toutes les cases/)
})
test('double entrée : + ligne / + colonne (jusqu’à 6), retirer une ligne / colonne (au moins 2) en gardant le contenu', () => {
  let g = avec(nouveauGabarit('doubleEntree', REGLAGES_DEFAUT, 'd'), { r0: 'Fille', r1: 'Garçon', 'c0-0': '6', 'c1-0': '9', 'c1-1': '13', tl1: '22' })
  assert.ok(peutAjouterLigne(g) && peutAjouterColonne(g))
  g = ajouterLigne(g)!
  assert.equal(g.r.lignesDE, 3)
  g = avec(g, { r2: 'Autre', 'c2-1': '4' })
  for (let i = 0; i < 5; i++) g = ajouterColonne(g) ?? g
  assert.equal(g.r.colonnesDE, 6)
  assert.ok(!peutAjouterColonne(g))
  const sans = retirerLigneDE(g, 1)!
  assert.equal(sans.r.lignesDE, 2)
  assert.deepEqual([sans.cases.r0, sans.cases.r1, sans.cases['c1-1'], sans.cases['c0-0'], sans.cases.tl1], ['Fille', 'Autre', '4', '6', undefined])
  assert.equal(retirerLigneDE(sans, 0), null)
  const col = retirerColonneDE(avec(g, { k0: 'Oui', k1: 'Non' }), 0)!
  assert.equal(col.cases.k0, 'Non')
  assert.equal(col.cases['c2-0'], '4')
  assert.equal(col.r.colonnesDE, 5)
})

// ---------- cercle trigonométrique ----------
test('cercle : valeurs exactes, signes du quadrant, « pas défini »', () => {
  const v150 = valeursTrigo(150)
  assert.equal(v150.cos.latex, '-\\frac{\\sqrt{3}}{2}')
  assert.equal(v150.sin.latex, '\\frac{1}{2}')
  assert.equal(v150.tan.latex, '-\\frac{\\sqrt{3}}{3}')
  assert.equal(v150.cot.latex, '-\\sqrt{3}')
  assert.equal(valeursTrigo(90).tan.defini, false)
  assert.equal(valeursTrigo(90).tan.latex, '\\text{pas défini}')
  assert.equal(valeursTrigo(0).cot.defini, false)
  assert.equal(valeursTrigo(180).cot.defini, false)
  assert.equal(valeursTrigo(270).tan.defini, false)
  assert.equal(valeursTrigo(90).cot.latex, '0')
  assert.equal(valeursTrigo(225).tan.latex, '1')
  assert.equal(valeursTrigo(-45).sin.latex, '-\\frac{\\sqrt{2}}{2}')
  assert.equal(valeursTrigo(300).cos.latex, '\\frac{1}{2}')
  assert.equal(valeursTrigo(37).cos.exacte, false)
  assert.match(valeursTrigo(37).cos.latex, /^\\approx 0\{,\}799$/)
})
test('cercle : angle tapé en degrés ou en radians (π), texte et LaTeX', () => {
  assert.equal(lireAngle('150', 'deg'), 150)
  assert.equal(lireAngle('−30', 'deg'), -30)
  assert.equal(lireAngle('abc', 'deg'), null)
  assert.ok(Math.abs(lireAngle('5π/6', 'rad')! - 150) < 1e-9)
  assert.ok(Math.abs(lireAngle('5pi/6', 'rad')! - 150) < 1e-9)
  assert.equal(latexAngle(150, 'deg'), '150^\\circ')
  assert.equal(latexAngle(150, 'rad'), '\\frac{5\\pi}{6}')
  assert.equal(texteAngle(150, 'rad'), '5π/6')
  assert.equal(texteAngle(180, 'rad'), 'π')
  assert.equal(texteAngle(270, 'rad'), '3π/2')
  assert.equal(texteAngle(150, 'deg'), '150')
})
test('cercle : M accroché aux graduations à moins de 6°, sinon au degré', () => {
  const a = (deg: number) => [Math.cos((deg * Math.PI) / 180), -Math.sin((deg * Math.PI) / 180)] as const
  assert.equal(angleAccroche(...a(148), '30-45'), 150)
  assert.equal(angleAccroche(...a(140), '30'), 140)
  assert.equal(angleAccroche(...a(137), '45'), 135)
  assert.equal(angleAccroche(...a(358), 'aucune'), 0)
})
test('cercle : tangente / cotangente agrandissent le cadre ; cases de lecture, M et « pas défini »', () => {
  const g = nouveauGabarit('cercle', REGLAGES_DEFAUT, 'c')
  assert.equal(disposer(g).poignees!.length, 0)
  const base = cadreCercle(g)
  const tc = cadreCercle({ voir: { tan: true, cot: true } })
  assert.ok(tc.h > base.h && tc.w > base.w)
  const d = disposer({ ...g, angle: '150', voir: { cos: true, sin: true, tan: true, cot: true, associe: true } })
  const ids = d.cases.map((c) => c.id)
  for (const id of ['vcos', 'vsin', 'vtan', 'vcot', 'etq-m', 'etq-mp', 'etq-angle']) assert.ok(ids.includes(id), id)
  assert.equal(d.poignees!.length, 1)
  // Couleur ET trait distincts pour les quatre lignes.
  const traits = new Set(d.formes.filter((f) => f.f === 'ligne' && (f.ep ?? 0) >= 6).map((f) => (f.f === 'ligne' ? `${f.couleur}|${f.tirets ?? 'plein'}` : '')))
  assert.equal(traits.size, 4)
  const d90 = disposer({ ...g, angle: '90', voir: { tan: true } })
  assert.match(d90.cases.find((c) => c.id === 'vtan')!.latex!, /pas défini/)
  const ex = disposer({ ...g, angle: '150', voir: { exactes: true } })
  assert.equal(ex.cases.find((c) => c.id === 'vcos')!.latex, '-\\frac{\\sqrt{3}}{2}')
  assert.equal(ex.cases.find((c) => c.id === 'vcos')!.inerte, true)
})

// ---------- fonds ----------
test('taille des carreaux : 28, 40 ou 56 px ; autre valeur → 40', () => {
  assert.equal(carreauDe({ carreau: 28 }), 28)
  assert.equal(carreauDe({ carreau: 33 }), 40)
  assert.equal(carreauDe(null), 40)
})
test('conservation : papier pointé, repère vierge et taille des carreaux relus ; fond inconnu → uni', () => {
  const d = valider({ v: 1, pages: [], vues: {}, fond: 'pointe', maj: 1, blanches: { x: [{ id: 'a', fond: 'repereVierge', carreau: 56 }, { id: 'b', fond: 'pointe', carreau: 33 }, { id: 'c', fond: 'papyrus' }] } })!
  assert.equal(d.fond, 'pointe')
  assert.deepEqual(
    d.blanches.x.map((p) => [p.fond, p.carreau]),
    [
      ['repereVierge', 56],
      ['pointe', undefined],
      ['uni', undefined],
    ],
  )
})
console.log(`\n${n} tests réussis.`)
