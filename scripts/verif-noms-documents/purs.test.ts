// Nom des documents enregistrés, tri et filtre par classe de Mes documents (17/12/2026) — tests purs :
// `node scripts/verif-noms-documents/lancer.mjs`. Nom « numéro – classe – titre » (format réglable), numéro automatique,
// numéro gardé / remplacé, caractères interdits des noms de fichiers, tri naturel, classes des documents (an passé, sans
// classe), copie partagée sans numéro, nom des copies figées téléchargées.
import {
  comparerNoms,
  composerNom,
  estFormatNomDefaut,
  FORMAT_NOM_DEFAUT,
  formatNomValide,
  lireFormatNom,
  lireNumero,
  nomAvecNumero,
  nomFichierDocument,
  nomFichierLisible,
  numeroDansNom,
  numeroDuDocument,
  prochainNumero,
  quoiDuDocument,
  remplacerNumero,
  titreSansClasse,
  avecTitreHtml,
  titreFichierDocument,
} from '../../src/lib/nomDocument'
import { classesDesDocuments, cleClasseDocument, lireTriCoffre, SANS_CLASSE, trierCoffre, type PlanResumable } from '../../src/lib/coffreResume'
import { planSansCartouche } from '../../src/lib/partages'
import { nomFichierFige } from '../../src/lib/questionsFigees'
import type { PlanDocument } from '../../src/lib/evaluationLocal'

let ok = 0
let echecs = 0
function verifier(cond: unknown, message: string) {
  if (cond) ok++
  else {
    echecs++
    console.error('ÉCHEC :', message)
  }
}
const egal = (a: unknown, b: unknown, m: string) => verifier(JSON.stringify(a) === JSON.stringify(b), `${m} : ${JSON.stringify(a)} ≠ ${JSON.stringify(b)}`)

/* 1. Format du nom --------------------------------------------------------------------------------- */
const P = { numero: 12, classe: '4e B', titre: 'Interro trigonométrie', date: '2026-12-17', type: 'Évaluation', chapitre: 'Trigonométrie' }
egal(composerNom(FORMAT_NOM_DEFAUT, P), '12 – 4e B – Interro trigonométrie', 'format par défaut')
egal(composerNom(FORMAT_NOM_DEFAUT, { ...P, classe: null }), '12 – Interro trigonométrie', 'sans classe')
egal(composerNom(FORMAT_NOM_DEFAUT, { ...P, classe: '  ' }), '12 – Interro trigonométrie', 'classe vide')
egal(composerNom(FORMAT_NOM_DEFAUT, { ...P, numero: null }), '4e B – Interro trigonométrie', 'sans numéro (ancien document)')
egal(composerNom(FORMAT_NOM_DEFAUT, { ...P, numero: 0 }), '4e B – Interro trigonométrie', 'numéro 0 ignoré')
egal(composerNom({ elements: ['classe', 'numero', 'titre'], separateur: '_' }, P), '4e B_12_Interro trigonométrie', 'ordre classe – numéro – titre, tiret bas')
egal(composerNom({ elements: ['numero', 'titre', 'classe'], separateur: '-' }, P), '12 - Interro trigonométrie - 4e B', 'trait d’union')
egal(composerNom({ elements: ['date', 'numero', 'type', 'chapitre', 'classe', 'titre'], separateur: '–' }, P), '2026-12-17 – 12 – Évaluation – Trigonométrie – 4e B – Interro trigonométrie', 'six éléments')
egal(composerNom({ elements: ['titre'], separateur: '–' }, P), 'Interro trigonométrie', 'titre seul')
egal(composerNom(FORMAT_NOM_DEFAUT, { ...P, date: '17/12/2026' }), '12 – 4e B – Interro trigonométrie', 'date mal formée ignorée (pas dans le format)')
egal(composerNom({ elements: ['date', 'titre'], separateur: '–' }, { ...P, date: '17/12/2026' }), 'Interro trigonométrie', 'date mal formée ignorée')
verifier(composerNom(FORMAT_NOM_DEFAUT, { ...P, titre: 'x'.repeat(400) }).length === 200, '200 caractères au plus')
egal(composerNom(FORMAT_NOM_DEFAUT, { numero: 3, classe: null, titre: '' }), '03', 'titre vide')
// La classe a sa place dans le nom : retirée du titre qui la contient.
egal(composerNom(FORMAT_NOM_DEFAUT, { ...P, titre: 'Évaluation 4e B — Fonction du second degré' }), '12 – 4e B – Évaluation — Fonction du second degré', 'classe retirée du titre proposé')
egal(composerNom(FORMAT_NOM_DEFAUT, { ...P, classe: null, titre: 'Évaluation 4e B — Fonction du second degré' }), '12 – Évaluation 4e B — Fonction du second degré', 'sans classe : titre intact')
egal(composerNom({ elements: ['numero', 'titre'], separateur: '–' }, { ...P, titre: 'Évaluation 4e B — Suites' }), '12 – Évaluation 4e B — Suites', 'classe hors du format : titre intact')
egal(titreSansClasse('Remédiation — Évaluation 4e B — Suites', '4e B'), 'Remédiation — Évaluation — Suites', 'remédiation')
egal(titreSansClasse('4e B', '4e B'), '4e B', 'titre = classe : gardé')
egal(titreSansClasse('Interro 4e BC', '4e B'), 'Interro 4e BC', 'pas un mot entier : gardé')
egal(titreSansClasse('Examen 6e (A) — juin', '6e (A)'), 'Examen — juin', 'caractères spéciaux de la classe')
egal(titreSansClasse('Bilan 5e A, période 2', '5e A'), 'Bilan, période 2', 'classe suivie d’une virgule')

/* 2. Validité du format (même règle que la contrainte SQL de 0025) ---------------------------------- */
verifier(formatNomValide(FORMAT_NOM_DEFAUT), 'défaut valide')
verifier(formatNomValide({ elements: ['titre'], separateur: '_' }), 'titre seul valide')
verifier(formatNomValide({ elements: ['date', 'numero', 'type', 'chapitre', 'classe', 'titre'], separateur: '-' }), 'six éléments valides')
for (const [quoi, f] of [
  ['sans titre', { elements: ['numero', 'classe'], separateur: '–' }],
  ['doublon', { elements: ['titre', 'titre'], separateur: '–' }],
  ['élément inconnu', { elements: ['titre', 'ecole'], separateur: '–' }],
  ['séparateur inconnu', { elements: ['titre'], separateur: '/' }],
  ['séparateur long', { elements: ['titre'], separateur: '—' }],
  ['clé en trop', { elements: ['titre'], separateur: '–', x: 1 }],
  ['clé manquante', { elements: ['titre'] }],
  ['vide', { elements: [], separateur: '–' }],
  ['tableau', ['titre']],
  ['texte', 'titre'],
  ['null', null],
  ['nombre dans la liste', { elements: ['titre', 3], separateur: '–' }],
] as [string, unknown][])
  verifier(!formatNomValide(f), `format refusé : ${quoi}`)
egal(lireFormatNom({ elements: ['numero'], separateur: '–' }), FORMAT_NOM_DEFAUT, 'illisible → défaut')
verifier(estFormatNomDefaut(lireFormatNom(null)), 'null → défaut')
verifier(!estFormatNomDefaut({ elements: ['numero', 'classe', 'titre'], separateur: '_' }), 'autre séparateur ≠ défaut')

/* 3. Numéros ---------------------------------------------------------------------------------------- */
egal(lireNumero('12'), 12, 'lireNumero 12')
egal(lireNumero(' n° 7 '), 7, 'lireNumero n° 7')
egal(lireNumero('012'), 12, 'lireNumero 012')
egal(lireNumero(''), null, 'lireNumero vide')
egal(lireNumero('abc'), null, 'lireNumero texte')
egal(lireNumero('0'), null, 'lireNumero 0')
egal(lireNumero('10000'), null, 'lireNumero > 9999')
egal(lireNumero('-3'), null, 'lireNumero négatif')
egal(numeroDansNom('12 – 4e B – Interro'), 12, 'numéro en tête')
egal(numeroDansNom('4e B_12_Interro'), 12, 'numéro au milieu, tiret bas')
egal(numeroDansNom('4e B - 7 - Interro'), 7, 'trait d’union')
egal(numeroDansNom('2026-2027 – Bilan'), null, '« 2026-2027 » n’est pas un numéro')
egal(numeroDansNom('Évaluation — Suites'), null, 'ancien nom')
egal(numeroDansNom('Interro 2'), null, 'nombre dans un mot')
const doc = (titre: string, numeroDocument?: number) => ({ titre, contenu: numeroDocument === undefined ? {} : { numeroDocument } })
egal(prochainNumero([]), 1, 'premier document : 1')
egal(prochainNumero([doc('1 – 4e A – X', 1), doc('2 – 4e B – Y', 2)]), 3, 'deux documents : 3')
egal(prochainNumero([doc('40 – vieux'), doc('2026-2027 – Bilan'), doc('3 – Z', 3)]), 4, 'anciens documents (sans numéro gardé) ignorés')
egal(prochainNumero([doc('15 – 4e B – renommé', 3)]), 16, 'renommé dans Mes documents « 15 – … » : le nom l’emporte')
egal(prochainNumero([doc('4e B – sans numéro dans le nom', 9)]), 10, 'numéro gardé sans numéro dans le nom')
egal(numeroDuDocument('Évaluation — Suites', {}), null, 'ancien document : pas de numéro')
egal(numeroDuDocument('12 – x', { numeroDocument: 12 }), 12, 'numéro du document')
egal(numeroDuDocument('12 – x', { numeroDocument: 'douze' }), null, 'numéro illisible ignoré')
egal(remplacerNumero('12 – 4e B – Interro', 12, 13), '13 – 4e B – Interro', 'remplacer en tête')
egal(remplacerNumero('4e B_12_Interro 12', 12, 13), '4e B_13_Interro 12', 'remplacer le morceau seulement')
egal(remplacerNumero('Interro', 12, 13), null, 'rien à remplacer')
egal(nomAvecNumero('12 – 4e B – Interro', 12, 13), '13 – 4e B – Interro', 'copie : numéro neuf')
egal(nomAvecNumero('Évaluation — Suites', null, 13, FORMAT_NOM_DEFAUT), '13 – Évaluation — Suites', 'ancien nom : numéro en tête (format qui commence par le numéro)')
egal(nomAvecNumero('Évaluation — Suites', null, 13, { elements: ['classe', 'numero', 'titre'], separateur: '–' }), 'Évaluation — Suites', 'ancien nom, numéro pas en tête : inchangé')

/* 4. Noms de fichiers ------------------------------------------------------------------------------- */
egal(nomFichierDocument('12 – 4e B – Interro trigonométrie', 'corrigé', 'pdf'), '12 – 4e B – Interro trigonométrie – corrigé.pdf', 'fichier PDF')
egal(nomFichierDocument('12_4e B_Interro', 'corrigé', '.docx', '_'), '12_4e B_Interro_corrigé.docx', 'séparateur tiret bas')
egal(nomFichierDocument('Bilan', null, 'json'), 'Bilan.json', 'sans « quoi »')
egal(nomFichierLisible('4e A/B : test? "x" <y> | z*'), '4e A-B - test- -x- -y- - z-', 'caractères interdits de Windows')
egal(nomFichierLisible('Interro\u0007 \t de\nmaths'), 'Interro de maths', 'caractères de contrôle et espaces')
egal(nomFichierLisible('Bilan...  '), 'Bilan', 'ni point ni espace en fin')
egal(nomFichierLisible('CON'), 'CON_', 'nom réservé de Windows')
egal(nomFichierLisible('   '), 'document', 'vide')
verifier(nomFichierLisible('é'.repeat(300)).length === 150, '150 caractères au plus')
egal(nomFichierLisible('e\u0301valuation'), 'évaluation', 'forme composée (NFC)')
egal(quoiDuDocument({ type: 'enonce', serieLettre: 'A' }), 'série A – énoncé', 'énoncé série A')
egal(quoiDuDocument({ type: 'corrige', serieLettre: 'B' }, '_'), 'série B_corrigé', 'corrigé série B, tiret bas')
egal(quoiDuDocument({ type: 'grille', serieLettre: 'A' }), 'série A – grille de correction', 'grille')
egal(quoiDuDocument({ type: 'feuille' }), 'feuille', 'feuille d’exercices')
egal(quoiDuDocument({ type: 'amenagee', serieLettre: 'A' }), 'série A – version aménagée', 'aménagée')
egal(quoiDuDocument({ type: 'inconnu', suffixe: 'truc-machin' }), 'truc machin', 'type inconnu : suffixe')
egal(titreFichierDocument('12 – 4e B – Interro', 'série A – corrigé'), '12 – 4e B – Interro – série A – corrigé', 'titre de l’onglet (nom du PDF)')
egal(avecTitreHtml('<html><head><title>Interro — Corrigé</title></head><body><h1>Interro</h1><title>x</title></body>', '12 – 4e B & <Interro> – corrigé'), '<html><head><title>12 – 4e B &amp; &lt;Interro&gt; – corrigé</title></head><body><h1>Interro</h1><title>x</title></body>', '<title> remplacé (le premier), corps intact')
egal(avecTitreHtml('<p>sans titre</p>', 'x'), '<p>sans titre</p>', 'document sans <title> : inchangé')
egal(avecTitreHtml('<title>a</title>', '$& $1'), '<title>$&amp; $1</title>', 'motifs de remplacement non interprétés')
egal(nomFichierFige('12 – 4e B – Interro', { type: 'amenagee', serie: 'B', suffixe: 'serie-b-amenagee' }), '12 – 4e B – Interro – série B – version aménagée.html', 'copie figée téléchargée')
egal(nomFichierFige('12_4e B_Interro', { type: 'enonce', serie: 'A', suffixe: 'serie-a-enonce' }, '_'), '12_4e B_Interro_série A_énoncé.html', 'copie figée, tiret bas')

/* 5. Tri naturel ------------------------------------------------------------------------------------ */
const noms = ['10 – 4e A – X', '2 – 4e B – Y', '1 – Z', 'évaluation b', 'Evaluation a', 'Écrit', '9 – w']
egal([...noms].sort(comparerNoms), ['1 – Z', '2 – 4e B – Y', '9 – w', '10 – 4e A – X', 'Écrit', 'Evaluation a', 'évaluation b'], 'tri naturel sans accents ni casse')
verifier(comparerNoms('Évaluation', 'evaluation') === 0, 'accents et casse ignorés')

/* 6. Mes documents : tri et classes ------------------------------------------------------------------ */
const plan = (rattachement?: PlanDocument['rattachement']): PlanDocument => ({ version: 1, creeLe: '2026-12-01', levelSlug: '4e', entete: { titre: 'T' } as PlanDocument['entete'], lignes: [], chapitresSlugs: [], series: [], ...(rattachement ? { rattachement } : {}) })
const K4A = '00000000-0000-4000-8000-0000000004a0'
const K4B = '00000000-0000-4000-8000-0000000004b0'
const K4A_ANCIENNE = '00000000-0000-4000-8000-0000000004a9'
const pr = (id: string, titre: string, modifie: string, r?: PlanDocument['rattachement']): PlanResumable => ({ id, type: 'evaluation', titre, contenu: plan(r), cree_le: modifie, modifie_le: modifie })
const liste = [
  pr('a', '10 – 4e A – Interro', '2026-12-10T10:00:00Z', { classeId: K4A, classeNom: '4e A' }),
  pr('b', '2 – 4e B – Bilan', '2026-12-15T10:00:00Z', { classeId: K4B, classeNom: '4e B' }),
  pr('c', '1 – Feuille', '2026-12-01T10:00:00Z'),
  pr('d', '3 – 4e A – Ancienne', '2025-06-01T10:00:00Z', { classeId: K4A_ANCIENNE, classeNom: '4e A' }),
  pr('e', 'Évaluation — Suites', '2026-12-16T10:00:00Z', { classeNom: 'Classe retirée' }),
]
egal(trierCoffre(liste, 'recents').map((p) => p.id), ['e', 'b', 'a', 'c', 'd'], 'récents d’abord')
egal(trierCoffre(liste, 'anciens').map((p) => p.id), ['d', 'c', 'a', 'b', 'e'], 'anciens d’abord')
egal(trierCoffre(liste, 'nom').map((p) => p.id), ['c', 'b', 'd', 'a', 'e'], 'nom (naturel)')
egal(trierCoffre(liste, 'nom-inverse').map((p) => p.id), ['e', 'a', 'd', 'b', 'c'], 'nom (inverse)')
egal(lireTriCoffre('chapitre'), 'chapitre', 'tri « chapitre » mémorisé avant gardé')
egal(lireTriCoffre('n’importe quoi'), 'recents', 'tri inconnu → récents')
egal(lireTriCoffre(null), 'recents', 'pas de tri mémorisé → récents')
egal(cleClasseDocument(liste[0]), `id:${K4A}`, 'clé : id de la classe')
egal(cleClasseDocument(liste[4]), 'nom:classe retiree', 'clé : nom gardé sans id')
egal(cleClasseDocument(liste[2]), SANS_CLASSE, 'clé : sans classe')
const carnet = [
  { id: K4A, nom: '4e A', archivee: false, annee: null },
  { id: K4B, nom: '4e B (renommée)', archivee: false, annee: null },
  { id: K4A_ANCIENNE, nom: '4e A', archivee: true, annee: '2025-2026' },
]
const cl = classesDesDocuments(liste, carnet)
egal(cl.sansClasse, 1, 'un document sans classe')
egal(cl.classes.map((k) => [k.nom, k.archivee, k.annee, k.nombre]), [['4e A', false, null, 1], ['4e B (renommée)', false, null, 1], ['Classe retirée', false, null, 1], ['4e A', true, '2025-2026', 1]], 'classes : actives (nom actuel) puis an passé ; deux « 4e A » distinctes')
egal(classesDesDocuments(liste, []).classes.map((k) => k.nom), ['4e A', '4e A', '4e B', 'Classe retirée'], 'carnet absent : noms gardés')

/* 7. Partage : le numéro ne suit pas la copie ------------------------------------------------------- */
const partage = planSansCartouche({ ...plan({ classeId: K4A, classeNom: '4e A' }), numeroDocument: 12 })
verifier(!('numeroDocument' in partage) && !('rattachement' in partage), 'copie partagée sans numéro ni classe')

console.log(`${ok} vérifications réussies, ${echecs} échec(s).`)
if (echecs > 0) process.exit(1)

// Numéro sur deux chiffres au moins (18/12/2026) ; « 7 » d'un nom d'avant et « 07 » : même numéro.
egal(composerNom(FORMAT_NOM_DEFAUT, { numero: 7, classe: '4e B', titre: 'Interro' }), '07 – 4e B – Interro', 'numéro sur deux chiffres')
egal(composerNom(FORMAT_NOM_DEFAUT, { numero: 123, classe: '4e B', titre: 'Interro' }), '123 – 4e B – Interro', 'numéro à trois chiffres inchangé')
egal(numeroDansNom('07 – 4e B – Interro'), 7, '« 07 » lu comme 7')
egal(remplacerNumero('7 – 4e B – Interro', 7, 8), '08 – 4e B – Interro', 'ancien nom « 7 » : remplacé par « 08 »')
egal(remplacerNumero('07 – 4e B – Interro', 7, 12), '12 – 4e B – Interro', '« 07 » remplacé par « 12 »')
