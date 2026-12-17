// « Différent pour chaque série » (02/12/2026) — tests purs : `node scripts/verif-series/lancer.mjs`.
// Répartition des variantes et des choix, moins de variantes que de séries, plan réel (construirePlan),
// `?code=` stable, ancienne ligne (case absente) inchangée.
import { ligneDeLaSerie, repartirEntreSeries, repartitionChoix, repartitionExercice, reprisesRepartition } from '../../src/lib/repartitionSeries'
import { construireItemsPayload, deriveQuestionsFormules, deriveQuestionsOuvertes, type ChapitreAvecSections, type EnTeteEvaluation, type LigneSelection } from '../../src/lib/evaluationPayload'
import { codesDuPlan, construirePlan, empreinteSection, tirerInstance, type Adaptateur, type PlanDocument } from '../../src/lib/evaluationLocal'
import { construirePlanRemediation, questionsRemediables } from '../../src/lib/evaluationRemediation'
import { EVALUATION_ADAPTER_REGISTRY } from '../../src/lib/evaluationAdapterRegistry'
import { decoderCode } from '../../src/entrainement/export/codeExercice'
import { indexVariante } from '../../src/lib/tirageInstance'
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

/* 1. repartirEntreSeries --------------------------------------------------------------------- */
verifier(egal(repartirEntreSeries(3, 1, 3), [[0], [1], [2]]), '3 éléments, 3 séries : A 1er, B 2e, C 3e')
verifier(egal(repartirEntreSeries(2, 1, 3), [[0], [1], [0]]), '2 éléments, 3 séries : C reprend A')
verifier(egal(repartirEntreSeries(6, 2, 3), [[0, 3], [1, 4], [2, 5]]), '6 éléments, 3 × 2 : aucun commun')
for (let total = 1; total <= 12; total++)
  for (let series = 2; series <= 6; series++)
    for (let parSerie = 1; parSerie <= Math.min(total, 4); parSerie++) {
      const r = repartirEntreSeries(total, parSerie, series)
      verifier(r.length === series && r.every((s) => s.length === parSerie), `taille ${total}/${parSerie}/${series}`)
      verifier(r.every((s) => new Set(s).size === s.length), `pas de doublon dans une série ${total}/${parSerie}/${series}`)
      const usages = new Array(total).fill(0)
      r.flat().forEach((i) => usages[i]++)
      verifier(Math.max(...usages) - Math.min(...usages) <= 1, `usages équilibrés ${total}/${parSerie}/${series}`)
      if (total >= series * parSerie) verifier(new Set(r.flat()).size === series * parSerie, `aucun commun ${total}/${parSerie}/${series}`)
      // Deux séries identiques seulement si impossible autrement (total ≤ parSerie).
      if (total > parSerie) {
        const cles = r.map((s) => [...s].sort().join(','))
        const identiques = cles.length - new Set(cles).size
        if (total >= series * parSerie || parSerie === 1) verifier(identiques === 0 || total < series, `séries distinctes ${total}/${parSerie}/${series}`)
      }
    }

/* 2. Vue par série ---------------------------------------------------------------------------- */
const base: LigneSelection = { chapitreSlug: 'x', sectionId: 's', processus: 2, type: 'exercice', cle: 'g', nombre: 3, points: 4, parVariante: { a: 1, b: 1, c: 1 }, pointsParVariante: { a: 3, b: 4.5, c: 3 } }
verifier(ligneDeLaSerie(base, 3, 1) === base, 'case absente : la ligne elle-même')
const diff = { ...base, differentParSerie: true }
verifier(repartitionExercice(diff, 1) === null, 'une série : aucune répartition')
const r3 = repartitionExercice(diff, 3)!
verifier(egal(r3.series, [['a'], ['b'], ['c']]), '3 variantes, 3 séries')
const vueB = ligneDeLaSerie(diff, 3, 1)
verifier(egal(vueB.parVariante, { b: 1 }) && vueB.pointsParVariante?.b === 3 && vueB.nombre === 1, 'série B : variante b, points de la série A (3)')
const deux = { ...diff, parVariante: { a: 2, b: 2 }, pointsParVariante: { a: 3, b: 4 } }
const r2 = repartitionExercice(deux, 3)!
verifier(egal(r2.series, [['a'], ['b'], ['a']]), '2 variantes, 3 séries : C reprend a')
verifier(egal(reprisesRepartition(r2), [{ serie: 2, elements: [{ element: 'a', depuis: 0 }] }]), 'reprise signalée : C ← A')
verifier(ligneDeLaSerie(deux, 3, 1).nombre === 2 && ligneDeLaSerie(deux, 3, 1).pointsParVariante?.b === 3, 'même nombre (2) et mêmes points (3) par série')
const exclue = repartitionExercice({ ...diff }, 3, (c) => c === 'c')!
verifier(egal(exclue.series, [['a'], ['b'], ['a']]), 'variante exclue (calculatrice) non répartie')
verifier(repartitionExercice({ ...diff, parVariante: { a: 2 } }, 3) === null, 'une seule variante : rien à répartir')
const choix: LigneSelection = { chapitreSlug: 'x', sectionId: 's', processus: 1, type: 'demonstration', nombre: 1, points: 3, choix: ['d1', 'd2', 'd3'], pointsParChoix: { d1: 3, d2: 5, d3: 2 }, differentParSerie: true }
const rc = repartitionChoix(choix, 3)!
verifier(egal(rc.series, [['d1'], ['d2'], ['d3']]), 'choix : une démonstration par série')
verifier(ligneDeLaSerie(choix, 3, 2).pointsParChoix?.d3 === 3, 'choix : points de la série A')
verifier(egal(repartitionChoix({ ...choix, nombre: 2 }, 3)!.series, [['d1', 'd2'], ['d2', 'd3'], ['d3', 'd1']]), 'choix 3 pour 3 × 2 : reprises équilibrées')
verifier(ligneDeLaSerie({ ...choix, nombre: 1 }, 1, 0).nombre === 3, 'case cochée, une série : compteur = questions cochées')

/* 3. Plan réel ---------------------------------------------------------------------------------- */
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
// Démonstrations : il en faut 3 dans UN point (une par série). Depuis le redécoupage des « Équations et inéquations du
// second degré » en 13 points (17/12/2026), aucun de leurs points n'en a plus que 2 (l'ancien point « résoudre » en avait
// 4) : la ligne de démonstrations vient du point « orthogonalité » du « Calcul vectoriel » (3 démonstrations).
const chapitreDemos = findChapter('4e', 'calcul-vectoriel')!
const chapitres: ChapitreAvecSections[] = [chapitre, chapitreDemos].map((c) => ({ chapitreSlug: c.slug, chapterNumber: c.chapterNumber, title: c.title, sections: c.sections, formulaire: c.formulaire }))
const sectionDemos = chapitreDemos.sections.find((s) => s.id === 'orthogonalite')!
const demos = deriveQuestionsOuvertes(chapitreDemos.slug, sectionDemos)
const entete = (nombreSeries: number): EnTeteEvaluation => ({ date: '2026-12-02', titre: 'Test', niveauLabel: '4e', niveauNumero: 4, heuresSemaine: '4', calculatrice: 'interdite', nombreSeries, afficherTitresSection: false, mode: 'evaluation' })
const adaptateur67 = EVALUATION_ADAPTER_REGISTRY.gen67 as Adaptateur
const variantes67 = (adaptateur67.catalogueVariantes ?? []).filter((v) => !v.retiree).map((v) => v.id).slice(0, 3)
const ligneEx = (different: boolean): LigneSelection => ({
  chapitreSlug: chapitre.slug, sectionId: 'factoriser-ecrire', processus: 2, type: 'exercice', cle: 'gen67', nombre: 3, points: 4,
  parVariante: Object.fromEntries(variantes67.map((v) => [v, 1])), pointsParVariante: Object.fromEntries(variantes67.map((v) => [v, 4])),
  ...(different ? { differentParSerie: true } : {}),
})
const ligneDemo = (different: boolean): LigneSelection => ({
  chapitreSlug: chapitreDemos.slug, sectionId: sectionDemos.id, processus: 1, type: 'demonstration', nombre: different ? 1 : 3, points: 3,
  choix: demos.slice(0, 3).map((q) => q.id!), pointsParChoix: Object.fromEntries(demos.slice(0, 3).map((q) => [q.id!, 3])),
  ...(different ? { differentParSerie: true } : {}),
})
// Tirage au hasard (sans choix) : une ligne « Formule » d'une section qui en a au moins 3 (3 séries × 1). Depuis le
// redécoupage en 13 points (17/12/2026), aucun point de ce chapitre n'a plus 6 questions « Formule » : une par série.
const sectionFormules = chapitre.sections.find((s) => deriveQuestionsFormules(chapitre, s.id).length >= 3)!
const ligneDemoHasard = (different: boolean): LigneSelection => ({ chapitreSlug: chapitre.slug, sectionId: sectionFormules.id, processus: 1, type: 'formule', nombre: 1, points: 1, ...(different ? { differentParSerie: true } : {}) })

async function plan(lignes: LigneSelection[], series: number, graine: number): Promise<PlanDocument> {
  graineAleatoire(graine)
  const items = construireItemsPayload(entete(series), lignes, chapitres)
  return construirePlan('4e', entete(series), items, lignes, [chapitre.slug, chapitreDemos.slug])
}

const sansDate = (p: PlanDocument) => JSON.stringify({ ...p, creeLe: '' })
for (let graine = 1; graine <= 12; graine++) {
  const p = await plan([ligneDemo(true), ligneEx(true), ligneDemoHasard(true)], 3, graine)
  const exercicesParSerie = p.series.map((s) => s.elements.filter((e) => e.type === 'exercice').map((e) => (e.type === 'exercice' ? e.instances[0].varianteId : '')))
  verifier(egal(exercicesParSerie, variantes67.map((v) => [v])), `graine ${graine} : chaque série a SA variante (${JSON.stringify(exercicesParSerie)})`)
  const enonces = p.series.map((s) => s.elements.filter((e) => e.type === 'ouverte' && e.section?.numero === sectionDemos.number && e.processus === 1 && e.points === 3).map((e) => (e.type === 'ouverte' ? JSON.stringify(e.question.enonce) : '')))
  verifier(enonces.every((e) => e.length === 1) && new Set(enonces.flat()).size === 3, `graine ${graine} : une démonstration par série, aucune commune`)
  const hasard = p.series.map((s) => s.elements.filter((e) => e.type === 'ouverte' && e.section?.numero === sectionFormules.number && e.points === 1).map((e) => (e.type === 'ouverte' ? JSON.stringify(e.question.enonce) : '')))
  verifier(hasard.every((e) => e.length === 1) && new Set(hasard.flat()).size === 3, `graine ${graine} : tirage au hasard, aucune formule commune`)
  const points = p.series.map((s) => s.elements.reduce((t, e) => t + (e.type === 'exercice' ? e.instances[0].points : e.type === 'ouverte' ? e.points : 0), 0))
  verifier(new Set(points).size === 1, `graine ${graine} : mêmes points par série ${points}`)
  // `?code=` : chaque code rouvre exactement l'instance du plan (variante et graine).
  for (const c of codesDuPlan(p)) {
    const d = decoderCode(c.code)!
    const el = p.series.find((s) => s.lettre === c.serie)!.elements.find((e) => e.type === 'exercice' && e.instances[0].graine === d.graine)
    verifier(el && el.type === 'exercice' && indexVariante(adaptateur67, el.instances[0].varianteId) === d.varianteIndex, `code ${c.code} = instance du plan`)
    if (el && el.type === 'exercice') verifier(egal(adaptateur67.construireEnonce(tirerInstance(adaptateur67, el.instances[0].varianteId, el.instances[0].graine) as never), adaptateur67.construireEnonce(tirerInstance(adaptateur67, el.instances[0].varianteId, d.graine) as never)), 'énoncé rouvert identique')
  }
  // Même plan rejoué (même graine) : identique.
  const p2 = await plan([ligneDemo(true), ligneEx(true), ligneDemoHasard(true)], 3, graine)
  verifier(sansDate(p) === sansDate(p2), `graine ${graine} : plan reproductible`)
  // Case absente : comportement d'avant (mêmes questions partout, toutes les variantes dans chaque série).
  const avant = await plan([ligneDemo(false), ligneEx(false)], 3, graine)
  verifier(avant.series.every((s) => s.elements.filter((e) => e.type === 'exercice').length === 3), `graine ${graine} : case décochée → 3 exercices par série`)
  verifier(avant.series.every((s) => s.elements.filter((e) => e.type === 'ouverte').length === 3), `graine ${graine} : case décochée → les 3 démonstrations dans chaque série`)
}
// Deux variantes pour trois séries : la série C reprend la variante de A (et sa structure).
{
  const l = { ...ligneEx(true), parVariante: { [variantes67[0]]: 2, [variantes67[1]]: 2 } }
  const p = await plan([l], 3, 7)
  const v = p.series.map((s) => s.elements.map((e) => (e.type === 'exercice' ? e.instances[0].varianteId : '')))
  verifier(egal(v, [[variantes67[0], variantes67[0]], [variantes67[1], variantes67[1]], [variantes67[0], variantes67[0]]]), `2 variantes × 2 pour 3 séries : ${JSON.stringify(v)}`)
}
// Groupe à verdict (gen1) + variante à part : réparties, le verdict reste tiré dans le paquet.
{
  const ad = EVALUATION_ADAPTER_REGISTRY.gen1 as Adaptateur
  const groupe = ad.groupesVerdict![0]
  const autre = (ad.catalogueVariantes ?? []).find((v) => !groupe.variantes.includes(v.id) && !v.retiree)!.id
  const l: LigneSelection = { chapitreSlug: chapitre.slug, sectionId: 'formule-discriminant', processus: 2, type: 'exercice', cle: 'gen1', nombre: 2, points: 4, parVariante: { [groupe.id]: 1, [autre]: 1 }, differentParSerie: true }
  const p = await plan([l], 2, 3)
  const v = p.series.map((s) => s.elements.map((e) => (e.type === 'exercice' ? e.instances[0].varianteId : '')))
  verifier(groupe.variantes.includes(v[0][0]) && v[1][0] === autre && v[0].length === 1, `groupe à verdict réparti : ${JSON.stringify(v)}`)
}

// Remédiation d'une évaluation « différent pour chaque série » : numérotation de la série A, aucun énoncé
// de l'évaluation repris (toutes séries), même variante que la question d'origine.
{
  const p = await plan([ligneDemo(true), ligneEx(true)], 3, 5)
  const questions = questionsRemediables(p)
  const exo = questions.find((q) => q.nature === 'exercice')
  verifier(!!exo, 'question d’exercice remédiable (série A)')
  if (exo) {
    const r = await construirePlanRemediation(p, [exo.numero], 3, false)
    const empreintes = new Set(p.series.flatMap((s) => s.elements.filter((e) => e.type === 'exercice').map((e) => (e.type === 'exercice' ? empreinteSection(e.generatorId, adaptateur67.construireEnonce(tirerInstance(adaptateur67, e.instances[0].varianteId, e.instances[0].graine) as never)) : ''))))
    const nouveaux = r.series[0].elements.filter((e) => e.type === 'exercice')
    const varianteA = p.series[0].elements.find((e) => e.type === 'exercice')
    verifier(nouveaux.length > 0 && nouveaux.every((e) => e.type === 'exercice' && !empreintes.has(empreinteSection(e.generatorId, adaptateur67.construireEnonce(tirerInstance(adaptateur67, e.instances[0].varianteId, e.instances[0].graine) as never)))), 'remédiation : aucun énoncé de l’évaluation (3 séries)')
    verifier(varianteA?.type === 'exercice' && nouveaux.every((e) => e.type === 'exercice' && e.instances[0].varianteId === varianteA.instances[0].varianteId), 'remédiation : variante de la série A')
  }
}

console.log(`${ok} contrôles réussis, ${echecs} échec(s)`)
if (echecs > 0) process.exit(1)
