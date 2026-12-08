// Tests des parties PURES de « plusieurs suites sur le même graphique » (traceur, demande du professeur du 08/12/2026).
// NON importé par l'application :
//   npx esbuild scripts/verif-projection/purs-suites.test.ts --bundle --platform=node --format=esm --loader:.css=empty --outfile=<tmp>/suites.mjs && node <tmp>/suites.mjs
import assert from 'node:assert/strict'
import {
  couleurLibreSuite,
  decalagesPoints,
  FORMES_SUITES,
  formeSuite,
  latexTerme,
  lireSuite,
  limiteSuite,
  NOMS_SUITES,
  nomLibre,
  nomSuite,
  normaliserSuite,
  PALETTE_SUITES,
  tableauTermes,
  termes,
  valeurTerme,
  vueSuite,
  vueSuites,
} from '../../src/lib/projection/suites'
import type { LectureSuite, Suite } from '../../src/lib/projection/suites'
import { etatSuites } from '../../src/lib/projection/lieuxPeinture'
import { MagasinAnnotations } from '../../src/components/projection/magasinAnnotations'
import type { ElementAnnotation, PageBlanche } from '../../src/lib/projection/annotations'

let n = 0
function test(nom: string, f: () => void) {
  f()
  console.log(`ok ${++n} — ${nom}`)
}
const proche = (a: number, b: number, e = 1e-9) => Math.abs(a - b) < e
type Ok = Extract<LectureSuite, { ok: true }>
const lue = (l: LectureSuite): Ok => {
  assert.ok(l.ok, l.ok ? '' : l.erreur)
  return l as Ok
}
const page: PageBlanche = { id: 'p', fond: 'repere', ex: 1, ey: 1, angle: 'rad', marques: { zeros: false, extremums: false, intersections: false } }
const suite = (s: Partial<Suite>): Suite => ({ genre: 'suite', id: s.nom ?? 'u', saisie: '0,7u+3', u0: '2', vue: 'deux', n: 0, limite: false, couleur: '#1d52a8', ...s })
const pyDe = (v: { ey: number; cy: number }, y: number) => 360 - ((y - v.cy) / v.ey) * 40
const pxDe = (v: { ex: number; cx: number }, x: number) => 640 + ((x - v.cx) / v.ex) * 40

// ---------- noms, couleurs, formes ----------

test('noms u, v, w, t ; page d’avant sans nom = u ; premier nom libre ; quatre au plus', () => {
  assert.deepEqual([...NOMS_SUITES], ['u', 'v', 'w', 't'])
  assert.equal(nomSuite({}), 'u')
  assert.equal(nomSuite({ nom: 'w' }), 'w')
  assert.equal(nomSuite({ nom: 'z' }), 'u')
  assert.equal(nomLibre([{}]), 'v')
  assert.equal(nomLibre([{ nom: 'v' }]), 'u')
  assert.equal(nomLibre([{}, { nom: 'v' }, { nom: 'w' }]), 't')
  assert.equal(nomLibre([{}, { nom: 'v' }, { nom: 'w' }, { nom: 't' }]), null)
})
test('couleurs : palette des courbes (bleu de la suite d’avant en premier), toutes distinctes ; formes toutes distinctes', () => {
  assert.equal(PALETTE_SUITES[0], '#1d52a8')
  assert.equal(new Set(PALETTE_SUITES).size, 4)
  assert.equal(couleurLibreSuite([{ couleur: '#1d52a8' }]), '#b23a3a')
  assert.equal(couleurLibreSuite([{ couleur: '#b23a3a' }]), '#1d52a8')
  const quatre = PALETTE_SUITES.reduce<{ couleur: string }[]>((acc) => [...acc, { couleur: couleurLibreSuite(acc) }], [])
  assert.equal(new Set(quatre.map((c) => c.couleur)).size, 4)
  assert.equal(new Set(Object.values(FORMES_SUITES)).size, 4)
  assert.equal(formeSuite({}), 'rond')
  assert.equal(formeSuite({ nom: 'v' }), 'carre')
})

// ---------- saisie : v, w, t comme u ----------

test('saisie de v : « 1,2v », « 1,2vn », « v(n+1) = 1,2v_n », « vₙ₊₁ = 1,2vₙ » ; forme explicite « vₙ = 3 + 0,5n »', () => {
  for (const s of ['1,2v', '1,2vn', 'v(n+1) = 1,2v_n', 'vₙ₊₁ = 1,2vₙ', 'v_{n+1}=1,2v_{n}']) {
    const l = lue(lireSuite(s, '1', 'rad', 'v'))
    assert.ok(l.recurrence && !l.dependN, s)
    assert.equal(l.latex, 'v_{n+1} = 1{,}2v_n', s)
    assert.equal(l.nom, 'v')
  }
  const e = lue(lireSuite('vₙ = 3 + 0,5n', '', 'rad', 'v'))
  assert.ok(!e.recurrence)
  assert.equal(e.latex, 'v_n = 3 + 0{,}5n')
  assert.deepEqual(termes(e, 3), [3, 3.5, 4, 4.5])
  assert.equal(normaliserSuite('vₙ = 3 + 0,5n', 'v').explicite, true)
  const w = lue(lireSuite('w(n+1) = 0,5w + 2', '0', 'rad', 'w'))
  assert.equal(w.latex, 'w_{n+1} = 0{,}5w_n + 2')
  assert.ok(proche(limiteSuite(w)!.valeur, 4, 1e-6))
  const t = lue(lireSuite('t_{n+1} = -t_n + 1', '3', 'rad', 't'))
  assert.deepEqual(termes(t, 3), [3, -2, 3, -2])
})
test('saisie de t : une fin de mot n’est pas le terme (« √ », « tan » intacts)', () => {
  assert.equal(normaliserSuite('sqrt n + tn', 't').texte, 'sqrt n + t')
  const l = lue(lireSuite('tan(1) + 0*t + sqrt(n)', '1', 'rad', 't'))
  assert.ok(l.recurrence && l.dependN)
})
test('saisie : messages clairs (lettre d’une autre suite, x, lettre inconnue, premier terme manquant), rien d’effacé', () => {
  const a = lireSuite('1,2u', '1', 'rad', 'v')
  assert.ok(!a.ok && /suite v/.test(a.erreur) && /1,2v/.test(a.erreur), !a.ok ? a.erreur : '')
  const b = lireSuite('u_{n+1} = 1,2u_n', '1', 'rad', 'v')
  assert.ok(!b.ok && /suite v/.test(b.erreur), !b.ok ? b.erreur : '')
  const c = lireSuite('0,5x', '1', 'rad', 'w')
  assert.ok(!c.ok && /Écrivez w pour le terme/.test(c.erreur))
  const d = lireSuite('0,5w + a', '1', 'rad', 'w')
  assert.ok(!d.ok && d.erreur === 'Lettre inconnue : a. Seules w (le terme) et n (le rang) sont permises.')
  const e = lireSuite('0,5w', '', 'rad', 'w')
  assert.ok(!e.ok && e.erreur === 'Écrivez le premier terme w₀ (un nombre).')
  const f = lireSuite('1,2 −', '1', 'rad', 'v')
  assert.ok(!f.ok && f.erreur.length > 5)
})
test('suite d’avant (u, sans nom) : lecture, LaTeX, termes et messages inchangés', () => {
  for (const s of ['0,7u+3', '0,7un + 3', 'u(n+1) = 0,7u_n + 3', 'un+1 = 0,7uₙ+3']) {
    const l = lue(lireSuite(s, '2'))
    assert.deepEqual({ ...l, f: 0 }, { ...lue(lireSuite(s, '2', 'rad', 'u')), f: 0 })
    assert.equal(l.latex, 'u_{n+1} = 0{,}7u_n + 3')
  }
  assert.equal(normaliserSuite('u_{n+1}=2u_n').texte, '2u')
  const a = lireSuite('0,7u+a', '2')
  assert.ok(!a.ok && a.erreur === 'Lettre inconnue : a. Seules u (le terme) et n (le rang) sont permises.')
  const x = lireSuite('0,7x+3', '2')
  assert.ok(!x.ok && x.erreur === 'Écrivez u pour le terme (« 0,7u + 3 ») et n pour le rang, pas x.')
  const z = lireSuite('0,7u+3', '')
  assert.ok(!z.ok && z.erreur === 'Écrivez le premier terme u₀ (un nombre).')
  assert.equal(latexTerme(3, 7.259), 'u_{3} \\approx 7{,}26')
  assert.equal(latexTerme(1, 4.4), 'u_{1} = 4{,}4')
  assert.equal(latexTerme(2, NaN), 'u_{2} \\text{ n’existe pas}')
  assert.equal(latexTerme(2, 6.08, 'v'), 'v_{2} = 6{,}08')
  assert.deepEqual(valeurTerme(-0.001), { exact: false, tex: '0' })
  assert.equal(valeurTerme(Infinity), null)
})

// ---------- l'exemple du professeur ----------

test('exemple : uₙ₊₁ = 1,2uₙ, u₀ = 1 (géométrique) dépasse vₙ = 3 + 0,5n (arithmétique) à partir de n = 13', () => {
  const u = termes(lue(lireSuite('1,2u', '1')), 20)
  const v = termes(lue(lireSuite('vₙ = 3 + 0,5n', '', 'rad', 'v')), 20)
  const k = u.findIndex((x, i) => x > v[i])
  assert.equal(k, 13)
  assert.ok(u[12] < v[12] && u[13] > v[13])
  const lignes = tableauTermes([
    { n: 13, t: u },
    { n: 13, t: v },
  ])
  assert.equal(lignes.length, 14)
  assert.deepEqual(lignes[13].valeurs.map((x) => valeurTerme(x!)!.tex), ['10{,}7', '9{,}5'])
  // Vue : toutes les valeurs montrées (n de 0 à 15) dans l'écran, au-dessus de la barre du bas.
  const vue = vueSuites([u, v], [null, null], 15)
  for (const t of [u, v])
    for (let i = 0; i <= 15; i++) {
      const y = pyDe(vue, t[i])
      assert.ok(y > 20 && y < 700, `y(${i}) = ${y}`)
      const x = pxDe(vue, i)
      assert.ok(x > 0 && x < 1280)
    }
})

// ---------- points qui se touchent, tableau ----------

test('décalage : un point seul ou loin des autres ne bouge pas ; deux (trois) points qui se touchent sont écartés, centrés', () => {
  assert.deepEqual(decalagesPoints([100, 300]), [0, 0])
  assert.deepEqual(decalagesPoints([100]), [0])
  assert.deepEqual(decalagesPoints([100, 105]), [-5, 5])
  assert.deepEqual(decalagesPoints([105, 100]), [-5, 5])
  assert.deepEqual(decalagesPoints([200, 210, 220]), [-10, 0, 10])
  assert.deepEqual(decalagesPoints([200, null, 204]), [-5, 0, 5])
  assert.deepEqual(decalagesPoints([200, 400, 404, 600]), [0, -5, 5, 0])
  // Mêmes valeurs : jamais l'un sur l'autre.
  const d = decalagesPoints([300, 300, 300, 300], 18, 10)
  assert.equal(new Set(d).size, 4)
})
test('tableau des termes côte à côte : une ligne par rang jusqu’au plus grand n, cases vides au-delà du n de chaque suite', () => {
  const lignes = tableauTermes([
    { n: 2, t: [1, 2, 3, 4] },
    { n: 0, t: [5, 6, 7, 8] },
  ])
  assert.deepEqual(lignes, [
    { k: 0, valeurs: [1, 5] },
    { k: 1, valeurs: [2, null] },
    { k: 2, valeurs: [3, null] },
  ])
  assert.deepEqual(tableauTermes([]), [])
})
test('vue de plusieurs suites : une seule suite = la vue « points » d’avant', () => {
  const t = termes(lue(lireSuite('0,7u+3', '2')), 10)
  assert.deepEqual(vueSuites([t], [10], 5), vueSuite(t, 'points', 10, 5))
  assert.deepEqual(vueSuite(t, 'deux', 10, 5), { ex: 1, ey: 1, cx: -1.5, cy: 6.5 })
})

// ---------- état de la page ----------

test('page : une suite seule garde l’affichage d’avant ; plusieurs : cachées exclues, une seule toile, et seulement si possible', () => {
  const u = suite({})
  const seule = etatSuites([u], page)
  assert.equal(seule.plusieurs, false)
  assert.equal(seule.lues.length, 1)
  assert.equal(seule.toile, null)
  // Une suite seule cachée (sa sœur retirée) reste montrée.
  assert.equal(etatSuites([{ ...u, cachee: true }], page).lues.length, 1)
  const v = suite({ nom: 'v', id: 'v', saisie: '3 + 0,5n', u0: '', couleur: '#b23a3a', toile: true })
  const deux = etatSuites([u, v], page)
  assert.equal(deux.plusieurs, true)
  assert.equal(deux.lues.length, 2)
  assert.equal(deux.toile, null, 'pas de toile pour une forme explicite')
  const avecToile = etatSuites([{ ...u, toile: true }, v], page)
  assert.equal(avecToile.toile?.s.id, 'u')
  const cachee = etatSuites([{ ...u, toile: true, cachee: true }, v], page)
  assert.equal(cachee.lues.length, 1)
  assert.equal(cachee.toile, null)
  const lim = etatSuites([{ ...u, limite: true }, v], page)
  assert.ok(lim.lues[0].lim && proche(lim.lues[0].lim.valeur, 10, 1e-6))
  assert.equal(lim.lues[1].lim, null)
})

// ---------- annuler : un geste, un « Annuler » ----------

test('« Terme suivant » pour toutes : un seul Ctrl+Z remet toutes les suites ; une modification seule reste un pas', () => {
  const m = new MagasinAnnotations()
  const cle = 'b:p'
  const u = suite({ n: 2 })
  const v = suite({ nom: 'v', id: 'v', saisie: '3 + 0,5n', u0: '', n: 2 })
  m.ajouter(cle, u)
  m.ajouter(cle, v)
  const lire = () => (m.liste(cle) as ElementAnnotation[]).map((e) => (e as Suite).n)
  m.noterModif(cle, u)
  m.remplacer(cle, { ...u, n: 3 })
  m.noterModifs(cle, [{ ...u, n: 3 }, v])
  m.remplacer(cle, { ...u, n: 4 })
  m.remplacer(cle, { ...v, n: 3 })
  assert.deepEqual(lire(), [4, 3])
  m.annuler(cle)
  assert.deepEqual(lire(), [3, 2], 'les deux suites reculent d’un seul coup')
  m.annuler(cle)
  assert.deepEqual(lire(), [2, 2])
  m.annuler(cle)
  assert.equal(m.liste(cle).length, 1, 'puis le dernier ajout part, comme avant')
})

console.log(`${n} tests purs : tout est bon.`)
