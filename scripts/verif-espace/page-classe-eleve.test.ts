// Page de classe des élèves refaite le 04/12/2026 (maquette A + deux emprunts à B) — logique pure : esbuild + node.
//   node scripts/verif-espace/tester-page-classe-eleve.mjs
// Phrase-résumé, dates relatives, clé et coches du devoir, frise, chapitre en cours, regroupement des séances, états de
// la progression, pastille de l'interro, et la copie publiée (séances antérieures du chapitre en cours, `memeContenu`).
import {
  avecFait,
  chapitreEnCours,
  cleDevoir,
  dansJours,
  elementsFrise,
  empreinte,
  etatPoint,
  groupesSeances,
  lireFaits,
  pointReprise,
  pointsInterro,
  precisionSeance,
  quandJour,
  rangClasse,
  resumeClasse,
  segmentsChapitre,
  separerNumero,
  vuLe,
  type MorceauResume,
} from '../../src/lib/pageClasseVue'
import { lireReponsePageClasse, type DevoirPublie, type InterroPubliee, type SeancePubliee } from '../../src/lib/pageClasse'
import { construireContenuPage, memeContenu } from '../../src/lib/pageClasseContenu'
import type { Classe, Seance } from '../../src/lib/carnet'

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
const texte = (m: MorceauResume[]) => m.map((x) => x.t).join('')

const AUJ = '2026-11-27' // vendredi

/* ---------------------------------------------------------------- dates relatives */
eg(quandJour('2026-11-27', AUJ), 'aujourd’hui', 'quand : aujourd’hui')
eg(quandJour('2026-11-28', AUJ), 'demain (samedi)', 'quand : demain, jamais seul')
eg(quandJour('2026-12-01', AUJ), 'mardi', 'quand : mardi (dans la semaine)')
eg(quandJour('2026-12-08', AUJ), 'mardi 8/12', 'quand : plus loin, avec la date')
eg(dansJours('2026-12-01', AUJ), 'dans 4 jours', 'dans 4 jours')
eg(dansJours('2026-11-28', AUJ), 'demain', 'dans : demain')
eg(vuLe('2026-11-26', AUJ), 'hier', 'vu : hier')
eg(vuLe('2026-11-25', AUJ), 'mercredi', 'vu : mercredi')
eg(vuLe('2026-11-12', AUJ), 'le 12 novembre', 'vu : le 12 novembre')
eg(vuLe('2026-11-01', AUJ), 'le 1er novembre', 'vu : le 1er novembre')

/* ---------------------------------------------------------------- clé du devoir, coches */
const devoirLundi: DevoirPublie = { pour: '2026-11-30', donne_le: '2026-11-26', texte: 'Exercices 4, 5 et 7 page 38.', niveau: '6e-6h', chapitre: 'fonctions-logarithmes', generateurs: [{ id: '6gen13', titre: 'Propriétés' }] }
const devoirJeudi: DevoirPublie = { pour: '2026-12-03', donne_le: '2026-11-25', texte: 'Finir la fiche « Équations » :\nexercices 1 à 6.', niveau: '6e-6h', chapitre: 'fonctions-logarithmes', generateurs: [] }
const cle = cleDevoir(devoirLundi)
v(/^2026-11-26\|2026-11-30\|[0-9a-f]{8}$/.test(cle), `clé : donne_le | pour | empreinte (${cle})`)
eg(cleDevoir({ ...devoirLundi }), cle, 'clé stable')
v(cleDevoir({ ...devoirLundi, texte: 'Exercices 4, 5 et 8 page 38.' }) !== cle, 'texte changé → autre clé')
v(cleDevoir({ ...devoirLundi, pour: '2026-12-01' }) !== cle, 'date de remise changée → autre clé')
v(cleDevoir({ ...devoirLundi, generateurs: [] }) !== cle, 'exercice joint retiré → autre clé')
v(!cle.includes('Exercices'), 'la clé ne recopie pas le texte')
eg(empreinte(''), '811c9dc5', 'empreinte de la chaîne vide (FNV-1a)')
v(/^\|\|[0-9a-f]{8}$/.test(cleDevoir({ pour: null, donne_le: '', texte: 'x', niveau: '', chapitre: '', generateurs: [] })), 'devoir sans date : clé valable')
eg(lireFaits({ v: 1, f: [cle, 'bidon', 3, cle] }), [cle], 'lecture tolérante (inconnues ignorées, sans doublon)')
eg(lireFaits(null), [], 'rien de gardé')
eg(lireFaits('texte'), [], 'valeur illisible')
eg(avecFait([], cle, true), [cle], 'cocher')
eg(avecFait([cle], cle, false), [], 'décocher')
eg(avecFait([cle], cle, true), [cle], 'cocher deux fois : une seule clé')
const beaucoup = Array.from({ length: 85 }, (_, i) => `2026-11-${String((i % 28) + 1).padStart(2, '0')}||${String(i).padStart(8, '0')}`)
eg(beaucoup.reduce((l, c) => avecFait(l, c, true), [] as string[]).length, 80, 'au plus 80 coches gardées')

/* ---------------------------------------------------------------- phrase-résumé */
const interroMardi: InterroPubliee = {
  date: '2026-12-01', heure: '2e heure', type: 'interro', titre: 'Logarithmes', niveau: '6e-6h', chapitre: 'fonctions-logarithmes', etapes: [], generateurs: [], nom: 'Interro',
  chapitres: [{ niveau: '6e-6h', chapitre: 'fonctions-logarithmes', titre: 'Fonctions logarithmes', connaitre: null, points: [{ id: 'proprietes', numero: 1, titre: 'Propriétés', precision: '', exercices: [] }, { id: 'equations', numero: 2, titre: 'Équations', precision: '', exercices: [] }] }],
}
const chap = { titre: 'Logarithmes' }
eg(texte(resumeClasse({ interros: [interroMardi], devoirs: [devoirLundi, devoirJeudi], faits: [cleDevoir(devoirJeudi)], aujourdhui: AUJ, chapitre: chap })), 'Interro mardi, dans 4 jours. Avant, 1 devoir pour lundi.', 'plein : maquette')
const plein = resumeClasse({ interros: [interroMardi], devoirs: [devoirLundi], faits: [], aujourdhui: AUJ, chapitre: chap })
v(plein[0].fort === true && plein[0].t === 'Interro mardi' && plein.some((m) => m.accent && m.t === 'dans 4 jours'), 'plein : gras et accent')
eg(texte(resumeClasse({ interros: [interroMardi], devoirs: [devoirLundi], faits: [cle], aujourdhui: AUJ, chapitre: chap })), 'Interro mardi, dans 4 jours.', 'devoir coché : plus annoncé')
eg(texte(resumeClasse({ interros: [interroMardi], devoirs: [devoirJeudi], faits: [], aujourdhui: AUJ, chapitre: chap })), 'Interro mardi, dans 4 jours.', 'devoir après l’interro : pas « Avant »')
eg(
  texte(resumeClasse({ interros: [{ ...interroMardi, date: '2026-12-03' }], devoirs: [devoirLundi, { ...devoirLundi, pour: '2026-12-02', texte: 'Autre' }], faits: [], aujourdhui: AUJ, chapitre: chap })),
  'Interro jeudi, dans 6 jours. Avant, 2 devoirs, le premier pour lundi.',
  'deux devoirs avant l’interro',
)
eg(texte(resumeClasse({ interros: [{ ...interroMardi, date: '2026-11-28' }], devoirs: [], faits: [], aujourdhui: AUJ, chapitre: chap })), 'Interro demain (samedi).', 'interro demain')
eg(texte(resumeClasse({ interros: [{ ...interroMardi, date: AUJ }], devoirs: [], faits: [], aujourdhui: AUJ, chapitre: chap })), 'Interro aujourd’hui.', 'interro aujourd’hui')
eg(texte(resumeClasse({ interros: [{ ...interroMardi, nom: 'Contrôle', date: '2026-12-08' }], devoirs: null, faits: [], aujourdhui: AUJ, chapitre: null })), 'Contrôle mardi 8/12, dans 11 jours.', 'nom du professeur, date au-delà d’une semaine')
eg(texte(resumeClasse({ interros: [], devoirs: [devoirLundi], faits: [], aujourdhui: AUJ, chapitre: chap })), '1 devoir pour lundi, dans 3 jours.', 'sans interro : le devoir')
eg(texte(resumeClasse({ interros: [], devoirs: [], faits: [], aujourdhui: AUJ, chapitre: chap })), 'Rien à rendre cette semaine. En classe, vous êtes sur le chapitre Logarithmes.', 'calme')
v(resumeClasse({ interros: [], devoirs: [], faits: [], aujourdhui: AUJ, chapitre: chap }).some((m) => m.fort && m.t === 'Logarithmes'), 'calme : chapitre en gras')
eg(texte(resumeClasse({ interros: [], devoirs: [devoirLundi], faits: [cle], aujourdhui: AUJ, chapitre: chap })), 'Tes devoirs sont faits. En classe, vous êtes sur le chapitre Logarithmes.', 'devoirs tous cochés')
eg(texte(resumeClasse({ interros: null, devoirs: null, faits: [], aujourdhui: AUJ, chapitre: chap })), 'En classe, vous êtes sur le chapitre Logarithmes.', 'rubriques non publiées : rien sur elles')
eg(texte(resumeClasse({ interros: [], devoirs: null, faits: [], aujourdhui: AUJ, chapitre: null })), 'Aucune interro annoncée.', 'devoirs non publiés')
eg(texte(resumeClasse({ interros: [{ ...interroMardi, date: '2026-11-20' }], devoirs: [], faits: [], aujourdhui: AUJ, chapitre: null })), 'Rien à rendre cette semaine.', 'interro passée ignorée')

/* ---------------------------------------------------------------- frise */
const frise = elementsFrise([interroMardi], [devoirJeudi, devoirLundi, { ...devoirLundi, pour: null, texte: 'Sans date' }, { ...devoirLundi, pour: '2026-12-01', texte: 'Même jour' }])
eg(frise.map((e) => `${e.sorte}:${e.date}`), ['devoir:2026-11-30', 'interro:2026-12-01', 'devoir:2026-12-01', 'devoir:2026-12-03', 'devoir:null'], 'frise : ordre des jours, interro d’abord le même jour, sans date à la fin')
eg(elementsFrise(null, null), [], 'frise vide')

/* ---------------------------------------------------------------- séances : chapitre en cours, regroupement */
const s = (date: string, chapitre: string, titre: string, etapes: [string, number, string, string?][], heure?: string): SeancePubliee => ({
  date, ...(heure ? { heure } : {}), niveau: '6e-6h', chapitre, titre, etapes: etapes.map(([id, numero, t, precision]) => ({ id, numero, titre: t, precision: precision ?? '' })),
})
const seances = [
  s('2026-11-26', 'fonctions-logarithmes', 'Logarithmes', [['equations', 2, 'Équations']], '3e heure'),
  s('2026-11-25', 'fonctions-logarithmes', 'Logarithmes', [['proprietes', 1, 'Propriétés', 'la définition, le produit']]),
  s('2026-11-23', 'fonctions-exponentielles', 'Exponentielles', [['problemes', 7, 'Problèmes']]),
  s('2026-11-05', 'fonctions-logarithmes', 'Logarithmes', [['proprietes', 1, 'Propriétés'], ['intro', 0, 'Introduction']]),
]
const ch = chapitreEnCours(seances)
eg(ch && { n: ch.chapitre, t: ch.titre, num: ch.numero }, { n: 'fonctions-logarithmes', t: 'Logarithmes', num: null }, 'chapitre en cours = celui de la dernière séance')
eg(ch?.points.map((p) => `${p.numero}:${p.id}:${p.vuLe}`), ['0:intro:2026-11-05', '1:proprietes:2026-11-25', '2:equations:2026-11-26'], 'points vus (séances antérieures comprises), dernier jour vu')
eg(chapitreEnCours([s('2026-11-26', 'suites', 'Chapitre 3 — Suites', [])])?.numero, '3', 'numéro du professeur publié dans le titre')
eg(chapitreEnCours([s('2026-11-26', 'suites', 'Chapitre 3 — Suites', [])])?.titre, 'Suites', 'titre sans le numéro')
eg(chapitreEnCours([]), null, 'aucune séance : pas de chapitre')
eg(separerNumero('Fonctions logarithmes'), { numero: null, titre: 'Fonctions logarithmes' }, 'titre sans numéro')
const groupes = groupesSeances(seances)
eg(groupes.map((g) => `${g.titre}:${g.enCours}:${g.seances.length}`), ['Logarithmes:true:2', 'Exponentielles:false:1'], 'trois dernières séances, regroupées par chapitre, « en cours » sur le premier')
eg(groupesSeances([seances[3], seances[2], seances[0], seances[1]]).flatMap((g) => g.seances.map((x) => x.date)), ['2026-11-26', '2026-11-25', '2026-11-23'], 'ordre des dates rétabli')
eg(precisionSeance('la définition, le produit'), 'seulement : la définition, le produit', 'précision « seulement : »')
eg(precisionSeance(''), '', 'pas de précision')
eg(precisionSeance('sans : le quotient'), 'sans : le quotient', 'précision déjà formulée')

/* ---------------------------------------------------------------- progression de l'élève */
const ids = ['intro', 'proprietes', 'equations', 'inequations', 'etude']
const vus = new Set(['proprietes', 'equations'])
const p = { lues: ['proprietes'], derniere: 'equations' }
eg(etatPoint('proprietes', p), 'compris', 'état : compris')
eg(etatPoint('equations', p), 'en-cours', 'état : en cours (dernier ouvert)')
eg(etatPoint('intro', p), null, 'état : rien')
eg(etatPoint('proprietes', null), null, 'aperçu : aucun état')
eg(segmentsChapitre(ids, vus, p), ['', 'ok', 'cours', '', ''], 'segments')
eg(segmentsChapitre(ids, vus, null), ['', 'vu', 'vu', '', ''], 'segments sans progression : vus en classe')
eg(pointReprise(ids, vus, p), 'equations', 'reprise : le point ouvert')
eg(pointReprise(ids, vus, { lues: ['proprietes', 'equations'], derniere: 'equations' }), 'intro', 'reprise : premier point pas compris')
eg(pointReprise(ids, vus, null), 'proprietes', 'reprise : premier point vu en classe')
eg(pointReprise(ids, vus, { lues: ids, derniere: null }), null, 'tout compris')
eg(rangClasse(ids, vus), 3, 'la classe en est au 3e point')
eg(rangClasse(ids, new Set()), 0, 'rien vu')

/* ---------------------------------------------------------------- pastille de l'interro */
const pi = pointsInterro([interroMardi], '6e-6h', 'fonctions-logarithmes', AUJ)
eg(pi && { l: pi.libelle, ids: [...pi.ids] }, { l: 'interro mardi', ids: ['proprietes', 'equations'] }, 'pastille « interro mardi »')
eg(pointsInterro([interroMardi], '6e-6h', 'coniques', AUJ), null, 'autre chapitre : pas de pastille')
eg(pointsInterro([{ ...interroMardi, date: '2026-11-28' }], '6e-6h', 'fonctions-logarithmes', AUJ)?.libelle, 'interro demain', 'pastille « interro demain » (sans parenthèse)')
eg(pointsInterro(null, '6e-6h', 'fonctions-logarithmes', AUJ), null, 'interros non publiées')

/* ---------------------------------------------------------------- copie publiée (carnet) */
const classe = { id: 'c6b', proprietaire: 'u', ecole_id: 'e', nom: '6e B', niveau: '6e-6h', cree_le: '2026-09-01' } as unknown as Classe
const seance = (id: string, date: string, chapitre: string, parties: string[], extra: Partial<Seance> = {}): Seance =>
  ({
    id, proprietaire: 'u', classe_id: 'c6b', date_seance: date, heure_debut: '10:20', heure_fin: '11:10', numero_heure: 3, numero_heure_fin: null, niveau: '6e-6h', chapitre, parties, generateurs: [], devoir: '', remarque: 'privé',
    devoir_pour: null, devoir_generateurs: [], objectif: 'privé aussi', competences: [], evaluation_type: null, evaluation_parties: [], evaluation_evenement: null, evaluation_generateurs: [], cree_le: `${date}T12:00:00Z`, modifie_le: `${date}T12:00:00Z`, ...extra,
  }) as unknown as Seance
const carnet = [
  seance('a1', '2026-10-05', 'fonctions-logarithmes', ['proprietes']),
  seance('a2', '2026-10-20', 'fonctions-exponentielles', ['etude']),
  seance('a3', '2026-11-12', 'fonctions-exponentielles', ['equations']),
  seance('a4', '2026-11-23', 'fonctions-exponentielles', ['problemes']),
  seance('a5', '2026-11-25', 'fonctions-logarithmes', ['proprietes']),
  seance('a6', '2026-11-26', 'fonctions-logarithmes', ['equations']),
  seance('a7', '2026-11-02', 'fonctions-logarithmes', ['proprietes'], { classe_id: 'autre' }),
  seance('a8', '2026-11-30', 'fonctions-logarithmes', ['inequations']),
  seance('a9', '2026-11-27', 'fonctions-logarithmes', [], { devoir: 'Devoir sans matière' }),
]
const contenu = construireContenuPage({ classe, seances: carnet, evenements: [], grilles: [], format: 'numero', aujourdhui: AUJ, avecHeure: false })
eg(contenu.seances.map((x) => `${x.date}:${x.chapitre}`), ['2026-11-26:fonctions-logarithmes', '2026-11-25:fonctions-logarithmes', '2026-11-23:fonctions-exponentielles', '2026-11-12:fonctions-exponentielles', '2026-10-20:fonctions-exponentielles', '2026-10-05:fonctions-logarithmes'], 'toutes les séances de l’année depuis le 09/12/2026, plus récentes d’abord (ni autre classe, ni futur, ni séance sans matière)')
eg(Object.keys(contenu).sort(), ['devoirs', 'interros', 'seances', 'v'], 'clés imposées par 0010 seulement')
v(!JSON.stringify(contenu).includes('privé'), 'rien de privé (remarque, objectif)')
eg(Object.keys(contenu.seances[3]).sort(), ['chapitre', 'date', 'etapes', 'niveau', 'titre'], 'mêmes champs qu’avant (sans heure non publiée)')
const avecHeure = construireContenuPage({ classe, seances: carnet, evenements: [], grilles: [], format: 'numero', aujourdhui: AUJ, avecHeure: true })
eg(avecHeure.seances[0].heure, '3e heure', 'heure publiée si cochée')
v(memeContenu(contenu, JSON.parse(JSON.stringify(contenu))), 'memeContenu : copie identique')
v(!memeContenu(contenu, { ...contenu, seances: contenu.seances.slice(0, 3) }), 'memeContenu : ancienne copie à 3 séances ≠ nouvelle (republiée une fois)')
v(memeContenu(contenu, construireContenuPage({ classe, seances: [...carnet].reverse(), evenements: [], grilles: [], format: 'numero', aujourdhui: AUJ, avecHeure: false })), 'ordre du carnet sans effet')
// 40 séances de l’année : toutes publiées (250 au plus depuis le 09/12/2026 ; plafond testé dans annotations-classe.test.ts).
const long = Array.from({ length: 40 }, (_, i) => seance(`l${i}`, `2026-${String(9 + Math.floor(i / 28)).padStart(2, '0')}-${String((i % 28) + 1).padStart(2, '0')}`, 'fonctions-logarithmes', ['calculer-logarithmes']))
const gros = construireContenuPage({ classe, seances: long, evenements: [], grilles: [], format: 'numero', aujourdhui: AUJ, avecHeure: false })
eg(gros.seances.length, 40, '40 séances de l’année publiées')
v(JSON.stringify(gros).length < 60000, `taille de la copie (${JSON.stringify(gros).length} octets) bien sous 64 Ko`)
// Côté élève : la lecture garde les 40 séances.
const lu = lireReponsePageClasse({ statut: 'ok', classe: '6e B', mis_a_jour: null, seances: gros.seances })
eg(lu && lu.statut === 'ok' ? lu.page.seances?.length : -1, 40, 'lecture élève : 40 séances gardées')
const luCh = lu && lu.statut === 'ok' && lu.page.seances ? chapitreEnCours(lu.page.seances) : null
eg(luCh?.points.map((x) => x.id), ['calculer-logarithmes'], 'chapitre en cours lu depuis la copie publiée')
eg(groupesSeances(gros.seances).flatMap((g) => g.seances).length, 3, '« Mes dernières séances » : 3 seulement')

console.log(`${ok} vérifications, ${ko} échec(s)`)
if (ko) process.exit(1)
