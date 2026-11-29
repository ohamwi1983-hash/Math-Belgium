// Tests de la logique PURE de « Je n'ai pas compris ce point » (29/11/2026). Lancés par `node scripts/tester-pas-compris.mjs`
// (esbuild assemble ce fichier et les modules du site, puis node l'exécute) — sans navigateur.
import assert from 'node:assert/strict'
import {
  avecPasCompris,
  avecQuestion,
  avecSignale,
  clePoint,
  etatVide,
  lireEtatPasCompris,
  sansPasCompris,
  sectionsPasComprises,
  QUESTION_MAX,
  regrouperSignalements,
} from '../src/lib/pasCompris'
import { aRetravailler, pasEncoreCompris, suiviChapitre } from '../src/lib/suiviChapitres'
import { pointsDAvant } from '../src/lib/prerequisChapitre'
import { exempleDuPoint } from '../src/lib/exempleJeBloque'
import { lireReponsePageClasse } from '../src/lib/pageClasse'
import { LEVELS } from '../src/content/chaptersIndex'
import type { ChapterContent, ChapterSection } from '../src/content/types'

let n = 0
function test(nom: string, f: () => void) {
  f()
  n++
  console.log(`ok ${n} — ${nom}`)
}

const stat = LEVELS.flatMap((l) => l.chapters).find((c) => c.levelSlug === '4e' && c.slug === 'statistique-descriptive') as ChapterContent
const titre = (s: ChapterSection) => s.titreCourt ?? s.title

test('clé d’un point, lecture tolérante (entrées mal formées ignorées, question bornée)', () => {
  assert.equal(clePoint('4e', 'statistique-descriptive', 'mediane'), '4e/statistique-descriptive#mediane')
  const e = lireEtatPasCompris({
    v: 1,
    p: {
      '4e/stat#a': { t: 5, r: 'mot', q: 'x'.repeat(900) },
      '4e/stat#b': { t: 'non' },
      'mauvaise clé': { t: 1 },
      '4e/stat#c': { t: 7, r: 'inconnue', q: '   ' },
    },
    s: ['4e/stat#a', 'pas une clé', '4e/stat#a', 3],
  })
  assert.deepEqual(Object.keys(e.p).sort(), ['4e/stat#a', '4e/stat#c'])
  assert.equal(e.p['4e/stat#a'].r, 'mot')
  assert.equal(e.p['4e/stat#a'].q!.length, QUESTION_MAX)
  assert.equal(e.p['4e/stat#c'].r, undefined)
  assert.equal(e.p['4e/stat#c'].q, undefined)
  assert.deepEqual(e.s, ['4e/stat#a'])
  assert.deepEqual(lireEtatPasCompris(null), etatVide())
  assert.deepEqual(lireEtatPasCompris([1, 2]), etatVide())
})

test('marquer, question gardée, compris retire, signalé reste', () => {
  let e = avecPasCompris(etatVide(), '4e/stat#a', 'exemple', 100)
  e = avecQuestion(e, '4e/stat#a', 'Pourquoi 13 et pas 5 ?')
  e = avecPasCompris(e, '4e/stat#a', undefined, 200) // « Pas encore » une 2e fois sans réponse : réponse et question gardées
  assert.deepEqual(e.p['4e/stat#a'], { t: 200, r: 'exemple', q: 'Pourquoi 13 et pas 5 ?' })
  e = avecPasCompris(e, '4e/stat#a', 'mot', 300)
  assert.equal(e.p['4e/stat#a'].r, 'mot')
  assert.equal(avecQuestion(e, '4e/stat#a', '  ').p['4e/stat#a'].q, undefined)
  assert.equal(avecQuestion(e, '4e/stat#z', 'rien'), e) // point non gardé : sans effet
  e = avecSignale(e, '4e/stat#a')
  assert.equal(avecSignale(e, '4e/stat#a'), e)
  e = sansPasCompris(e, '4e/stat#a')
  assert.deepEqual(e.p, {})
  assert.deepEqual(e.s, ['4e/stat#a'])
  const ids = sectionsPasComprises(avecPasCompris(avecPasCompris(etatVide(), '4e/stat#a', 'mot', 1), '5e-4h/stat#b', 'mot', 1), '4e', 'stat')
  assert.deepEqual([...ids], ['a'])
})

test('Ma progression : un point « pas encore compris » est « à retravailler », avec son pourquoi', () => {
  const s4 = stat.sections[3]
  const sans = suiviChapitre(stat, {}, { lues: [], derniere: null }, {}, titre)
  assert.ok(sans.etapes.every((e) => !e.pasCompris && e.ton !== 'retravailler'))
  assert.equal(sans.actif, false)
  const avec = suiviChapitre(stat, {}, { lues: [], derniere: null }, {}, titre, new Set([s4.id]))
  const e = avec.etapes.find((x) => x.section?.id === s4.id)!
  assert.equal(e.pasCompris, true)
  assert.equal(e.ton, 'retravailler')
  assert.match(e.pourquoi!, /pas encore compris/)
  assert.equal(avec.actif, true)
  assert.deepEqual(pasEncoreCompris(avec).map((x) => x.section?.id), [s4.id])
  assert.ok(aRetravailler(avec).some((x) => x.section?.id === s4.id))
  // Avec des essais ratés en plus : les deux raisons.
  const gen = s4.blocks.find((b) => b.kind === 'entrainement')
  if (gen && gen.kind === 'entrainement') {
    const t = Date.now()
    const avecEssais = suiviChapitre(stat, { [gen.generatorId]: [{ t, e: 'r' }, { t: t + 1, e: 'r' }] }, { lues: [], derniere: null }, {}, titre, new Set([s4.id]))
    const p = avecEssais.etapes.find((x) => x.section?.id === s4.id)!.pourquoi!
    assert.match(p, /^Tu as dit «.pas encore compris.»\. 2 ratés/)
    assert.match(p, /ratés/)
  }
})

test('points d’avant du même chapitre : cités, sinon les deux précédents', () => {
  assert.deepEqual(pointsDAvant(stat, stat.sections[0]), [])
  assert.deepEqual(pointsDAvant(stat, stat.sections[1]).map((s) => s.id), [stat.sections[0].id])
  assert.deepEqual(pointsDAvant(stat, stat.sections[3]).map((s) => s.id), [stat.sections[1].id, stat.sections[2].id])
  // Point qui cite un point d'avant par un lien nommé ou une entrée `utilise` vers son chapitre.
  const faux: ChapterContent = {
    ...stat,
    sections: [
      ...stat.sections.slice(0, 4),
      { ...stat.sections[4], essentiel: [`Comme au [[4e/statistique-descriptive#${stat.sections[0].id}|point 1]].`], utilise: [{ cible: `4e/statistique-descriptive#${stat.sections[2].id}`, poids: 'utile' }] },
    ],
  }
  assert.deepEqual(pointsDAvant(faux, faux.sections[4]).map((s) => s.id), [stat.sections[0].id, stat.sections[2].id])
})

test('exemple guidé d’un point : celui de « Je bloque », sinon le dernier exemple, jamais une démonstration', () => {
  for (const c of LEVELS.flatMap((l) => l.chapters))
    for (const s of c.sections) {
      const b = exempleDuPoint(s)
      if (b) {
        assert.ok(s.blocks.includes(b))
        if (b.kind === 'exempleLibre') assert.ok(!/^\s*démonstration/i.test(b.label ?? ''))
      }
    }
  const sec: ChapterSection = {
    ...stat.sections[0],
    blocks: [
      { kind: 'exempleLibre', label: 'Démonstration — x', blocks: [] },
      { kind: 'exemple', badge: 'A', formula: 'a', steps: [], result: { tag: '', text: '' } },
      { kind: 'para', text: 'texte' },
      { kind: 'exemple', badge: 'B', formula: 'b', steps: [], result: { tag: '', text: '' } },
    ],
  } as ChapterSection
  const b = exempleDuPoint(sec)
  assert.ok(b && b.kind === 'exemple' && b.badge === 'B')
})

test('page de classe : l’option « pas encore compris » lue (vraie seulement si `pas_compris: true`)', () => {
  const ok = lireReponsePageClasse({ statut: 'ok', classe: '4e C', mis_a_jour: null, pas_compris: true })
  assert.ok(ok && ok.statut === 'ok' && ok.page.pasCompris === true)
  const non = lireReponsePageClasse({ statut: 'ok', classe: '4e C', mis_a_jour: null, pas_compris: 'oui' })
  assert.ok(non && non.statut === 'ok' && non.page.pasCompris === false)
  const sans = lireReponsePageClasse({ statut: 'ok', classe: '4e C', mis_a_jour: null })
  assert.ok(sans && sans.statut === 'ok' && sans.page.pasCompris === false)
})

test('carte du professeur : regroupement par point, répartition par réponse, autre classe ignorée', () => {
  const l = (classe_id: string, section: string, reponse: 'mot' | 'exemple' | 'avant' | 'sais-pas' | null) => ({ classe_id, chapitre: '4e/statistique-descriptive', section, reponse, jour: '2026-11-28' })
  const g = regrouperSignalements(
    [l('A', 's4', 'exemple'), l('A', 's4', 'exemple'), l('A', 's4', 'mot'), l('A', 's2', 'avant'), l('B', 's2', 'mot'), l('A', 's4', null), l('A', 's2', 'sais-pas')],
    'A',
  )
  assert.deepEqual(g.map((x) => [x.section, x.total]), [['s4', 4], ['s2', 2]])
  assert.deepEqual(g[0].parReponse, { mot: 1, exemple: 2, avant: 0, 'sais-pas': 0 })
  assert.deepEqual(regrouperSignalements([], 'A'), [])
})

console.log(`\n${n} tests réussis.`)
