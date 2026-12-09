// Annotations de projection PAR CLASSE, gardées dans le compte, cours projetés publiés et séances de l'année publiées
// (09/12/2026, migration 0020) — logique pure, esbuild + node :
//   npx esbuild scripts/verif-projection/annotations-classe.test.ts --bundle --platform=node --format=esm --loader:.css=empty \
//     --outfile=/tmp/annotations-classe.mjs && node /tmp/annotations-classe.mjs
import {
  EMPREINTE_VIDE,
  TAILLE_MAX_COMPTE,
  classeProposee,
  classesDeLAnnee,
  cleConservation,
  coursParChapitre,
  decider,
  decoderTexte,
  empreinte,
  encoderAnnotations,
  jourBruxelles,
  lireChoixPublie,
  lireCoursProjetes,
  lireMeta,
  tailleLisible,
} from '../../src/lib/projection/synchroAnnotations'
import { enregistrerAnnotations, lireAnnotations, valider, type DonneesAnnotations, type ElementAnnotation, type Trait } from '../../src/lib/projection/annotations'
import { coursDuJour, groupesPrecedentes, groupesSeances, TRANCHE_SEANCES } from '../../src/lib/pageClasseVue'
import { construireContenuPage } from '../../src/lib/pageClasseContenu'
import { MAX_SEANCES_PUBLIEES, lireReponsePageClasse, rognerContenu, TAILLE_MAX_CONTENU_0010, type SeancePubliee } from '../../src/lib/pageClasse'
import { findChapter, LEVELS } from '../../src/content/chaptersIndex'
import type { Seance } from '../../src/lib/carnet'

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

// localStorage minimal (Node) : `annotations.ts` y retombe quand IndexedDB manque.
const memoire = new Map<string, string>()
;(globalThis as unknown as { localStorage: Storage }).localStorage = {
  getItem: (k: string) => (memoire.has(k) ? memoire.get(k)! : null),
  setItem: (k: string, val: string) => void memoire.set(k, String(val)),
  removeItem: (k: string) => void memoire.delete(k),
  clear: () => memoire.clear(),
  key: () => null,
  length: 0,
} as Storage

// ---------- données d'essai ----------

let graine = 7
const hasard = () => {
  graine = (graine * 16807) % 2147483647
  return graine / 2147483647
}
/** Trait de stylo réaliste : pointermove à ~90 Hz, 0,4 à 1,6 s, coordonnées au dixième (comme `Tableau.tsx`). */
function trait(id: string, fluo = false): Trait {
  const n = Math.round(35 + hasard() * 110)
  let x = 100 + hasard() * 1000
  let y = 80 + hasard() * 560
  const points: [number, number][] = []
  for (let i = 0; i < n; i++) {
    x += (hasard() - 0.45) * 9
    y += (hasard() - 0.5) * 6
    points.push([Math.round(x * 10) / 10, Math.round(y * 10) / 10])
  }
  return { id, couleur: fluo ? '#fde047' : '#1d4ed8', gomme: false, ...(fluo ? { fluo: true, epaisseur: 22 } : {}), points }
}
function seance(nDiapos: number, traitsParDiapo: number, pagesBlanches: number): DonneesAnnotations {
  const pages: [string, ElementAnnotation[]][] = []
  for (let d = 0; d < nDiapos; d++) pages.push([`d:s${d}:essentiel`, Array.from({ length: traitsParDiapo }, (_, i) => trait(`t${d}-${i}`, i % 5 === 0))])
  const blanches: DonneesAnnotations['blanches'] = {}
  for (let b = 0; b < pagesBlanches; b++) {
    const id = `p${b}`
    blanches[`s${b}:titre`] = [{ id, fond: b % 2 ? 'repere' : 'quadrille', ex: 1, ey: 1, angle: 'rad', marques: { zeros: true, extremums: false, intersections: false } }]
    const l: ElementAnnotation[] = Array.from({ length: traitsParDiapo * 2 }, (_, i) => trait(`b${b}-${i}`))
    if (b % 2) l.push({ genre: 'courbe', id: `c${b}`, nom: 'f', saisie: 'x^2-3x+1', couleur: '#1d4ed8', epaisseur: 4 })
    pages.push([`b:${id}`, l])
  }
  return { v: 1, pages, blanches, vues: {}, fond: 'uni', maj: 1_000 }
}

const chap = { levelSlug: '4e', slug: 'statistique' }
const C1 = '11111111-1111-4111-8111-111111111111'
const C2 = '22222222-2222-4222-8222-222222222222'

// ---------- clés ----------
eg(cleConservation(chap, null), '4e/statistique', 'Sans classe = clé d’avant')
eg(cleConservation(chap, C1), `4e/statistique@${C1}`, 'classe : suffixe @id')
v(cleConservation(chap, C1) !== cleConservation(chap, C2), 'deux classes = deux clés')

// ---------- ancienne conservation relue à l'identique ----------
const ancienne = seance(3, 4, 1)
memoire.set('projection-annotations:4e/statistique', JSON.stringify(ancienne))
const relue = await lireAnnotations(chap)
eg(relue, valider(JSON.parse(JSON.stringify(ancienne))), 'ancienne conservation (Sans classe) relue à l’identique')
eg(await lireAnnotations(chap, C1), null, 'une classe ne voit pas les annotations « Sans classe »')
await enregistrerAnnotations(chap, seance(1, 2, 0), C1)
v(memoire.has(`projection-annotations:4e/statistique@${C1}`), 'classe 4Gb écrite sous sa clé')
eg(await lireAnnotations(chap), valider(JSON.parse(JSON.stringify(ancienne))), '« Sans classe » inchangé après écriture de la 4Gb')
v((await lireAnnotations(chap, C2)) === null, '4Ge vide')
await enregistrerAnnotations(chap, { v: 1, pages: [], blanches: {}, vues: {}, fond: 'uni', maj: 2 }, C1)
v(!memoire.has(`projection-annotations:4e/statistique@${C1}`), '« Nouvelle séance » efface seulement la 4Gb')
v(memoire.has('projection-annotations:4e/statistique'), '… et pas « Sans classe »')

// ---------- empreinte ----------
const a = seance(2, 3, 1)
eg(empreinte({ ...a, maj: 99 }), empreinte(a), 'empreinte : maj ignoré')
v(empreinte(seance(2, 3, 1)) !== empreinte(seance(2, 4, 1)), 'empreinte : contenu différent')
eg(empreinte(null), EMPREINTE_VIDE, 'empreinte vide (null)')
eg(empreinte({ v: 1, pages: [], blanches: {}, vues: { x: 'y' }, fond: 'repere', maj: 1 }), EMPREINTE_VIDE, 'empreinte vide (rien d’écrit, fond seul)')
eg(lireMeta({ version: 3, empreinte: 'abc' }), { version: 3, empreinte: 'abc' }, 'meta lue')
eg(lireMeta({ version: -1, empreinte: 'abc' }), { version: null, empreinte: 'abc' }, 'meta : version invalide → null')
eg(lireMeta(null), null, 'meta absente')

// ---------- décision / conflit ----------
const L = { ...seance(1, 2, 0), maj: 5_000 }
const R = { ...seance(1, 3, 0), maj: 4_000 }
const eL = empreinte(L)
const eR = empreinte(R)
eg(decider(null, null, null).action, 'rien', 'rien nulle part')
eg(decider(L, null, null).action, 'envoyer', 'navigateur seul → envoyer')
eg(decider(null, null, { version: 1, maj: 1, donnees: R }).action, 'compte', 'autre navigateur vierge → prendre le compte')
eg(decider(L, { version: 2, empreinte: eL }, { version: 2, maj: 1, donnees: L }).action, 'rien', 'synchronisé')
eg(decider(L, { version: 2, empreinte: eL }, { version: 3, maj: 9_000, donnees: R }).action, 'compte', 'compte plus récent, navigateur inchangé → compte')
eg(decider(R, { version: 2, empreinte: eL }, { version: 2, maj: 1, donnees: L }).action, 'envoyer', 'navigateur changé, compte inchangé → envoyer')
eg(decider(L, { version: 2, empreinte: 'autre' }, { version: 3, maj: 4_000, donnees: R }), { action: 'conflit', garder: 'navigateur' }, 'les deux ont changé → conflit, navigateur plus récent gardé')
eg(decider({ ...L, maj: 1_000 }, { version: 2, empreinte: 'autre' }, { version: 3, maj: 4_000, donnees: R }), { action: 'conflit', garder: 'compte' }, 'conflit, compte plus récent gardé')
eg(decider(L, null, { version: 1, maj: 1, donnees: R }).action, 'conflit', 'jamais synchronisé, deux contenus différents → conflit')
eg(decider(L, null, { version: 1, maj: 1, donnees: L }).action, 'rien', 'jamais synchronisé mais mêmes contenus → rien')
eg(decider(L, { version: 1, empreinte: eR }, { version: 2, maj: 1, donnees: null }).action, 'rien', 'version du compte illisible → rien écrasé')
eg(decider(L, { version: 4, empreinte: eL }, { version: 5, maj: 1, donnees: { ...L, maj: 77 } }).action, 'rien', 'envoi de sortie arrivé (même contenu) → rien')

// ---------- encodage, taille ----------
const typique = seance(14, 6, 2)
const lourde = seance(30, 15, 6)
for (const [nom, d] of [
  ['typique (14 diapos × 6 traits, 2 pages blanches)', typique],
  ['chargée (30 diapos × 15 traits, 6 pages blanches + courbes)', lourde],
] as const) {
  const json = JSON.stringify(d).length
  const enc = await encoderAnnotations(d)
  const sans = await encoderAnnotations(d, { compression: false })
  console.log(`  séance ${nom} : JSON ${tailleLisible(json)} → gzip+base64 ${tailleLisible(enc.taille)} (${Math.round((100 * enc.taille) / json)} %)`)
  eg(enc.format, 'gzip-base64', `${nom} : compressée`)
  eg(sans.format, 'json', `${nom} : repli JSON`)
  v(enc.taille < TAILLE_MAX_COMPTE, `${nom} : sous 2 Mo`)
  const texte = await decoderTexte(enc.format, enc.donnees)
  eg(valider(JSON.parse(texte ?? 'null')), valider(JSON.parse(JSON.stringify(d))), `${nom} : aller-retour identique`)
}
eg(await decoderTexte('gzip-base64', 'pas du base64 !'), null, 'décodage abîmé → null')
eg(await decoderTexte('inconnu', 'x'), null, 'format inconnu → null')
// Une séance énorme dépasse la borne : refusée proprement (le moteur dit « trop volumineuses »).
const enorme = seance(120, 60, 20)
const encEnorme = await encoderAnnotations(enorme)
console.log(`  séance démesurée (120 diapos × 60 traits) : ${tailleLisible(encEnorme.taille)}`)
v(encEnorme.taille > TAILLE_MAX_COMPTE, 'séance démesurée : au-delà de 2 Mo (refus propre)')

// ---------- classe proposée ----------
const classes = [
  { id: C1, nom: '4Gb', niveau: '4e' },
  { id: C2, nom: '4Ge', niveau: '4e' },
  { id: '33333333-3333-4333-8333-333333333333', nom: '5A', niveau: '5e-4h' },
]
eg(classesDeLAnnee(classes, '4e').map((c) => c.nom), ['4Gb', '4Ge'], 'classes de l’année du chapitre seulement')
eg(classeProposee({ classes, niveau: '4e', classeDeLHeure: C2, derniere: C1 }), C2, 'classe de l’heure d’abord')
eg(classeProposee({ classes, niveau: '4e', classeDeLHeure: null, derniere: C1 }), C1, 'sinon la dernière choisie')
eg(classeProposee({ classes, niveau: '4e', classeDeLHeure: null, derniere: 'aucune' }), null, '« Sans classe » choisi la dernière fois')
eg(classeProposee({ classes, niveau: '4e', classeDeLHeure: '33333333-3333-4333-8333-333333333333', derniere: null }), null, 'classe de l’heure d’une autre année ignorée')
eg(classeProposee({ classes, niveau: '4e', classeDeLHeure: null, derniere: '99999999-9999-4999-8999-999999999999' }), null, 'dernière classe supprimée → Sans classe')

// ---------- cours projetés ----------
const brut = [
  { id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', chapitre: '4e/statistique', titre: 'Statistique', jour: '2026-12-01', publie_le: '2026-12-01T10:00:00Z', pdf: true },
  { id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', chapitre: '4e/statistique', titre: 'Statistique', jour: '2026-12-08', publie_le: '2026-12-08T10:00:00Z', pdf: false },
  { id: 'cccccccc-cccc-4ccc-8ccc-cccccccccccc', chapitre: '4e/fonctions', titre: 'Fonctions', jour: '2026-12-04', publie_le: '2026-12-04T10:00:00Z' },
  { id: 'pas-un-uuid', chapitre: '4e/x', jour: '2026-12-04' },
  { id: 'dddddddd-dddd-4ddd-8ddd-dddddddddddd', chapitre: '../etc', jour: '2026-12-04' },
]
const lus = lireCoursProjetes(brut)
eg(lus.map((c) => c.jour), ['2026-12-08', '2026-12-04', '2026-12-01'], 'cours : plus récents d’abord, entrées douteuses écartées')
eg(coursParChapitre(lus).map((g) => [g.chapitre, g.cours.length]), [['4e/statistique', 2], ['4e/fonctions', 1]], 'cours groupés par chapitre (le plus récent d’abord)')
eg(lireChoixPublie({ etapes: ['s1', 's2'], inclure: ['essentiel'] }), { etapes: ['s1', 's2'], inclure: ['essentiel'] }, 'choix publié lu')
eg(lireChoixPublie({ etapes: ['<script>'], inclure: [] }), null, 'choix publié douteux refusé')
eg(jourBruxelles(Date.parse('2026-12-09T23:30:00Z')), '2026-12-10', 'jour de Bruxelles (heure d’hiver, après 23 h UTC)')

// ---------- séances de l'année publiées ----------
const niveau = LEVELS[0].slug
const slugs = LEVELS[0].chapters.map((c) => c.slug).filter((s) => findChapter(niveau, s)).slice(0, 6)
v(slugs.length >= 3, `au moins 3 chapitres en ${niveau}`)
const seancesAnnee: Seance[] = []
const debut = Date.UTC(2026, 8, 1)
let n = 0
for (let jour = 0; n < 150; jour++) {
  const d = new Date(debut + jour * 86400000)
  if (d.getUTCDay() === 0 || d.getUTCDay() === 6 || d.getUTCDay() === 3) continue
  const slug = slugs[Math.min(slugs.length - 1, Math.floor(n / 25))]
  const c = findChapter(niveau, slug)!
  const sec = c.sections[n % c.sections.length]
  seancesAnnee.push({
    id: `s${n}`,
    classe_id: C1,
    date_seance: d.toISOString().slice(0, 10),
    heure_debut: '08:45',
    heure_fin: '09:35',
    numero_heure: 1,
    numero_heure_fin: null,
    niveau,
    chapitre: slug,
    parties: [sec.id],
    generateurs: [],
    devoir: '',
    remarque: 'REMARQUE PRIVÉE',
    objectif: 'OBJECTIF PRIVÉ',
    competences: ['COMPÉTENCE PRIVÉE'],
    cree_le: d.toISOString(),
    modifie_le: d.toISOString(),
  })
  n++
}
// Une séance de l'an dernier (avant la rentrée) et une d'une autre classe : pas publiées.
seancesAnnee.push({ ...seancesAnnee[0], id: 'vieille', date_seance: '2026-05-12', cree_le: '2026-05-12T08:00:00Z' })
seancesAnnee.push({ ...seancesAnnee[0], id: 'autre', classe_id: C2 })
const aujourdhui = seancesAnnee[149].date_seance
const contenu = construireContenuPage({ classe: { id: C1, ecole_id: 'e', nom: '4Gb', niveau, cree_le: '' }, seances: seancesAnnee, evenements: [], grilles: [], format: 'plage', aujourdhui, avecHeure: true })
eg(contenu.seances.length, 150, '150 séances de l’année publiées (pas celle d’avant la rentrée, pas l’autre classe)')
v(contenu.seances.every((s, i, l) => i === 0 || l[i - 1].date >= s.date), 'séances publiées : plus récentes d’abord')
const json = JSON.stringify(contenu)
v(!/PRIVÉE|PRIVÉ/.test(json), 'jamais publié : remarque, objectif, compétences')
console.log(`  copie publiée pour une année pleine (150 séances, heure publiée) : ${tailleLisible(json.length)} (${json.length} caractères ; limite 256 000 depuis 0020)`)
v(json.length < 240_000, 'année pleine sous la limite de 0020')
const rognee = rognerContenu(contenu, TAILLE_MAX_CONTENU_0010)
v(JSON.stringify(rognee).length <= TAILLE_MAX_CONTENU_0010 && rognee.seances.length >= 3, `sans 0020 (64 Ko) : rognée à ${rognee.seances.length} séances, les 3 dernières gardées`)
eg(rognee.seances.slice(0, 3), contenu.seances.slice(0, 3), 'rognage : les plus récentes restent')
// Plafond 250.
const beaucoup: Seance[] = Array.from({ length: 300 }, (_, i) => ({ ...seancesAnnee[0], id: `x${i}`, date_seance: new Date(debut + i * 3600000).toISOString().slice(0, 10), cree_le: new Date(debut + i * 3600000).toISOString() }))
const plein = construireContenuPage({ classe: { id: C1, ecole_id: 'e', nom: '4Gb', niveau, cree_le: '' }, seances: beaucoup, evenements: [], grilles: [], format: 'plage', aujourdhui, avecHeure: false })
eg(plein.seances.length, MAX_SEANCES_PUBLIEES, 'plafond : 250 séances publiées au plus')
const relu = lireReponsePageClasse({ statut: 'ok', classe: '4Gb', mis_a_jour: null, seances: plein.seances })
v(relu?.statut === 'ok' && relu.page.seances?.length === MAX_SEANCES_PUBLIEES, 'lecture élève : 250 séances relues')

// ---------- affichage : dernières, précédentes, tranches, lien du jour ----------
const pub = contenu.seances as SeancePubliee[]
eg(groupesSeances(pub).reduce((s, g) => s + g.seances.length, 0), 3, '« Mes dernières séances » : 3')
const p0 = groupesPrecedentes(pub, 0)
eg([p0.total, p0.montrees, p0.groupes.length], [147, 0, 0], 'précédentes repliées : 147 en attente')
const p1 = groupesPrecedentes(pub, TRANCHE_SEANCES)
eg(p1.montrees, 15, 'première tranche : 15')
v(p1.groupes.every((g) => !g.enCours) && p1.groupes.every((g) => g.seances.every((s) => s.chapitre === g.chapitre)), 'tranche groupée par chapitre')
const toutes = groupesPrecedentes(pub, 1000)
eg(toutes.montrees, 147, 'toutes les précédentes')
eg(new Set(toutes.groupes.map((g) => g.chapitre)).size, Math.min(slugs.length, 6), 'un groupe par chapitre (chapitres consécutifs)')
v(toutes.groupes.flatMap((g) => g.seances).every((s, i, l) => i === 0 || l[i - 1].date >= s.date), 'précédentes : plus récentes d’abord')
const s0 = pub[0]
eg(coursDuJour([{ id: 'X', chapitre: `${s0.niveau}/${s0.chapitre}`, jour: s0.date }], s0), 'X', 'lien « Revoir le cours de ce jour » : même chapitre et même jour')
eg(coursDuJour([{ id: 'X', chapitre: `${s0.niveau}/${s0.chapitre}`, jour: '2000-01-01' }], s0), null, 'pas de lien : autre jour')
eg(coursDuJour([{ id: 'X', chapitre: '4e/autre', jour: s0.date }], s0), null, 'pas de lien : autre chapitre')

console.log(`${ok} vérifications réussies, ${ko} échec(s)`)
if (ko) process.exit(1)
