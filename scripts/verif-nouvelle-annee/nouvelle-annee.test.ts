// Logique pure de « Passer à la nouvelle année scolaire » (0024, 13/12/2026) : esbuild + node.
//   npx esbuild scripts/verif-nouvelle-annee/nouvelle-annee.test.ts --bundle --platform=node --format=esm --loader:.css=empty \
//     --outfile=/tmp/nouvelle-annee.mjs && node /tmp/nouvelle-annee.mjs
import {
  anciennesPourAnnotations,
  anneeDeLaClasse,
  anneeNouvelle,
  anneesPrecedentes,
  anneeSuivante,
  annotationsProposees,
  carteRentreeVisible,
  classesAArchiver,
  classesActives,
  classesArchivees,
  compterAnnotations,
  enPeriodeDeRentree,
  erreursNouvellesClasses,
  lignesACreer,
  resumeClasseAnnee,
  type ClasseAnnee,
  type LigneNouvelleClasse,
} from '../../src/lib/nouvelleAnnee'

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

const E = 'e0000000-0000-4000-8000-000000000001'
const E2 = 'e0000000-0000-4000-8000-000000000002'
const id = (n: number) => `c0000000-0000-4000-8000-${String(n).padStart(12, '0')}`
const classe = (n: number, nom: string, niveau: string | null, cree: string, extra: Partial<ClasseAnnee> = {}): ClasseAnnee => ({ id: id(n), nom, niveau, ecole_id: E, cree_le: `${cree}T08:00:00+02:00`, ...extra })
const s = (n: number, date: string) => ({ classe_id: id(n), date_seance: date })

// --- année « nouvelle »
eg(anneeNouvelle('2026-12-13'), '2026-2027', 'décembre 2026 → 2026-2027')
eg(anneeNouvelle('2027-06-30'), '2026-2027', '30 juin 2027 → 2026-2027')
eg(anneeNouvelle('2027-07-01'), '2027-2028', '1er juillet 2027 → 2027-2028')
eg(anneeNouvelle('2027-09-15'), '2027-2028', 'septembre 2027 → 2027-2028')
eg(anneeSuivante('2026-2027'), '2027-2028', 'année suivante')
v(enPeriodeDeRentree('2027-07-01') && enPeriodeDeRentree('2027-09-30') && !enPeriodeDeRentree('2027-06-30') && !enPeriodeDeRentree('2027-10-01') && !enPeriodeDeRentree('2026-12-13'), 'période de rentrée : 1er juillet → 30 septembre')

// --- année d'une classe
const c4gb = classe(1, '4Gb', '4e', '2026-08-28')
const c5a = classe(2, '5A', '5e-4h', '2026-09-01')
const cNeuve = classe(3, '4Gc', '4e', '2027-08-25') // créée pour 2027-2028, jamais utilisée
const cAnnee = classe(4, '6B', '6e-6h', '2026-09-01', { annee_scolaire: '2025-2026' })
const seances = [s(1, '2026-09-10'), s(1, '2027-06-12'), s(2, '2026-10-01'), s(4, '2026-09-20')]
eg(anneeDeLaClasse(c4gb, seances), '2026-2027', 'année = dernière séance (12/06/2027)')
eg(anneeDeLaClasse(cNeuve, seances), '2027-2028', 'jamais utilisée : année de sa création (25/08/2027)')
eg(anneeDeLaClasse(cAnnee, seances), '2025-2026', 'année posée (archivage) prioritaire')
eg(anneeDeLaClasse(classe(5, 'X', null, '2027-07-10'), []), '2026-2027', 'créée en juillet 2027, sans séance : 2026-2027 (juillet = fin d’année)')
eg(resumeClasseAnnee(id(1), seances), { seances: 2, dernier: '2027-06-12' }, 'résumé : 2 séances, dernier cours')
eg(resumeClasseAnnee(id(9), seances), { seances: 0, dernier: null }, 'résumé sans séance')

// --- classes à archiver (TOUTES celles de l'année finie, cochées d'office)
const toutes = [c4gb, c5a, cNeuve, { ...classe(6, '3D', '4e', '2025-09-01'), archivee_le: '2026-07-02T10:00:00Z', annee_scolaire: '2025-2026' }]
eg(classesAArchiver(toutes, seances, '2027-07-15').map((c) => c.nom), ['4Gb', '5A'], 'juillet 2027 : 4Gb et 5A proposées (pas la nouvelle 4Gc, pas l’archivée)')
eg(classesAArchiver(toutes, seances, '2026-12-13').map((c) => c.nom), [], 'décembre 2026 : aucune (classes de l’année en cours)')
eg(classesAArchiver([c4gb, c5a], seances, '2027-09-30').map((c) => c.nom), ['4Gb', '5A'], '30 septembre 2027 : toujours proposées')
eg(classesActives(toutes).length, 3, 'classesActives : 3')
eg(classesArchivees(toutes).map((c) => c.nom), ['3D'], 'classesArchivees : 3D')
eg(classesActives([{ archivee_le: undefined }, { archivee_le: null }]).length, 2, 'sans 0024 (colonne absente) : toutes actives')

// --- carte saisonnière
v(carteRentreeVisible({ aujourdhui: '2027-07-15', classes: toutes, seances, masqueePour: null }), 'carte : juillet 2027, classes de l’an passé → visible')
v(!carteRentreeVisible({ aujourdhui: '2026-12-13', classes: toutes, seances, masqueePour: null }), 'carte : décembre → cachée')
v(!carteRentreeVisible({ aujourdhui: '2027-07-15', classes: toutes, seances, masqueePour: '2027-2028' }), 'carte : « Plus tard » pour 2027-2028 → cachée')
v(carteRentreeVisible({ aujourdhui: '2028-07-15', classes: [classe(7, 'Y', '4e', '2027-09-01')], seances: [], masqueePour: '2027-2028' }), 'carte : « Plus tard » de l’an passé ne compte plus')
v(!carteRentreeVisible({ aujourdhui: '2027-08-20', classes: [cNeuve], seances: [], masqueePour: null }), 'carte : seulement des classes de la nouvelle année → cachée')
v(!carteRentreeVisible({ aujourdhui: '2027-08-20', classes: [{ ...c4gb, archivee_le: '2027-07-02T10:00:00Z' }], seances, masqueePour: null }), 'carte : tout archivé → cachée')

// --- années précédentes
const archivees = [
  { ...c4gb, archivee_le: '2027-07-02T10:00:00Z', annee_scolaire: '2026-2027' },
  { ...c5a, archivee_le: '2027-07-02T10:00:00Z', annee_scolaire: '2026-2027' },
  { ...classe(6, '3D', '4e', '2025-09-01'), archivee_le: '2026-07-02T10:00:00Z', annee_scolaire: '2025-2026' },
  cNeuve,
]
eg(anneesPrecedentes(archivees, seances).map((g) => `${g.annee}:${g.classes.map((c) => c.nom).join(',')}`), ['2026-2027:4Gb,5A', '2025-2026:3D'], 'groupées par année, la plus récente d’abord, actives exclues')

// --- annotations : comptage et appariement par NIVEAU
const n = compterAnnotations(
  [
    { classe_cle: id(1), chapitre: '4e/calcul-vectoriel' },
    { classe_cle: id(1), chapitre: '4e/fonction-second-degre' },
    { classe_cle: id(6), chapitre: '4e/calcul-vectoriel' },
    { classe_cle: '', chapitre: '4e/calcul-vectoriel' },
  ],
  [`4e/calcul-vectoriel@${id(1)}`, `4e/geometrie-espace@${id(1)}`, '4e/calcul-vectoriel', `5e-4h/suites@${id(2)}`, `autre:4e/x@${id(6)}`],
)
eg([n.get(id(1)), n.get(id(6)), n.get(id(2)), n.get('')], [3, 1, 1, undefined], 'comptage : compte + navigateur, un chapitre une fois, « Sans classe » et mises de côté ignorés')
const anciennes = [archivees[0], archivees[1], archivees[2]]
eg(annotationsProposees('4e', anciennes, n), id(1), '4e : la 4Gb (3 chapitres) plutôt que la 3D (1)')
eg(annotationsProposees('4e', anciennes, new Map([[id(6), 2]])), id(6), '4e : la 3D si c’est elle qui en a le plus')
eg(annotationsProposees('6e-6h', anciennes, n), null, 'niveau sans ancienne classe : aucune')
eg(annotationsProposees('5e-4h', anciennes, new Map()), null, 'même niveau mais aucune annotation : aucune')
eg(annotationsProposees(null, anciennes, n), null, 'sans niveau : aucune')
const choix = anciennesPourAnnotations('4e', anciennes, n)
eg([choix.memeNiveau.map((c) => c.nom), choix.autres.map((c) => c.nom)], [['4Gb', '3D'], ['5A']], 'liste : même niveau d’abord (le plus annoté en tête), puis les autres')
eg(anciennesPourAnnotations(null, anciennes, n).memeNiveau.length, 0, 'sans niveau : rien en « même niveau »')

// --- nouvelles classes : validation
const L = (cle: string, nom: string, ecole = E, niveau: string | null = '4e'): LigneNouvelleClasse => ({ cle, nom, niveau, ecole_id: ecole, annotationsDe: null, annotationsChoisies: false })
const restantes = [{ nom: '5A', ecole_id: E }]
const e1 = erreursNouvellesClasses([L('a', '4Gb'), L('b', ' 5a '), L('c', '4gb'), L('d', ''), L('e', '', E, null), L('f', 'x'.repeat(41)), L('g', '5A', E2), L('h', 'Ok', '')], restantes)
v(!e1.has('a'), '« 4Gb » accepté (l’ancienne est archivée)')
v(/reste dans vos classes/.test(e1.get('b') ?? ''), '« 5a » refusé : la 5A reste active dans la même école')
v(/Deux nouvelles classes/.test(e1.get('c') ?? ''), 'deux lignes « 4Gb » / « 4gb » : la seconde refusée')
v(/manquant/.test(e1.get('d') ?? ''), 'ligne avec niveau sans nom : nom manquant')
v(!e1.has('e'), 'ligne entièrement vide : ignorée')
v(/trop long/.test(e1.get('f') ?? ''), 'nom de 41 caractères refusé')
v(!e1.has('g'), '« 5A » dans une autre école : accepté')
v(/école/.test(e1.get('h') ?? ''), 'école manquante')
eg(lignesACreer([L('a', '4Gb'), L('e', '  ', E, null)]).map((l) => l.cle), ['a'], 'lignes à créer : non vides')
eg(erreursNouvellesClasses([], restantes).size, 0, 'liste vide : aucune erreur (rien à créer)')

console.log(`${ok} vérifications réussies, ${ko} échec(s).`)
if (ko) process.exit(1)
