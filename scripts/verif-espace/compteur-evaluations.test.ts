// Logique pure du compteur d'évaluations et de devoirs par classe (02/12/2026) : esbuild + node.
//   npx esbuild scripts/verif-espace/compteur-evaluations.test.ts --bundle --platform=node --format=esm --loader:.css=empty \
//     --outfile=/tmp/compteur.mjs && node /tmp/compteur.mjs
import {
  bornesPeriode,
  compterPeriode,
  compteursClasses,
  finAnneeScolaire,
  indicePeriodeEnCours,
  periodeEnCours,
  periodesDeLAnnee,
  rentreeFwb,
  repereRemise,
  texteDevoirs,
  texteEvaluations,
  textePeriode,
} from '../../src/lib/compteurEvaluations'
import type { Evenement, PeriodeBulletin } from '../../src/lib/agendaEvenements'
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

const E1 = 'ecole-1'
const E2 = 'ecole-2'
const per = (ecole: string, numero: number, remise: string, annee = '2026-2027'): PeriodeBulletin => ({ id: `${ecole}-${annee}-${numero}`, ecole_id: ecole, annee_scolaire: annee, numero, remise })
const PERIODES = [per(E1, 1, '2026-10-16'), per(E1, 2, '2026-12-11'), per(E1, 3, '2027-03-26'), per(E2, 1, '2026-11-06'), per(E2, 2, '2027-01-29'), per(E1, 1, '2027-10-15', '2027-2028')]

/* ---------- bornes de période ---------- */
eg(rentreeFwb('2026-2027'), '2026-08-24', 'rentrée FWB 2026-2027 (calendrier officiel)')
eg(rentreeFwb('2031-2032'), '2031-09-01', 'année inconnue : 1er septembre')
eg(finAnneeScolaire('2026-2027'), '2027-07-31', 'fin de l’année scolaire')

const p = (j: string) => periodeEnCours(E1, PERIODES, j)
eg([p('2026-12-10').numero, p('2026-12-10').du, p('2026-12-10').au], [2, '2026-10-17', '2026-12-11'], 'veille de la remise : P2, du lendemain de la remise de P1 à la remise de P2')
eg([p('2026-12-11').numero, p('2026-12-11').remise], [2, '2026-12-11'], 'jour de la remise : encore P2 (remise incluse)')
eg([p('2026-12-12').numero, p('2026-12-12').du, p('2026-12-12').au], [3, '2026-12-12', '2027-03-26'], 'lendemain de la remise : P3')
eg([p('2026-09-15').numero, p('2026-09-15').du, p('2026-09-15').au], [1, '2026-08-24', '2026-10-16'], 'P1 commence à la rentrée FWB')
eg([p('2026-10-16').numero, p('2026-10-17').numero], [1, 2], 'remise de P1 incluse, lendemain = P2')
const apres = p('2027-05-10')
eg([apres.numero, apres.du, apres.au, apres.remise, apres.sansPeriode], [4, '2027-03-27', '2027-07-31', null, false], 'après la dernière remise : P4 sans date, depuis le lendemain de la dernière remise')
v(textePeriode(apres) === 'P4 — date de remise pas encore fixée', 'texte : date de remise pas encore fixée')
const sans = periodeEnCours('ecole-sans', PERIODES, '2026-12-02')
eg([sans.numero, sans.du, sans.au, sans.sansPeriode], [null, '2026-08-24', '2027-07-31', true], 'sans période : depuis la rentrée, jusqu’à la fin de l’année')
v(textePeriode(sans) === 'depuis la rentrée', 'texte : depuis la rentrée')
eg(periodeEnCours(E1, [], '2026-12-02').sansPeriode, true, '0006 absente (aucune période) : depuis la rentrée')
// autre année scolaire : les périodes de 2027-2028 ne comptent pas en 2026-2027, et inversement
eg(periodeEnCours(E1, PERIODES, '2027-09-20').numero, 1, '2027-2028 : P1 de la nouvelle année')
eg(periodeEnCours(E1, PERIODES, '2027-09-20').du, '2027-08-30', '2027-2028 : depuis la rentrée 2027 (lundi 30/08)')
// plusieurs écoles : chaque école ses dates
eg([periodeEnCours(E2, PERIODES, '2026-12-02').numero, periodeEnCours(E2, PERIODES, '2026-12-02').du, periodeEnCours(E2, PERIODES, '2026-12-02').au], [2, '2026-11-07', '2027-01-29'], 'autre école : P2 du 7/11 au 29/01')
// périodes saisies dans le désordre : triées par date
eg(periodeEnCours(E1, [PERIODES[2], PERIODES[0], PERIODES[1]], '2026-12-02').du, '2026-10-17', 'périodes dans le désordre')
// liste navigable
const liste = periodesDeLAnnee(E1, PERIODES, '2026-12-02')
eg(liste.map((x) => x.numero), [1, 2, 3], 'liste de l’année : P1, P2, P3 (pas de P4 avant la dernière remise)')
eg(indicePeriodeEnCours(liste, '2026-12-02'), 1, 'indice de la période en cours')
eg(periodesDeLAnnee(E1, PERIODES, '2027-05-10').map((x) => x.numero), [1, 2, 3, 4], 'après la dernière remise : P4 ajoutée')
eg(textePeriode(liste[1]), 'P2, remise le 11/12', 'texte de la période')
eg(bornesPeriode(liste[0], '2026-12-02'), 'du 24/08 au 16/10', 'bornes de P1')
eg(bornesPeriode(apres, '2027-05-10'), 'depuis le 27/03', 'bornes d’une période ouverte')

/* ---------- repère de la remise ---------- */
const evts: Evenement[] = []
const ev = (o: Partial<Evenement>): Evenement => ({ id: 'x', ecole_id: E1, type: 'interrogation', intitule: '', du: '2026-12-03', au: '2026-12-03', journee_entiere: true, heure_debut: null, heure_fin: null, toutes_classes: false, accompagne: false, classe_id: 'A', chapitre: null, classes: [], cree_le: '2026-11-01T10:00:00Z', ...o })
eg(repereRemise(p('2026-12-02'), '2026-12-02', E1, evts), 'remise dans 7 jours de classe', 'mer. 2/12 → ven. 11/12 : 7 jours de classe (jeu., ven., lun.…ven.)')
eg(repereRemise(p('2026-12-11'), '2026-12-11', E1, evts), 'remise aujourd’hui', 'jour de la remise')
eg(repereRemise(p('2026-12-10'), '2026-12-10', E1, evts), 'remise dans 1 jour de classe', 'veille de la remise : 1 jour (singulier)')
const jp = ev({ id: 'jp', type: 'journee_pedagogique', classe_id: null, toutes_classes: true, du: '2026-12-07', au: '2026-12-07' })
eg(repereRemise(p('2026-12-02'), '2026-12-02', E1, [jp]), 'remise dans 6 jours de classe', 'journée pédagogique de l’école déduite')
eg(repereRemise(liste[0], '2026-12-02', E1, evts), 'remise passée', 'période passée')
eg(repereRemise(apres, '2027-05-10', E1, evts), null, 'sans date : pas de repère')

/* ---------- évaluations : double compte, faite / à venir ---------- */
const seance = (o: Partial<Seance>): Seance => ({
  id: 's',
  classe_id: 'A',
  date_seance: '2026-11-20',
  heure_debut: null,
  heure_fin: null,
  numero_heure: null,
  niveau: '5e-4h',
  chapitre: 'suites',
  parties: [],
  generateurs: [],
  devoir: '',
  remarque: '',
  cree_le: '2026-11-20T10:00:00Z',
  modifie_le: '2026-11-20T10:00:00Z',
  devoir_pour: null,
  devoir_generateurs: [],
  evaluation_type: null,
  evaluation_evenement: null,
  ...o,
})
const P2 = p('2026-12-02')
const evenements: Evenement[] = [
  ev({ id: 'ev-passee', du: '2026-11-18', au: '2026-11-18', chapitre: '5e-4h/suites' }),
  ev({ id: 'ev-bilan', du: '2026-12-09', au: '2026-12-09' }),
  ev({ id: 'ev-aujourdhui', du: '2026-12-02', au: '2026-12-02', intitule: 'Contrôle' }),
  ev({ id: 'ev-p1', du: '2026-10-16', au: '2026-10-16' }), // remise de P1 : compte pour P1
  ev({ id: 'ev-p3', du: '2026-12-14', au: '2026-12-14' }), // après la remise de P2
  ev({ id: 'ev-autre', du: '2026-11-25', au: '2026-11-25', classe_id: 'B' }),
  ev({ id: 'jp2', type: 'journee_pedagogique', classe_id: null, toutes_classes: true, du: '2026-11-26', au: '2026-11-26' }),
]
const seances: Seance[] = [
  seance({ id: 'annonce-passee', date_seance: '2026-11-10', evaluation_type: 'annonce', evaluation_evenement: 'ev-passee' }),
  seance({ id: 'annonce-bilan', date_seance: '2026-11-30', evaluation_type: 'bilan', evaluation_evenement: 'ev-bilan' }),
  seance({ id: 'annonce-orpheline', date_seance: '2026-11-12', evaluation_type: 'annonce', evaluation_evenement: null }), // événement supprimé
  seance({ id: 'faite', date_seance: '2026-11-24', evaluation_type: 'faite' }),
  seance({ id: 'faite-meme-jour', date_seance: '2026-11-18', evaluation_type: 'faite' }), // le jour de l'interro de l'agenda
  seance({ id: 'faite-p1', date_seance: '2026-10-05', evaluation_type: 'faite' }),
  seance({ id: 'faite-autre', classe_id: 'B', date_seance: '2026-11-24', evaluation_type: 'faite' }),
]
const c = compterPeriode({ classeId: 'A', periode: P2, evenements, seances, aujourdhui: '2026-12-02' })
eg(c.evaluations.map((e) => e.cle), ['e-ev-passee', 's-faite', 'e-ev-aujourdhui', 'e-ev-bilan'], 'évaluations de P2 : interro passée, interro faite, contrôle d’aujourd’hui, bilan à venir')
eg([c.faites, c.aVenir], [3, 1], '3 faites (aujourd’hui compris), 1 à venir')
eg(texteEvaluations(c), '3 évaluations (+ 1 à venir)', 'texte des évaluations')
v(!c.evaluations.some((e) => e.seanceId === 'annonce-orpheline' || e.cle.includes('annonce')), 'séance d’annonce jamais comptée seule (ni liée, ni orpheline)')
v(!c.evaluations.some((e) => e.cle === 's-faite-meme-jour'), 'interro « faite » le jour d’une interro de l’agenda : une seule évaluation')
eg(c.evaluations.find((e) => e.cle === 'e-ev-passee')?.seanceId, 'annonce-passee', 'l’événement garde le lien vers sa séance d’annonce')
eg(c.evaluations.find((e) => e.cle === 'e-ev-bilan')?.nom, 'Contrôle-bilan', 'bilan à intitulé vide (séance « bilan ») : « Contrôle-bilan »')
eg(c.evaluations.find((e) => e.cle === 'e-ev-aujourdhui')?.nom, 'Contrôle', 'nom libre de l’événement')
eg(c.evaluations.find((e) => e.cle === 'e-ev-passee')?.nom, 'Interro', 'intitulé vide : « Interro »')
eg(c.evaluations.find((e) => e.cle === 's-faite')?.chapitre, '5e-4h/suites', 'interro faite : chapitre de la séance')
eg(c.evaluations.find((e) => e.cle === 'e-ev-passee')?.chapitre, '5e-4h/suites', 'interro de l’agenda : chapitre de l’événement')
const c1 = compterPeriode({ classeId: 'A', periode: liste[0], evenements, seances, aujourdhui: '2026-12-02' })
eg(c1.evaluations.map((e) => e.cle), ['s-faite-p1', 'e-ev-p1'], 'P1 : interro faite d’octobre et interro du jour de la remise')
eg([c1.faites, c1.aVenir], [2, 0], 'P1 : 2 faites')
const c3 = compterPeriode({ classeId: 'A', periode: liste[2], evenements, seances, aujourdhui: '2026-12-02' })
eg([c3.faites, c3.aVenir], [0, 1], 'P3 : l’interro du 14/12 est à venir')
eg(texteEvaluations({ faites: 0, aVenir: 0 }), '0 évaluation', 'zéro')
eg(texteEvaluations({ faites: 1, aVenir: 2 }), '1 évaluation (+ 2 à venir)', 'singulier')
// sans 0006 : seules les interros faites
const s6 = compterPeriode({ classeId: 'A', periode: periodeEnCours(E1, [], '2026-12-02'), evenements: [], seances, aujourdhui: '2026-12-02' })
eg(s6.evaluations.map((e) => e.cle), ['s-faite-p1', 's-faite-meme-jour', 's-faite'], 'sans 0006 : interros faites depuis la rentrée (plus de doublon possible)')
// sans 0007 : aucun champ d'évaluation sur les séances → seulement l'agenda
const seances7 = seances.map(({ evaluation_type: _t, evaluation_evenement: _e, devoir_pour: _p, devoir_generateurs: _g, ...r }) => r as Seance)
const s7 = compterPeriode({ classeId: 'A', periode: P2, evenements, seances: seances7, aujourdhui: '2026-12-02' })
eg(s7.evaluations.map((e) => e.cle), ['e-ev-passee', 'e-ev-aujourdhui', 'e-ev-bilan'], 'sans 0007 : interros de l’agenda seulement')
eg(s7.evaluations.find((e) => e.cle === 'e-ev-bilan')?.nom, 'Interro', 'sans 0007 : nom d’après l’intitulé seul')

/* ---------- devoirs ---------- */
const devoirs: Seance[] = [
  seance({ id: 'd-p1', date_seance: '2026-10-12', devoir: 'Ex. 1', devoir_pour: '2026-10-19' }), // donné en P1, rendu en P2
  seance({ id: 'd1', date_seance: '2026-10-17', devoir: 'Ex. 3 p. 12', devoir_pour: '2026-10-20' }), // lendemain de la remise de P1
  seance({ id: 'd2', date_seance: '2026-11-26', devoir: '', devoir_generateurs: ['gen7'], devoir_pour: '2026-12-03' }), // exercices joints seuls
  seance({ id: 'd3', date_seance: '2026-12-02', devoir: 'Lire la fiche', devoir_pour: null }), // sans date
  seance({ id: 'd-vide', date_seance: '2026-11-20', devoir: '   ', devoir_generateurs: [] }), // pas un devoir
  seance({ id: 'd-autre', classe_id: 'B', date_seance: '2026-11-20', devoir: 'Ex.', devoir_pour: '2026-12-04' }),
  seance({ id: 'd-remise', date_seance: '2026-12-11', devoir: 'Ex. 9', devoir_pour: '2026-12-14' }), // jour de la remise de P2
]
const d = compterPeriode({ classeId: 'A', periode: P2, evenements: [], seances: devoirs, aujourdhui: '2026-12-02' })
eg(d.devoirs.map((x) => x.seance.id), ['d1', 'd2', 'd3', 'd-remise'], 'devoirs donnés en P2 (date de la séance, remise incluse ; consigne ou exercices joints)')
eg(d.devoirs.map((x) => x.aRendre), [false, true, false, true], 'à rendre : date de remise ≥ aujourd’hui')
eg(texteDevoirs(d), '4 devoirs (dont 2 à rendre)', 'texte des devoirs')
eg(texteDevoirs({ devoirs: [1], aRendre: 0 }), '1 devoir', 'singulier')
eg(texteDevoirs({ devoirs: [], aRendre: 0 }), '0 devoir', 'zéro')
eg(compterPeriode({ classeId: 'A', periode: liste[0], evenements: [], seances: devoirs, aujourdhui: '2026-12-02' }).devoirs.map((x) => x.seance.id), ['d-p1'], 'P1 : le devoir donné le 12/10 (rendu en P2) compte pour P1')
// sans 0007 : consigne (colonne de 0002) seulement
eg(compterPeriode({ classeId: 'A', periode: P2, evenements: [], seances: devoirs.map(({ devoir_generateurs: _g, devoir_pour: _p, ...r }) => r as Seance), aujourdhui: '2026-12-02' }).devoirs.map((x) => [x.seance.id, x.aRendre]), [['d1', false], ['d3', false], ['d-remise', false]], 'sans 0007 : consignes seulement, aucune « à rendre »')

/* ---------- toutes les classes, plusieurs écoles ---------- */
const lignes = compteursClasses({
  classes: [
    { id: 'A', nom: '5e A', ecole_id: E1 },
    { id: 'B', nom: '4e B', ecole_id: E2 },
    { id: 'C', nom: '3e C', ecole_id: 'ecole-sans' },
  ],
  seances: [...seances, ...devoirs],
  evenements,
  periodes: PERIODES,
  aujourdhui: '2026-12-02',
})
eg(lignes.map((l) => l.classe.nom), ['5e A', '4e B', '3e C'], 'ordre des classes gardé')
eg(lignes.map((l) => textePeriode(l.compteur.periode)), ['P2, remise le 11/12', 'P2, remise le 29/01', 'depuis la rentrée'], 'chaque classe : la période de son école')
eg([lignes[0].compteur.faites, lignes[0].compteur.aVenir, lignes[0].compteur.devoirs.length], [3, 1, 4], '5e A : 3 + 1 à venir, 4 devoirs')
eg([lignes[1].compteur.faites, lignes[1].compteur.devoirs.length], [2, 1], '4e B (autre école, P2 depuis le 7/11) : interro de l’agenda + interro faite, 1 devoir')
eg(lignes[0].repere, 'remise dans 7 jours de classe', 'repère de la 5e A : jours de classe jusqu’à la remise')
v(/remise dans \d+ jours de classe/.test(lignes[0].repere ?? ''), `repère de la 5e A (${lignes[0].repere})`)
eg(lignes[2].repere, null, 'sans période : pas de repère')
eg(lignes[2].compteur.periode.sansPeriode, true, 'école sans période : depuis la rentrée')

console.log(`compteur-evaluations : ${ok} vérifications réussies, ${ko} échec(s)`)
if (ko > 0) process.exit(1)
