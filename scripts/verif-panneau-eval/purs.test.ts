// Panneau des évaluations (09/12/2026) — tests purs : `node scripts/verif-panneau-eval/lancer.mjs`.
// Total par compétence (mise à l'échelle, verrous, cas impossibles, total général qui garde les proportions, séries :
// série A fixe), nom proposé, dates relatives, récents, paramètres « Préparer le document », rattachement (lecture
// tolérante, jamais partagé), version de rattrapage (même structure, mêmes points), enregistrement du navigateur mis à jour.
import { ajusterUnites, messageAjustement, totalCompetence, type UnitePoints } from '../../src/lib/ajusterPoints'
import { dateRelative, documentsRecents, lirePreparation, lireRattachement, parametresPreparation, texteModifie, titreParDefaut, titreRattrapage, typesDuPanneau } from '../../src/lib/documentConception'
import { classesDeLAnnee } from '../../src/lib/documentConceptionDonnees'
import { planSansCartouche } from '../../src/lib/partages'
import { ligneDeLaSerie } from '../../src/lib/repartitionSeries'
import { construireItemsPayload, deriveQuestionsOuvertes, renommerChoixAnciens, traduireLignesAnciennes, type ChapitreAvecSections, type EnTeteEvaluation, type LigneSelection } from '../../src/lib/evaluationPayload'
import { construirePlan, enregistrerPlan, itemsDepuisSerie, lirePlansEnregistres, type Adaptateur, type PlanDocument } from '../../src/lib/evaluationLocal'
import { nouveauTirage } from '../../src/lib/partageTirage'
import { EVALUATION_ADAPTER_REGISTRY } from '../../src/lib/evaluationAdapterRegistry'
import { findChapter } from '../../src/content/chaptersIndex'

let ok = 0
let echecs = 0
function verifier(cond: unknown, message: string) {
  if (cond) ok++
  else {
    echecs++
    console.error('ÉCHEC :', message)
  }
}
const egal = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)
const demi = (x: number) => Math.abs(x * 2 - Math.round(x * 2)) < 1e-9
const somme = (u: UnitePoints[], pts: (number | null)[], p?: number) => u.reduce((t, x, i) => t + (p === undefined || x.processus === p ? (pts[i] ?? x.points) * x.nombre : 0), 0)

/* 1. Total par compétence ------------------------------------------------------------------------ */
const base: UnitePoints[] = [
  { processus: 1, points: 1, nombre: 3, verrouille: false }, // vrai/faux 3 affirmations
  { processus: 1, points: 2, nombre: 1, verrouille: false }, // formule
  { processus: 2, points: 3.5, nombre: 2, verrouille: false },
  { processus: 2, points: 4, nombre: 1, verrouille: true }, // verrouillée
  { processus: 2, points: 2.5, nombre: 1, verrouille: false },
  { processus: 3, points: 6, nombre: 1, verrouille: false },
]
for (const [p, cible] of [
  [2, 20],
  [2, 12.5],
  [1, 20],
  [1, 12.5],
  [3, 20],
  [3, 12.5],
] as const) {
  const r = ajusterUnites(base, cible, p)
  verifier(r.ok, `compétence ${p} → ${cible} : possible`)
  if (!r.ok) continue
  verifier(Math.abs(somme(base, r.points, p) - cible) < 1e-9, `compétence ${p} → ${cible} : somme exacte (${somme(base, r.points, p)})`)
  verifier(base.every((u, i) => (u.processus !== p || u.verrouille ? r.points[i] === null : r.points[i] !== null)), `compétence ${p} : seules ses unités libres changent`)
  verifier(r.points.every((x) => x === null || (x >= 0.5 && demi(x))), `compétence ${p} : demi-points, ≥ 0,5`)
  const autres = [1, 2, 3].filter((q) => q !== p).reduce((t, q) => t + totalCompetence(base, q as 1 | 2 | 3), 0)
  verifier(Math.abs(r.totalGeneral - (autres + cible)) < 1e-9, `compétence ${p} : le total général suit (${r.totalGeneral})`)
}
// Verrou respecté : Appliquer à 12,5 garde la question verrouillée à 4 pts (comptée telle quelle).
{
  const r = ajusterUnites(base, 12.5, 2)
  verifier(r.ok && r.fixe === 4 && r.points[3] === null, 'verrouillée : comptée telle quelle (4 pts)')
}
// Cas impossibles.
const sansTransferer = base.filter((u) => u.processus !== 3)
const r0 = ajusterUnites(sansTransferer, 20, 3)
verifier(!r0.ok && r0.raison === 'aucune-question', 'compétence sans question : refus « aucune-question »')
verifier(/Aucune question Transférer/.test(messageAjustement(r0, 20, 3)), 'message : « Aucune question Transférer… »')
const toutesVerrouillees = base.map((u) => (u.processus === 3 ? { ...u, verrouille: true } : u))
const r1 = ajusterUnites(toutesVerrouillees, 20, 3)
verifier(!r1.ok && r1.raison === 'toutes-verrouillees', 'compétence toute verrouillée : refus')
const r2 = ajusterUnites(base, 1, 1)
verifier(!r2.ok && r2.raison === 'trop-petit' && r2.minimum === 2, 'trop petit : 2 pts au moins (4 questions à 0,5)')
verifier(/Total trop petit pour Connaître : 2 pts au moins/.test(messageAjustement(r2, 1, 1)), `message trop petit : ${messageAjustement(r2, 1, 1)}`)
const r3 = ajusterUnites([{ processus: 2, points: 2, nombre: 2, verrouille: false }, { processus: 2, points: 3, nombre: 2, verrouille: false }], 12.5, 2)
verifier(!r3.ok && r3.raison === 'inexacte', 'deux unités de 2 questions, 12,5 : somme exacte impossible')
verifier(/essayez 13 ou 12/.test(messageAjustement(r3, 12.5, 2)), 'message inexacte : propose 13 ou 12')
// Total général : toutes les compétences, proportions gardées (à l'arrondi près).
{
  const r = ajusterUnites(base, 40)
  verifier(r.ok && Math.abs(somme(base, r.ok ? r.points : []) - 40) < 1e-9, 'total général 40 : somme exacte')
  if (r.ok) {
    const avant = [1, 2, 3].map((p) => totalCompetence(base, p as 1 | 2 | 3) - (p === 2 ? 4 : 0))
    const apres = [1, 2, 3].map((p) => somme(base, r.points, p) - (p === 2 ? 4 : 0))
    const facteur = apres[0] / avant[0]
    verifier(apres.every((x, i) => Math.abs(x / avant[i] - facteur) < 0.35), `total général : mêmes proportions entre compétences (${apres.join(' / ')} pour ${avant.join(' / ')})`)
  }
}
// Ordre des réglages : compétence puis général → le général l'emporte ; général puis compétence → la compétence.
{
  const c = ajusterUnites(base, 20, 2)
  const apresC = base.map((u, i) => ({ ...u, points: (c.ok ? c.points[i] : null) ?? u.points }))
  const g = ajusterUnites(apresC, 30)
  verifier(g.ok && Math.abs(somme(apresC, g.ok ? g.points : []) - 30) < 1e-9, 'compétence puis général : total 30 exact')
  const apresG = apresC.map((u, i) => ({ ...u, points: (g.ok ? g.points[i] : null) ?? u.points }))
  const c2 = ajusterUnites(apresG, 12.5, 3)
  verifier(c2.ok && Math.abs(somme(apresG, c2.ok ? c2.points : [], 3) - 12.5) < 1e-9, 'général puis compétence : Transférer 12,5 exact')
}
// Tirages au hasard : somme exacte, demi-points, verrous intacts.
let tirages = 0
let bons = 0
for (let k = 0; k < 4000; k++) {
  const n = 1 + Math.floor(Math.random() * 7)
  const u: UnitePoints[] = Array.from({ length: n }, () => ({ processus: (1 + Math.floor(Math.random() * 3)) as 1 | 2 | 3, points: (1 + Math.floor(Math.random() * 16)) / 2, nombre: 1 + Math.floor(Math.random() * 3), verrouille: Math.random() < 0.2 }))
  const p = (1 + Math.floor(Math.random() * 3)) as 1 | 2 | 3
  const cible = (1 + Math.floor(Math.random() * 60)) / 2
  const r = ajusterUnites(u, cible, p)
  if (!r.ok) continue
  tirages++
  if (Math.abs(somme(u, r.points, p) - cible) < 1e-9 && r.points.every((x, i) => (x === null ? u[i].processus !== p || u[i].verrouille : x >= 0.5 && demi(x) && u[i].processus === p))) bons++
}
verifier(tirages > 1000 && bons === tirages, `4 000 tirages : ${bons}/${tirages} ajustements exacts (demi-points, verrous, autres compétences intactes)`)

/* 2. Séries : la série A fixe les points (« Différent pour chaque série ») -------------------------- */
function graineAleatoire(graine: number) {
  let a = graine >>> 0
  Math.random = () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const chapitre = findChapter('4e', 'equations-inequations-second-degre')!
const chapitres: ChapitreAvecSections[] = [{ chapitreSlug: chapitre.slug, chapterNumber: chapitre.chapterNumber, title: chapitre.title, sections: chapitre.sections, formulaire: chapitre.formulaire }]
const entete = (nombreSeries: number): EnTeteEvaluation => ({ date: '2026-12-14', titre: 'Test', niveauLabel: '4e', niveauNumero: 4, heuresSemaine: '4', calculatrice: 'interdite', nombreSeries, afficherTitresSection: false, mode: 'evaluation' })
const variantes67 = ((EVALUATION_ADAPTER_REGISTRY.gen67 as Adaptateur).catalogueVariantes ?? []).filter((v) => !v.retiree).map((v) => v.id).slice(0, 3)
const ligneEx: LigneSelection = {
  chapitreSlug: chapitre.slug, sectionId: 'factoriser-ecrire', processus: 2, type: 'exercice', cle: 'gen67', nombre: 3, points: 4,
  parVariante: Object.fromEntries(variantes67.map((v) => [v, 1])), pointsParVariante: Object.fromEntries(variantes67.map((v) => [v, 4])), differentParSerie: true,
}
const vueA = ligneDeLaSerie(ligneEx, 3, 0)
const cleA = Object.keys(vueA.parVariante ?? {}).find((c) => (vueA.parVariante?.[c] ?? 0) > 0)!
const unitesA: UnitePoints[] = [{ processus: 2, points: vueA.pointsParVariante?.[cleA] ?? 4, nombre: vueA.parVariante?.[cleA] ?? 1, verrouille: false }]
const rA = ajusterUnites(unitesA, 12.5, 2)
verifier(rA.ok && rA.points[0] === 12.5, 'série A : Appliquer 12,5 sur sa variante')
const ligneAjustee: LigneSelection = { ...ligneEx, pointsParVariante: { ...ligneEx.pointsParVariante, [cleA]: rA.ok ? rA.points[0]! : 4 } }
graineAleatoire(7)
const items = construireItemsPayload(entete(3), [ligneAjustee], chapitres)
const plan3 = await construirePlan('4e', entete(3), items, [ligneAjustee], [chapitre.slug])
const totauxSeries = await Promise.all(plan3.series.map(async (s) => (await itemsDepuisSerie(s)).filter((it) => it.processus === 2).reduce((t, it) => t + it.points, 0)))
verifier(totauxSeries.every((t) => t === 12.5), `trois séries : Appliquer = 12,5 dans chacune (${totauxSeries.join(' / ')})`)

/* 3. Version de rattrapage : autre tirage, même structure, mêmes points ---------------------------- */
graineAleatoire(11)
const ligneSimple: LigneSelection = { ...ligneEx, differentParSerie: undefined, parVariante: { [variantes67[0]]: 2 }, pointsParVariante: { [variantes67[0]]: 3.5 } }
const items2 = construireItemsPayload(entete(2), [ligneSimple], chapitres)
const origine = await construirePlan('4e', entete(2), items2, [ligneSimple], [chapitre.slug])
graineAleatoire(99)
const ratt = await nouveauTirage({ ...origine, rattachement: { classeNom: '4Gb' } })
const structure = (p: PlanDocument) => p.series.map((s) => s.elements.map((e) => (e.type === 'exercice' ? `${e.generatorId}:${e.instances.map((i) => `${i.varianteId.split('~')[0]}@${i.points}`).join(',')}` : e.type)))
const graines = (p: PlanDocument) => JSON.stringify(p.series.map((s) => s.elements.map((e) => (e.type === 'exercice' ? e.instances.map((i) => i.graine) : []))))
verifier(egal(structure(ratt), structure(origine)), 'rattrapage : même structure (générateurs, nombres, points, séries)')
verifier(graines(ratt) !== graines(origine), 'rattrapage : autre tirage (graines différentes)')
verifier(titreRattrapage('Évaluation 4Gb — Suites') === 'Évaluation 4Gb — Suites — rattrapage' && titreRattrapage('X — rattrapage') === 'X — rattrapage', 'titre « … — rattrapage » (jamais deux fois)')

/* 4. Nom proposé, dates, récents ------------------------------------------------------------------ */
verifier(titreParDefaut({ genre: 'evaluation', chapitres: ['Fonction du second degré'] }) === 'Évaluation — Fonction du second degré', 'sans classe : titre d’avant (évaluation)')
verifier(titreParDefaut({ genre: 'exercice', chapitres: ['A', 'B'] }) === "Feuille d'exercices — 2 chapitres", 'sans classe : titre d’avant (feuille, 2 chapitres)')
verifier(titreParDefaut({ genre: 'examen', chapitres: ['A'], session: 'Session de juin 2027' }) === 'Examen — Session de juin 2027', 'sans classe : titre d’avant (examen)')
verifier(titreParDefaut({ genre: 'evaluation', classe: '4Gb', chapitres: ['Fonction du second degré'] }) === 'Évaluation 4Gb — Fonction du second degré', 'avec classe : « Évaluation 4Gb — Fonction du second degré »')
verifier(titreParDefaut({ genre: 'evaluation', nom: 'Contrôle', classe: '5e A', chapitres: ['Suites'] }) === 'Contrôle 5e A — Suites', 'nom du carnet : « Contrôle 5e A — Suites »')
const maintenant = new Date('2026-12-09T15:00:00+01:00')
verifier(dateRelative('2026-12-09T08:00:00+01:00', maintenant) === 'aujourd’hui', 'aujourd’hui')
verifier(dateRelative('2026-12-08T22:00:00+01:00', maintenant) === 'hier', 'hier')
verifier(dateRelative('2026-12-05T10:00:00+01:00', maintenant) === 'il y a 4 jours', 'il y a 4 jours')
verifier(dateRelative('2026-12-01T10:00:00+01:00', maintenant) === 'le 1er décembre', 'le 1er décembre')
verifier(dateRelative('2025-11-02T10:00:00+01:00', maintenant) === 'le 2 novembre 2025', 'autre année')
verifier(texteModifie('2026-12-08T22:00:00+01:00', 'evaluation', maintenant) === 'modifiée hier' && texteModifie('2026-12-08T22:00:00+01:00', 'examen', maintenant) === 'modifié hier', 'accord « modifiée / modifié »')
const liste = [
  { type: 'evaluation', modifie: '2026-12-01' },
  { type: 'exercice', modifie: '2026-12-08' },
  { type: 'examen', modifie: '2026-12-07' },
  { type: 'evaluation', modifie: '2026-12-05' },
  { type: 'remediation', modifie: '2026-12-09' },
  ...Array.from({ length: 6 }, (_, i) => ({ type: 'evaluation', modifie: `2026-11-0${i + 1}` })),
]
const r5 = documentsRecents(liste, typesDuPanneau('evaluation'))
verifier(r5.length === 5 && r5[0].modifie === '2026-12-07' && r5.every((d) => d.type === 'evaluation' || d.type === 'examen'), 'récents : 5, évaluations et examens, le plus récent d’abord')
verifier(documentsRecents(liste, typesDuPanneau('exercice')).length === 1, 'récents de la feuille : feuilles seulement')

/* 5. « Préparer le document », rattachement ------------------------------------------------------- */
const EV = 'a0000000-0000-4000-8000-000000000001'
const params = parametresPreparation({ evenementId: EV, date: '2026-12-14', competences: [3, 1], nom: 'Contrôle' })
verifier(egal(params, { evenement: EV, date: '2026-12-14', comp: '1,3', nom: 'Contrôle' }), 'paramètres de « Préparer le document »')
verifier(!('comp' in parametresPreparation({ evenementId: EV, date: '2026-12-14', competences: [1, 2, 3], nom: '' })), 'trois compétences : pas de « comp » (défaut)')
const lu = lirePreparation((k) => new URLSearchParams(params).get(k))
verifier(egal(lu, { evenementId: EV, date: '2026-12-14', competences: [1, 3], nom: 'Contrôle' }), 'aller-retour des paramètres')
verifier(egal(lirePreparation((k) => ({ evenement: 'pas-un-id', date: '14/12', comp: '4,x', nom: '' })[k] ?? null), { evenementId: null, date: null, competences: null, nom: null }), 'paramètres mal formés ignorés')
verifier(lireRattachement(undefined) === null && lireRattachement({ classeId: 'x', evenementId: 'y' }) === null, 'rattachement absent ou mal formé : null')
verifier(egal(lireRattachement({ classeId: EV, classeNom: ' 4Gb ', evenementId: EV, role: 'rattrapage', rattrapageDe: EV, autre: 1 }), { classeId: EV, classeNom: '4Gb', evenementId: EV, role: 'rattrapage', rattrapageDe: EV }), 'rattachement lu (clés inconnues ignorées)')
const avecRatt = { ...origine, entete: { ...origine.entete, cartouche: { ecoleNom: 'É', ecoleAdresse: 'A', professeur: 'P' } }, rattachement: { classeId: EV, classeNom: '4Gb', evenementId: EV } } as PlanDocument
const partage = planSansCartouche(avecRatt)
verifier(!('rattachement' in partage) && !partage.entete.cartouche && egal(partage.series, origine.series), 'partage : ni classe, ni évaluation, ni cartouche ; exercices identiques')
verifier(egal(classesDeLAnnee([{ id: '1', nom: '4Gb', niveau: '4e' }, { id: '2', nom: '5A', niveau: '5e-4h' }, { id: '3', nom: 'X', niveau: null }], '4e').map((c) => c.id), ['1', '3']), 'classes de l’année (et sans année)')
verifier(classesDeLAnnee([{ id: '2', nom: '5A', niveau: '5e-4h' }], '4e').length === 1, 'aucune de l’année : toutes')

/* 6. Ancien document relu à l'identique ; enregistrement du navigateur mis à jour ------------------- */
const memoire = new Map<string, string>()
;(globalThis as unknown as { localStorage: Storage }).localStorage = { getItem: (k: string) => memoire.get(k) ?? null, setItem: (k: string, v: string) => void memoire.set(k, v), removeItem: (k: string) => void memoire.delete(k), clear: () => memoire.clear(), key: () => null, length: 0 }
const l1 = enregistrerPlan('Interro 4Gb', origine)
const l2 = enregistrerPlan('Interro 4Gb (modifiée)', ratt, l1[0].id)
verifier(l2.length === 1 && l2[0].id === l1[0].id && l2[0].nom === 'Interro 4Gb (modifiée)', 'navigateur : « Enregistrer » sur un document ouvert le remplace (même id)')
const l3 = enregistrerPlan('Autre', origine)
verifier(l3.length === 2 && l3[0].id !== l1[0].id, 'navigateur : sans id, nouvel enregistrement')
verifier(egal(lirePlansEnregistres().find((p) => p.nom === 'Autre')?.plan, origine), 'ancien plan (sans rattachement) relu à l’identique')

/* 7. Démonstration renommée (19/12/2026) : un plan enregistré avec l'ancien titre garde son choix ----- */
{
  const ancien = 'Démonstration — 1⁄x et √x, retrouvées à partir de la définition (point 1)'
  const nouveau = 'Démonstration — 1⁄x et √x, retrouvées à partir de la définition du nombre dérivé'
  for (const [niveau, slug] of [['5e-4h', 'derivees-applications'], ['5e-6h', 'derivees-et-applications']] as const) {
    const ch = findChapter(niveau, slug)!
    const section = ch.sections.find((s) => deriveQuestionsOuvertes(slug, s).some((q) => q.id === nouveau))
    verifier(section, `${niveau} : la démonstration a son nouveau titre`)
    verifier(!ch.sections.some((s) => deriveQuestionsOuvertes(slug, s).some((q) => q.id === ancien)), `${niveau} : l'ancien titre n'existe plus`)
    const ligne = { type: 'demonstration', chapitreSlug: slug, sectionId: section!.id, nombre: 1, points: 3, choix: [ancien], pointsParChoix: { [ancien]: 5 }, modePoints: { [`choix:${ancien}`]: 'verrouille' } } as unknown as LigneSelection
    const r = renommerChoixAnciens(ligne)
    verifier(egal(r.choix, [nouveau]) && r.pointsParChoix?.[nouveau] === 5 && r.modePoints?.[`choix:${nouveau}`] === 'verrouille', `${niveau} : choix, points et réglage renommés`)
    const t = traduireLignesAnciennes([ligne], [{ ...ch, slug }])
    verifier(egal(t.lignes[0].choix, [nouveau]) && t.traduites === 1, `${niveau} : relu au rechargement du plan`)
  }
  const autre = { type: 'demonstration', chapitreSlug: 'x', sectionId: 'y', nombre: 1, points: 1, choix: ['autre'] } as unknown as LigneSelection
  verifier(renommerChoixAnciens(autre) === autre, 'ligne sans ancien titre : inchangée')
}

console.log(`${ok} vérifications réussies, ${echecs} échec(s)`)
if (echecs > 0) process.exit(1)
