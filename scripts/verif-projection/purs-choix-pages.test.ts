// « Choisir les pages à partager » de la projection annotée (13/12/2026) — logique pure. Lancé par
//   node scripts/verif-projection/tester-choix-pages.mjs
// (chargé par `vite.ssrLoadModule`, comme `scripts/guide/inventaire-contenu.mjs` : `chaptersIndex.ts` tire tout le registre
// des générateurs, qu'esbuild seul ne sait plus empaqueter — polices `?url`, noms de fichiers ne différant que par la casse).
import {
  basculerPages,
  choixAPublier,
  compterPages,
  donneesPartagees,
  ecrireRetireesMemoire,
  elementsAnnotes,
  encoderChoixPages,
  filtreChoixPublie,
  groupesParPoint,
  lireChoixPages,
  lireRetireesMemoire,
  pageGardee,
  retireesExistantes,
  retireesSaufAnnotees,
  tailleChoix,
  textePages,
  TAILLE_MAX_CHOIX,
  titreDiapo,
} from '../../src/lib/projection/choixPages'
import { lireChoixPublie } from '../../src/lib/projection/synchroAnnotations'
import { construireDiapos, INCLUSIONS, type Diapo } from '../../src/lib/projection/diapos'
import type { DonneesAnnotations, ElementAnnotation, PageBlanche } from '../../src/lib/projection/annotations'
import type { PageExercice } from '../../src/lib/projection/exerciceTableau'
import { LEVELS, findChapter } from '../../src/content/chaptersIndex'

let ok = 0
let ko = 0
const v = (c: boolean, m: string) => {
  if (c) ok++
  else {
    ko++
    console.log('ÉCHEC', m)
  }
}
const eg = (a: unknown, b: unknown, m: string) => v(JSON.stringify(a) === JSON.stringify(b), `${m} — obtenu ${JSON.stringify(a)}, attendu ${JSON.stringify(b)}`)

// sessionStorage minimal (Node).
const magasin = new Map<string, string>()
;(globalThis as unknown as { sessionStorage: Storage }).sessionStorage = {
  getItem: (k: string) => magasin.get(k) ?? null,
  setItem: (k: string, val: string) => void magasin.set(k, String(val)),
  removeItem: (k: string) => void magasin.delete(k),
  clear: () => magasin.clear(),
  key: () => null,
  length: 0,
} as Storage

// ---------- séance factice : 2 points, 5 diapos, 2 feuilles ajoutées (1 vierge), un générateur (2 écrans annotés) ----------
const section = (id: string, number: number, title: string) => ({ id, number, title, blocks: [] }) as unknown as Diapo['section']
const s1 = section('pt-a', 1, 'Premier point')
const s2 = section('pt-b', 2, 'Deuxième point avec $x^2$')
const diapo = (cle: string, s: Diapo['section'], type: Diapo['type'] = 'titre', extra: Record<string, unknown> = {}) =>
  ({ cle, section: s, pas: 0, notes: [], type, intertitres: [], ...extra }) as unknown as Diapo
const diapos: Diapo[] = [
  diapo('pt-a:titre', s1),
  diapo('pt-a:essentiel', s1, 'essentiel', { phrases: [] }),
  diapo('pt-b:titre', s2),
  diapo('pt-b:2', s2, 'exemple', { lignes: [], debut: 0, total: 3 }),
  diapo('pt-b:3', s2, 'entrainement', { titre: 'Résoudre', generatorId: 'gen7', description: [], where: '', lien: '', lienPublic: '' }),
]
const trait = (id: string): ElementAnnotation => ({ id, points: [[0, 0], [10, 10]], couleur: '#000', epaisseur: 4, fluo: false, gomme: false }) as unknown as ElementAnnotation
const blanche = (id: string): PageBlanche => ({ id, fond: 'uni', ex: 1, ey: 1, angle: 'rad', marques: { zeros: false, extremums: false, intersections: false } })
const exo: PageExercice = { id: 'xabc', gen: 'gen7', n: 2, essai: 0, etape: 2, total: 3, taille: 130 } as PageExercice
const donnees: DonneesAnnotations = {
  v: 1,
  pages: [
    ['d:pt-a:essentiel', [trait('t1')]],
    ['d:pt-b:2', [trait('t2')]],
    ['b:p1', [trait('t3')]],
    ['x:xabc', [trait('t4')]],
    ['x:xabc:e0-2', [trait('t5')]],
  ],
  blanches: { 'pt-a:essentiel': [blanche('p1'), blanche('p2')] },
  vues: { 'pt-a:essentiel': 'p2' },
  fond: 'uni',
  exercices: { 'pt-b:3': [exo] },
  ecrans: { 'x:xabc:e0-2': { cadre: { x: 0, y: 0, w: 100, h: 100 }, inst: { html: '<p>Écran</p>', texte: 'Écran' }, t: 1 } as never },
  maj: 1,
}
const avant = JSON.stringify(donnees)
const elements = elementsAnnotes(diapos, donnees)
eg(
  elements.map((e) => e.page),
  ['d:pt-a:titre', 'd:pt-a:essentiel', 'b:p1', 'd:pt-b:titre', 'd:pt-b:2', 'd:pt-b:3', 'x:xabc', 'x:xabc:e0-2'],
  'ordre de l’export : diapo, puis ses feuilles ÉCRITES (p2 vierge absente), puis ses écrans annotés',
)
const pages = new Map(donnees.pages)

// ---------- compte, libellés, groupes ----------
eg(compterPages(elements, new Set()), { gardees: 8, total: 8 }, 'tout coché par défaut')
eg(textePages({ gardees: 8, total: 8 }), '8 pages sur 8', 'texte « 8 pages sur 8 »')
eg(textePages({ gardees: 1, total: 3 }), '1 page sur 3', 'singulier')
eg(compterPages(elements, new Set(['d:pt-a:titre', 'd:disparue'])), { gardees: 7, total: 8 }, 'une clé retirée disparue ne compte pas')
const groupes = groupesParPoint(elements, pages, (d) => `Point ${d.section.number} · ${d.section.title}`)
eg(
  groupes.map((g) => [g.sectionId, g.pages.length]),
  [
    ['pt-a', 3],
    ['pt-b', 5],
  ],
  'rangées par point, feuille et écrans avec leur diapo',
)
eg(groupes[0].pages.map((p) => p.libelle), ['Diapo 1 — Premier point', 'Diapo 2 — L’essentiel', 'Feuille ajoutée 1 après la diapo 2'], 'libellés du point 1')
v(groupes[1].pages[4].libelle === 'Écran du générateur gen7 n° 2 (étape 2) après la diapo 5', `libellé d’un écran : ${groupes[1].pages[4].libelle}`)
v(groupes[1].pages[3].libelle === 'Écran du générateur gen7 n° 2 (étape 1) après la diapo 5', `libellé du premier écran : ${groupes[1].pages[3].libelle}`)
eg(groupes[1].pages[0].libelle, 'Diapo 3 — Deuxième point avec x^2', 'formule ramenée au texte dans le titre')
eg(
  groupes.flatMap((g) => g.pages.map((p) => p.annotee)),
  [false, true, true, false, true, false, true, true],
  'annotée : diapo écrite, feuille et écran toujours',
)
eg(titreDiapo(diapos[4]), 'S’entraîner — Résoudre', 'titre d’une diapo S’entraîner')
eg(titreDiapo(diapo('pt-a:7', s1, 'atelier', { label: 'Manipule toi-même — Le rôle de $a$', tag: 'x' })), 'Atelier — Le rôle de a', 'titre d’un atelier sans « Manipule toi-même »')

// ---------- raccourcis ----------
eg([...retireesSaufAnnotees(elements, pages)].sort(), ['d:pt-a:titre', 'd:pt-b:3', 'd:pt-b:titre'], '« Seulement ce que j’ai annoté » retire les diapos sans trait')
const toutPoint2 = groupes[1].pages.map((p) => p.cle)
const r1 = basculerPages(new Set(), toutPoint2, false)
eg(compterPages(elements, r1), { gardees: 3, total: 8 }, '« Tout le point » décoché')
eg(compterPages(elements, basculerPages(r1, toutPoint2, true)), { gardees: 8, total: 8 }, '« Tout le point » recoché')
eg([...retireesExistantes(elements, new Set(['d:pt-a:titre', 'd:ancienne']))], ['d:pt-a:titre'], 'mémoire limitée aux pages qui existent')
v(pageGardee(new Set(['d:pt-a:titre']))('b:nouvelle'), 'une page ajoutée après coup arrive cochée')

// ---------- encodage de `choix.pages` ----------
eg(encoderChoixPages(elements, new Set()), undefined, 'tout gardé : aucune clé (publication identique à avant)')
eg(encoderChoixPages(elements, new Set(['b:p1'])), { sauf: ['b:p1'] }, 'peu de retirées : « sauf »')
const presqueRien = new Set(elements.map((e) => e.page).filter((c) => c !== 'd:pt-b:2'))
eg(encoderChoixPages(elements, presqueRien), { seulement: ['d:pt-b:2'] }, 'presque tout retiré : « seulement » (plus court)')

// ---------- lecture tolérante ----------
eg(lireChoixPages(undefined), null, 'absente → null')
eg(lireChoixPages('x'), null, 'texte → null')
eg(lireChoixPages([]), null, 'tableau → null')
eg(lireChoixPages({ sauf: ['d:a'] }), { sauf: ['d:a'] }, 'sauf lu')
eg(lireChoixPages({ seulement: ['x:xabc:e0-2'] }), { seulement: ['x:xabc:e0-2'] }, 'seulement lu')
eg(lireChoixPages({ seulement: [] }), null, 'seulement vide → null (jamais une lecture vide)')
eg(lireChoixPages({ sauf: ['d:a', 3] }), null, 'élément non texte → null')
eg(lireChoixPages({ sauf: ['zz:a'] }), null, 'clé de genre inconnu → null')
eg(lireChoixPages({ sauf: ['d:a b'] }), null, 'espace → null')
eg(lireChoixPages({ sauf: Array.from({ length: 2000 }, (_, i) => `d:a${i}`) }), null, 'trop de clés → null')
v(filtreChoixPublie(null)('d:n-importe'), 'filtre sans choix : tout')
v(!filtreChoixPublie({ sauf: ['d:a'] })('d:a') && filtreChoixPublie({ sauf: ['d:a'] })('d:b'), 'filtre « sauf »')
v(filtreChoixPublie({ seulement: ['d:a'] })('d:a') && !filtreChoixPublie({ seulement: ['d:a'] })('d:b'), 'filtre « seulement »')

// `lireChoixPublie` (0020) : ancienne publication sans `pages` lue comme avant ; `pages` abîmée ignorée.
eg(lireChoixPublie({ etapes: ['pt-a'], inclure: ['essentiel'] }), { etapes: ['pt-a'], inclure: ['essentiel'] }, 'publication d’avant : pas de clé pages')
eg(lireChoixPublie({ etapes: ['pt-a'], inclure: ['essentiel'], pages: { sauf: ['d:pt-a:titre'] } }), { etapes: ['pt-a'], inclure: ['essentiel'], pages: { sauf: ['d:pt-a:titre'] } }, 'clé pages lue')
eg(lireChoixPublie({ etapes: ['pt-a'], inclure: ['essentiel'], pages: { sauf: 'non' } }), { etapes: ['pt-a'], inclure: ['essentiel'] }, 'clé pages abîmée ignorée')
eg(lireChoixPublie({ etapes: 'x', inclure: [] }), null, 'choix abîmé → null (comme avant)')

// ---------- données publiées ----------
const retirees = new Set(['d:pt-b:2', 'b:p1', 'x:xabc:e0-2'])
const part = donneesPartagees(donnees, retirees)
eg(part.pages.map(([k]) => k), ['d:pt-a:essentiel', 'x:xabc'], 'annotations des pages retirées hors de la copie')
eg(part.blanches, { 'pt-a:essentiel': [blanche('p2')] }, 'feuille retirée hors de la copie (la vierge p2 reste : jamais montrée)')
eg(part.vues, { 'pt-a:essentiel': 'p2' }, 'vue d’une feuille gardée conservée')
eg(donneesPartagees(donnees, new Set(['b:p1', 'b:p2'])).vues, {}, 'vue d’une feuille retirée oubliée')
eg(Object.keys(part.exercices ?? {}), ['pt-b:3'], 'exercice gardé tant qu’un écran l’est')
eg(part.ecrans, undefined, 'écran figé retiré hors de la copie')
v(JSON.stringify(donnees) === avant, 'les données d’origine (annotations gardées) ne changent jamais')
v(donneesPartagees(donnees, new Set()) === donnees, 'aucune retirée : mêmes données')
const sansExo = donneesPartagees(donnees, new Set(['x:xabc', 'x:xabc:e0-2']))
eg(sansExo.exercices, undefined, 'tous les écrans retirés : exercice hors de la copie')
const elPart = elementsAnnotes(diapos, part).filter((e) => !retirees.has(e.page))
eg(elPart.map((e) => e.page), ['d:pt-a:titre', 'd:pt-a:essentiel', 'd:pt-b:titre', 'd:pt-b:3', 'x:xabc'], 'lecture de la copie avec le filtre')

// ---------- choix publié ----------
const c0 = choixAPublier({ etapes: ['pt-a', 'pt-b'], inclure: ['essentiel'] }, elements, new Set())
eg(c0, { etapes: ['pt-a', 'pt-b'], inclure: ['essentiel'] }, 'tout gardé : choix d’avant')
const c1 = choixAPublier({ etapes: ['pt-a', 'pt-b'], inclure: ['essentiel'] }, elements, retirees)
eg(c1, { etapes: ['pt-a', 'pt-b'], inclure: ['essentiel'], pages: { sauf: ['b:p1', 'd:pt-b:2', 'x:xabc:e0-2'] } }, 'pages retirées listées')
const c2 = choixAPublier({ etapes: ['pt-a', 'pt-b'], inclure: ['essentiel'] }, elements, basculerPages(new Set(['d:pt-b:2']), groupes[0].pages.map((p) => p.cle), false))
eg(c2, { etapes: ['pt-b'], inclure: ['essentiel'], pages: { sauf: ['d:pt-b:2'] } }, 'point entièrement décoché : hors des étapes (et ses clés hors de la liste)')
const c3 = choixAPublier({ etapes: ['pt-a', 'pt-b'], inclure: ['essentiel'] }, elements, basculerPages(new Set(), groupes[0].pages.map((p) => p.cle), false))
eg(c3, { etapes: ['pt-b'], inclure: ['essentiel'] }, 'seul un point retiré : les étapes suffisent, pas de liste')
eg(lireChoixPublie(JSON.parse(JSON.stringify(c1))), c1, 'aller-retour jsonb')

// ---------- mémoire de la séance ----------
eg([...lireRetireesMemoire('4e/x@c1')], [], 'mémoire vide')
ecrireRetireesMemoire('4e/x@c1', new Set(['d:pt-a:titre']))
eg([...lireRetireesMemoire('4e/x@c1')], ['d:pt-a:titre'], 'choix retrouvé en rouvrant')
eg([...lireRetireesMemoire('4e/x@c2')], [], 'autre classe : son propre choix')
ecrireRetireesMemoire('4e/x@c1', new Set())
eg(magasin.has('projection-pages-partagees:4e/x@c1'), false, 'tout coché : entrée retirée')
magasin.set('projection-pages-partagees:4e/x@c1', '{abîmé')
eg([...lireRetireesMemoire('4e/x@c1')], [], 'mémoire abîmée : tout coché')

// ---------- taille de `choix` pour les plus longs chapitres du site ----------
let pire = { taille: 0, chapitre: '', diapos: 0 }
const tous = LEVELS.flatMap((l) => l.chapters)
for (const ch of tous) {
  const chapter = findChapter(ch.levelSlug, ch.slug) ?? ch
  const etapes = chapter.sections.map((s) => s.id)
  const ds = construireDiapos(chapter, { etapes, inclure: INCLUSIONS.map((i) => i.id) })
  // Pire cas : une page sur deux décochée (la liste la plus courte fait alors la moitié), plus des feuilles et écrans.
  const ann: DonneesAnnotations = { v: 1, pages: [], blanches: {}, vues: {}, fond: 'uni', exercices: {}, maj: 0 }
  ds.forEach((d, i) => {
    if (i % 3 === 0) {
      const id = `p${'m4x9k2a1'}${i.toString(36).padStart(4, '0')}`
      ann.blanches[d.cle] = [blanche(id)]
      ann.pages.push([`b:${id}`, [trait('t')]])
    }
    if (d.type === 'entrainement') {
      const x = `x${'m4x9k2a1'}${i.toString(36).padStart(4, '0')}`
      ann.exercices![d.cle] = [{ id: x, gen: 'gen1', n: 1, essai: 0, etape: 3, total: 3, taille: 130 } as PageExercice]
      for (let k = 1; k <= 3; k++) ann.pages.push([k === 1 ? `x:${x}` : `x:${x}:e0-${k}`, [trait('t')]])
    }
  })
  const els = elementsAnnotes(ds, ann)
  const r = new Set(els.filter((_, i) => i % 2 === 0).map((e) => e.page))
  const c = choixAPublier({ etapes, inclure: INCLUSIONS.map((i) => i.id) }, els, r)
  const t = tailleChoix(c)
  if (t > pire.taille) pire = { taille: t, chapitre: `${ch.levelSlug}/${ch.slug}`, diapos: els.length }
}
v(pire.taille < TAILLE_MAX_CHOIX, `taille du choix publié sous 8 000 octets (pire : ${pire.taille} o, ${pire.chapitre}, ${pire.diapos} pages)`)
console.log(`Pire cas mesuré : ${pire.taille} octets (${pire.chapitre}, ${pire.diapos} pages, une sur deux décochée)`)

// Séance démesurée : 500 diapos et 500 feuilles ajoutées, toutes les feuilles retirées → la liste « sauf » dépasse ;
// les clés des feuilles (déjà absentes de la copie) la quittent.
{
  const sx = section('long', 1, 'Long')
  const ds = Array.from({ length: 500 }, (_, i) => diapo(`long:${i}`, sx))
  const ann: DonneesAnnotations = { v: 1, pages: [], blanches: {}, vues: {}, fond: 'uni', maj: 0 }
  ds.forEach((d, i) => {
    const id = `pm4x9k2a1${i.toString(36).padStart(4, '0')}`
    ann.blanches[d.cle] = [blanche(id)]
    ann.pages.push([`b:${id}`, [trait('t')]])
  })
  const els = elementsAnnotes(ds, ann)
  const r = new Set(els.filter((e) => e.genre === 'blanche').map((e) => e.page))
  const brut = encoderChoixPages(els, r)!
  v(tailleChoix({ etapes: ['long'], inclure: [], pages: brut }) > TAILLE_MAX_CHOIX, 'cas démesuré : la liste brute dépasse 8 000 octets')
  const c = choixAPublier({ etapes: ['long'], inclure: [] }, els, r)
  // Seules des feuilles étaient retirées : la liste devient vide (plus de clé `pages`), elles restent hors de la copie.
  v(tailleChoix(c) < TAILLE_MAX_CHOIX && !c.pages, `cas démesuré : feuilles hors de la liste (${tailleChoix(c)} o)`)
  // 450 feuilles + 25 diapos retirées (« sauf » plus court que « seulement ») : la liste dépasse, les feuilles la quittent.
  const r2 = new Set(els.filter((e, i) => (e.genre === 'blanche' && i > 100) || (e.genre === 'diapo' && i % 40 === 0)).map((e) => e.page))
  const c2 = choixAPublier({ etapes: ['long'], inclure: [] }, els, r2)
  v(tailleChoix(c2) < TAILLE_MAX_CHOIX && !!c2.pages && 'sauf' in c2.pages && c2.pages.sauf.length === 25 && c2.pages.sauf.every((k) => k.startsWith('d:')), `cas démesuré + 25 diapos : seules les diapos listées (${tailleChoix(c2)} o)`)
  const copie = donneesPartagees(ann, r)
  const vus = elementsAnnotes(ds, copie).filter((e) => filtreChoixPublie(c.pages ?? null)(e.page))
  v(vus.every((e) => !r.has(e.page)) && vus.length === els.length - r.size, 'cas démesuré : l’élève ne voit aucune page retirée')
}

export const resultat = { ok, ko }
