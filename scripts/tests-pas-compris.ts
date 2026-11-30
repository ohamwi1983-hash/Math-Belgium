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
  estIdPassage,
} from '../src/lib/pasCompris'
import { blocDuPassage, debutTexte, motsDuPassage, passageDe, passagesDuPoint, prerequisDuPassage } from '../src/lib/passagesPoint'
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

/* ---------------------------------------------- « Montre-moi ce que tu n'as pas compris » (passage, 30/11/2026) */

const position = stat.sections.find((s) => s.id === 'position') as ChapterSection

test('passages du point 4 : ordre de l’écran, libellés courts, identifiants stables', () => {
  const p = passagesDuPoint(position)
  assert.deepEqual(
    p.map((x) => x.i),
    [-1, 2, 3, 4, 5, 6, 8, 9, 11, 12, 10, 14, 18, 22, 19, 15, 16, 17, 20, 0, 1],
  )
  const de = (i: number) => p.find((x) => x.i === i)!
  assert.equal(de(-1).libelle, 'L’essentiel du point')
  assert.equal(de(-1).k, 'essentiel')
  assert.equal(de(10).libelle, 'Exemple résolu 2 — lire la médiane sur le polygone')
  assert.equal(de(10).nom, 'l’exemple résolu 2')
  assert.equal(de(10).genre, 'exemple')
  assert.equal(de(6).libelle, 'Exemple résolu 1 — données discrètes, n = 20')
  assert.equal(de(17).libelle, 'Exemple résolu 5 — deux modes')
  assert.equal(de(4).libelle, 'Méthode — La règle du seuil')
  assert.equal(de(4).nom.replace(/\u00a0/g, ' '), 'la méthode « La règle du seuil »')
  assert.ok(/^«\u00a0Ces paramètres décrivent une série par le rang[^»]*…\u00a0»$/.test(de(3).libelle), de(3).libelle)
  assert.ok(de(3).nom.startsWith('le paragraphe «\u00a0Ces paramètres'), de(3).nom)
  assert.ok(de(12).libelle.startsWith('Atelier — '), de(12).libelle)
  assert.ok(de(0).libelle.startsWith('Vidéo — Médiane, quartiles et mode (1/2)'), de(0).libelle)
  assert.ok(de(20).libelle.startsWith('Dans la vraie vie — '), de(20).libelle)
  assert.equal(de(8).partie, 'Données en classes : le polygone des effectifs cumulés')
  assert.equal(de(3).partie, undefined)
  // L'exemple montré par « Je bloque » / le mini-parcours n'est pas l'exemple résolu 2.
  assert.notEqual(exempleDuPoint(position), position.blocks[10])
  assert.equal(exempleDuPoint(position), position.blocks[17])
  assert.equal(passageDe(position, { i: 10, k: 'exempleLibre' })?.libelle, de(10).libelle)
  assert.equal(passageDe(position, { i: 10, k: 'para' }), null) // type différent : le contenu a changé
  assert.equal(passageDe(position, { i: 300, k: 'para' }), null)
  assert.equal(blocDuPassage(position, { i: 10, k: 'exempleLibre' }), position.blocks[10])
  assert.equal(blocDuPassage(position, { i: -1, k: 'essentiel' }), null)
})

test('passages de TOUS les points : identifiants valides et uniques, libellés propres (KaTeX entier, sans lien)', () => {
  let total = 0
  for (const c of LEVELS.flatMap((l) => l.chapters))
    for (const s of c.sections) {
      const p = passagesDuPoint(s)
      const cles = new Set(p.map((x) => `${x.i}:${x.k}`))
      assert.equal(cles.size, p.length, `${c.slug}#${s.id} : doublon`)
      // Chaque bloc qui n'est ni sous-titre ni carte « À toi » est un passage.
      assert.equal(p.filter((x) => x.i >= 0).length, s.blocks.filter((b) => b.kind !== 'subheading' && b.kind !== 'entrainement').length, `${c.slug}#${s.id}`)
      for (const x of p) {
        assert.ok(estIdPassage({ i: x.i, k: x.k }), `${c.slug}#${s.id} : ${x.i}:${x.k}`)
        assert.ok(x.libelle.trim().length > 0 && x.nom.trim().length > 0)
        for (const t of [x.libelle, x.nom]) {
          assert.ok(!t.includes('[['), `${c.slug}#${s.id} : lien dans « ${t} »`)
          assert.equal((t.match(/\$/g) ?? []).length % 2, 0, `${c.slug}#${s.id} : formule coupée dans « ${t} »`)
          assert.ok(!/\*\*/.test(t), `${c.slug}#${s.id} : gras dans « ${t} »`)
          assert.ok(t.replace(/\$[^$]+\$/g, 'xxx').length <= 140, `${c.slug}#${s.id} : libellé trop long « ${t} »`)
        }
        assert.equal(passageDe(s, x), x)
        total++
      }
    }
  assert.ok(total > 1500, `${total} passages`)
})

test('démonstration : genre à part, refaite pas à pas, numérotée hors des exemples', () => {
  const comb = LEVELS.flatMap((l) => l.chapters).find((c) => c.levelSlug === '6e-6h' && c.slug === 'analyse-combinatoire') as ChapterContent
  const s = comb.sections.find((x) => x.blocks.some((b) => b.kind === 'exempleLibre' && /^Démonstration/.test(b.label ?? ''))) as ChapterSection
  const demos = passagesDuPoint(s).filter((x) => x.genre === 'demo')
  assert.ok(demos.length >= 1)
  assert.ok(demos.every((d) => d.libelle.startsWith('Démonstration')), demos.map((d) => d.libelle).join(' | '))
  assert.ok(passagesDuPoint(s).filter((x) => x.genre === 'exemple').every((x) => x.libelle.startsWith('Exemple résolu')))
})

test('début d’un texte : formule jamais coupée, « … » si coupé, gras et liens en clair', () => {
  assert.equal(debutTexte('Court.'), 'Court.')
  const t = debutTexte('La médiane $\\text{Me}$ vaut **la valeur** du rang $\\dfrac{n+1}{2}$ quand la série est rangée dans l’ordre croissant des valeurs', 40)
  assert.ok(t.endsWith('…'), t)
  assert.equal((t.match(/\$/g) ?? []).length % 2, 0, t)
  assert.ok(!t.includes('**'), t)
  assert.equal(debutTexte('Voir [[4e/statistique-descriptive#position|la règle]] ici.'), 'Voir la règle ici.')
})

test('état : passage gardé avec le point, lecture tolérante, une autre réponse l’oublie', () => {
  const e0 = lireEtatPasCompris({ v: 1, p: { '4e/stat#a': { t: 1, r: 'exemple', b: { i: 10, k: 'exempleLibre' } }, '4e/stat#b': { t: 1, b: { i: 'x', k: 'para' } }, '4e/stat#c': { t: 1, b: { i: -1, k: 'para' } }, '4e/stat#d': { t: 1, b: { i: 3, k: 'pa ra' } } }, s: [] })
  assert.deepEqual(e0.p['4e/stat#a'].b, { i: 10, k: 'exempleLibre' })
  assert.equal(e0.p['4e/stat#b'].b, undefined)
  assert.equal(e0.p['4e/stat#c'].b, undefined)
  assert.equal(e0.p['4e/stat#d'].b, undefined)
  // Anciennes données (sans `b`) : lues sans erreur.
  assert.deepEqual(lireEtatPasCompris({ v: 1, p: { '4e/stat#a': { t: 1, r: 'exemple' } }, s: [] }).p['4e/stat#a'], { t: 1, r: 'exemple' })
  let e = avecPasCompris(etatVide(), '4e/stat#a', 'exemple', 1, { i: 10, k: 'exempleLibre' })
  e = avecQuestion(e, '4e/stat#a', 'Pourquoi ?')
  assert.deepEqual(e.p['4e/stat#a'], { t: 1, r: 'exemple', q: 'Pourquoi ?', b: { i: 10, k: 'exempleLibre' } })
  e = avecPasCompris(e, '4e/stat#a', undefined, 2)
  assert.deepEqual(e.p['4e/stat#a'].b, { i: 10, k: 'exempleLibre' })
  e = avecPasCompris(e, '4e/stat#a', 'mot', 3)
  assert.equal(e.p['4e/stat#a'].b, undefined)
  assert.equal(avecPasCompris(etatVide(), 'k', 'exemple', 1, { i: 600, k: 'para' }).p.k.b, undefined)
  assert.ok(!estIdPassage({ i: 3, k: 'essentiel' }) && estIdPassage({ i: -1, k: 'essentiel' }) && !estIdPassage({ i: 1.5, k: 'para' }))
})

test('carte du professeur : détail par passage (0015), libellé recalculé ; sans 0015 rien de plus', () => {
  const l = (bloc?: number, bloc_type?: string) => ({ classe_id: 'A', chapitre: '4e/statistique-descriptive', section: 'position', reponse: 'exemple' as const, jour: '2026-11-28', ...(bloc === undefined ? {} : { bloc, bloc_type }) })
  const g = regrouperSignalements([l(10, 'exempleLibre'), l(3, 'para'), l(10, 'exempleLibre'), l(10, 'exempleLibre'), l(), l(5, null as unknown as string), l(7, 'zzz')], 'A')
  assert.equal(g[0].total, 7)
  assert.deepEqual(g[0].passages, [{ i: 10, k: 'exempleLibre', n: 3 }, { i: 3, k: 'para', n: 1 }, { i: 7, k: 'zzz', n: 1 }])
  assert.equal(passageDe(position, g[0].passages[0])?.nom, 'l’exemple résolu 2')
  assert.equal(passageDe(position, g[0].passages[2]), null) // « un passage modifié depuis »
  assert.deepEqual(regrouperSignalements([l(), l()], 'A')[0].passages, [])
})

test('passage seul : mots du cours repérés, ce qu’il suppose (utilise + liens nommés du bloc)', () => {
  const mots = motsDuPassage(stat.lexique, position, { i: 3, k: 'para' }).map((m) => m.mot)
  assert.ok(mots.includes('quartile') && !mots.includes('rang'), mots.join(', ')) // « **rang** » en gras : défini sur place, pas repéré
  assert.deepEqual(motsDuPassage(undefined, position, { i: 3, k: 'para' }), [])
  assert.ok(motsDuPassage(stat.lexique, position, { i: -1, k: 'essentiel' }).length >= 1)
  // Un bloc qui cite un autre point par un lien nommé.
  let trouve = false
  for (const c of LEVELS.flatMap((x) => x.chapters))
    for (const s of c.sections)
      s.blocks.forEach((b, i) => {
        if (trouve || b.kind === 'subheading' || b.kind === 'entrainement') return
        const m = /\[\[([^\]|#]+)#([^\]|]+)/.exec(JSON.stringify(b))
        if (!m || m[2] === s.id) return
        const pre = prerequisDuPassage(c, s, { i, k: b.kind })
        assert.ok(pre.some((p) => p.href.endsWith(`#${m[2]}`)), `${c.slug}#${s.id}:${i} → ${m[1]}#${m[2]}`)
        assert.ok(pre.every((p) => /point \d+$/.test(p.ou) && p.numero >= 1))
        trouve = true
      })
  assert.ok(trouve, 'au moins un bloc avec un lien nommé')
})

console.log(`\n${n} tests réussis.`)
