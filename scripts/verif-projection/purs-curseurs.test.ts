// Tests des parties PURES des retours du professeur du 02/12/2026 sur le traceur : courbe déjà tracée MODIFIÉE (même courbe,
// paramètres gardés / ajoutés / retirés, animation arrêtée, genre gardé), ▶ / ⏸, coin du panneau réduit.
// NON importé par l'application :
//   npx esbuild scripts/verif-projection/purs-curseurs.test.ts --bundle --platform=node --format=esm --loader:.css=empty --outfile=<tmp>/c.mjs && node <tmp>/c.mjs
import assert from 'node:assert/strict'
import { lireModification, texteCourbe } from '../../src/lib/projection/equations'
import { arreterAnimation, basculerAnimation, courbeModifiee, meilleurCoin, PARAMETRE_DEFAUT, valeursCourbe } from '../../src/lib/projection/traceurEnrichi'
import type { Courbe } from '../../src/lib/projection/annotations'

let n = 0
function test(nom: string, f: () => void) {
  f()
  console.log(`ok ${++n} — ${nom}`)
}

const f: Courbe = {
  genre: 'courbe',
  id: 'f1',
  nom: 'f',
  saisie: 'a x^2 + b x + c',
  couleur: '#1d52a8',
  epaisseur: 5,
  params: { a: { v: 2, min: -3, max: 3, pas: 0.25 }, b: { v: -1, min: -5, max: 5, pas: 0.5 }, c: { v: 1.5, min: -5, max: 5, pas: 0.5 } },
  trace: true,
  traces: [{ a: 1, b: -1, c: 1.5 }, { a: 2, b: -1, c: 1.5 }],
}

test('modifier f en a(x − 2)² + c : même id, nom, couleur, épaisseur ; a et c gardés (valeur, bornes, pas), b retiré', () => {
  const r = lireModification(f, 'a(x-2)^2+c', 'rad')
  assert.ok(r.ok && !r.inchangee)
  if (!r.ok) return
  const c = r.courbe
  assert.equal(c.id, 'f1')
  assert.equal(c.nom, 'f')
  assert.equal(c.couleur, '#1d52a8')
  assert.equal(c.epaisseur, 5)
  assert.equal(c.saisie, 'a(x-2)^2+c')
  assert.deepEqual(Object.keys(c.params!), ['a', 'c'])
  assert.deepEqual(c.params!.a, { v: 2, min: -3, max: 3, pas: 0.25 })
  assert.deepEqual(c.params!.c, { v: 1.5, min: -5, max: 5, pas: 0.5 })
  assert.equal(c.sorte, undefined)
  // Famille effacée (elle montrait l'ancienne expression), « Laisser une trace » gardé : elle repart de la courbe actuelle.
  assert.equal(c.trace, true)
  assert.deepEqual(c.traces, [{ a: 2, c: 1.5 }])
  // L'original n'est pas touché (annuler le remet tel quel).
  assert.equal(f.saisie, 'a x^2 + b x + c')
  assert.ok(f.params!.b)
})

test('nouvelle lettre : curseur par défaut ; plus de lettre : plus de curseurs ni de trace', () => {
  const r = lireModification(f, 'a x^2 + k', 'rad')
  assert.ok(r.ok)
  if (!r.ok) return
  assert.deepEqual(Object.keys(r.courbe.params!), ['a', 'k'])
  assert.deepEqual(r.courbe.params!.k, PARAMETRE_DEFAUT)
  const r2 = lireModification(f, 'x^2 - 4', 'rad')
  assert.ok(r2.ok)
  if (!r2.ok) return
  assert.equal(r2.courbe.params, undefined)
  assert.equal(r2.courbe.trace, undefined)
  assert.equal(r2.courbe.traces, undefined)
  assert.equal(valeursCourbe(r2.courbe), undefined)
})

test('animation en cours : arrêtée, la lettre garde la valeur atteinte (sur un cran)', () => {
  const debut = 1_000_000
  const anime: Courbe = { ...f, animation: { nom: 'a', debut } }
  // 1,5 s après le début d'un aller-retour de 6 s : un quart du chemin → a = −3 + 6 × 0,5 = 0.
  const r = lireModification(anime, 'a(x-2)^2+c', 'rad', debut + 1500)
  assert.ok(r.ok)
  if (!r.ok) return
  assert.equal(r.courbe.animation, null)
  assert.equal(r.courbe.params!.a.v, 0)
  const s = arreterAnimation(anime, debut + 1500)
  assert.equal(s.animation, null)
  assert.equal(s.params!.a.v, 0)
})

test('expression illisible : message, rien de changé ; même expression : inchangée', () => {
  const r = lireModification(f, 'a(x-2)^2 +', 'rad')
  assert.ok(!r.ok && r.erreur.length > 0)
  const r2 = lireModification(f, '', 'rad')
  assert.ok(!r2.ok)
  const r3 = lireModification(f, texteCourbe(f), 'rad')
  assert.ok(r3.ok && r3.inchangee && r3.courbe === f)
  const r4 = lireModification(f, 'f(x) = a x^2 + b x + c', 'rad')
  assert.ok(r4.ok && r4.inchangee)
})

test('genre gardé : une fonction ne devient pas une équation ; une équation peut devenir une inéquation', () => {
  const r = lireModification(f, 'x^2 + y^2 = 9', 'rad')
  assert.ok(!r.ok && /fonction/.test(r.erreur))
  const cercle: Courbe = { genre: 'courbe', id: 'c1', nom: 'C1', sorte: 'equation', saisie: 'x^2+y^2=9', couleur: '#b23a3a', epaisseur: 5, pointM: [3, 0], commentaires: { sommets: true } }
  const r2 = lireModification(cercle, 'x^2+y^2<=r', 'rad')
  assert.ok(r2.ok)
  if (!r2.ok) return
  assert.equal(r2.courbe.sorte, 'region')
  assert.equal(r2.courbe.nom, 'C1')
  assert.deepEqual(Object.keys(r2.courbe.params!), ['r'])
  assert.equal(r2.courbe.pointM, undefined)
  assert.deepEqual(r2.courbe.commentaires, { sommets: true })
  const r3 = lireModification(cercle, 'x - 1', 'rad')
  assert.ok(!r3.ok && /équation/.test(r3.erreur))
})

test('paramétrée : texte pré-rempli « (x(t) ; y(t)) », t gardé (bornes), autres lettres suivies', () => {
  const p: Courbe = {
    genre: 'courbe',
    id: 'p1',
    nom: 'C2',
    sorte: 'parametree',
    saisie: '3cos(t)',
    saisieY: '2sin(t)',
    tDe: '0',
    tA: '2π',
    couleur: '#2f7a4f',
    epaisseur: 5,
    pointTrace: true,
    params: { t: { v: 1, min: 0, max: 6.28, pas: 0.01 } },
  }
  assert.equal(texteCourbe(p), '(3cos(t) ; 2sin(t))')
  const r = lireModification(p, '(a cos(t) ; 2sin(t))', 'rad')
  assert.ok(r.ok)
  if (!r.ok) return
  assert.equal(r.courbe.sorte, 'parametree')
  assert.equal(r.courbe.saisie, 'a cos(t)')
  assert.equal(r.courbe.saisieY, '2sin(t)')
  assert.deepEqual(Object.keys(r.courbe.params!).sort(), ['a', 't'])
  assert.deepEqual(r.courbe.params!.t, { v: 1, min: 0, max: 6.28, pas: 0.01 })
  assert.equal(r.courbe.tA, '2π')
  const r2 = lireModification(p, 'x^2', 'rad')
  assert.ok(!r2.ok && /paramétrée/.test(r2.erreur))
})

test('▶ / ⏸ : lance l’animation d’une lettre, en arrête une autre, s’arrête au second appui', () => {
  const m = 2_000_000
  const g: Courbe = { ...f, trace: false, traces: [] }
  const a = basculerAnimation(g, 'a', m)
  assert.equal(a.animation?.nom, 'a')
  // Départ à la valeur actuelle (aucun saut).
  assert.ok(Math.abs(valeursCourbe(a, m)!.a - 2) < 1e-9)
  const b = basculerAnimation(a, 'b', m + 1000)
  assert.equal(b.animation?.nom, 'b')
  assert.notEqual(b.params!.a.v, undefined)
  const arret = basculerAnimation(b, 'b', m + 1500)
  assert.equal(arret.animation, null)
  const t = courbeModifiee(g, { sorte: 'fonction', saisie: 'a x', params: ['a'] }, m)
  assert.deepEqual(Object.keys(t.params!), ['a'])
})

test('coin du panneau réduit : celui qui cache le moins (points pondérés, étiquettes) ; à égalité, l’ordre donné', () => {
  const cand = [
    { coin: 'haut-droite' as const, x: 900, y: 8, l: 300, h: 200 },
    { coin: 'bas-droite' as const, x: 900, y: 500, l: 300, h: 200 },
    { coin: 'haut-gauche' as const, x: 8, y: 70, l: 300, h: 200 },
  ]
  // Une parabole qui monte à droite : beaucoup de points en haut à droite.
  const points: [number, number, number][] = []
  for (let x = 640; x < 1280; x += 4) points.push([x, 360 - ((x - 640) / 40) ** 2 * 6, 1])
  assert.equal(meilleurCoin(cand, points, []), 'bas-droite')
  // Une étiquette en bas à droite (boîte « a = 1 : f(x) = … ») : 40 points de pénalité, le haut à gauche est libre.
  assert.equal(meilleurCoin(cand, points, [{ x: 950, y: 600, l: 200, h: 40 }]), 'haut-gauche')
  assert.equal(meilleurCoin(cand, [], []), 'haut-droite')
  assert.equal(meilleurCoin([], [], []), null)
})

console.log(`\n${n} tests réussis.`)
