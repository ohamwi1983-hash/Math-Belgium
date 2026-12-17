/*
 * Tests purs du mode « Énoncé complet » (17/12/2026) : `node scripts/verif-enonce-complet/lancer.mjs purs`.
 * 1. Lecture des réponses (formules attendues, saisies de l'élève, verdicts).
 * 2. Pour CHAQUE générateur qui a un adaptateur papier : 3 instances tirées comme en ligne (sans cas particulier
 *    facultatif), énoncé et résolution construits SANS erreur, formules KaTeX valides (énoncé, étapes, lignes, calculs),
 *    réponse vérifiable cohérente (l'exemple du champ n'est jamais juste, la valeur attendue écrite en décimal l'est).
 *    Les échecs sont COMPTÉS (identifiant seulement), jamais montrés à l'élève.
 */
import katex from 'katex'
import { readFileSync } from 'node:fs'
import { EVALUATION_ADAPTER_REGISTRY } from '../../src/lib/evaluationAdapterRegistry'
import { ENTRAINEMENT_REGISTRY } from '../../src/entrainement/registry'
import { exerciceComplet, lireNombreSaisi, nombreDePas, reponseVerifiable, tirerInstance, valeurLatex, variantesProposees, verifierReponse } from '../../src/lib/enonceComplet'
import type { FragmentConsigne } from '../../src/entrainement/export/genererFeuilleExercices'

let ok = 0
const echecs: string[] = []
function verifier(cond: unknown, quoi: string) {
  if (cond) ok++
  else {
    echecs.push(quoi)
    if (echecs.length < 40) console.log(`  ✗ ${quoi}`)
  }
}
const L = (v: string): FragmentConsigne => ({ type: 'latex', valeur: v })
const T = (v: string): FragmentConsigne => ({ type: 'texte', valeur: v })

// ---------------------------------------------------------------- 1. lecture
verifier(valeurLatex('-\\dfrac{7}{2}') === -3.5, 'fraction négative')
verifier(valeurLatex('1\\,560') === 1560, 'milliers')
verifier(valeurLatex('0{,}75') === 0.75, 'virgule')
verifier(Math.abs((valeurLatex('2\\sqrt{3}') ?? 0) - 2 * Math.sqrt(3)) < 1e-12, '2√3')
verifier(Math.abs((valeurLatex('\\dfrac{3\\pi}{4}') ?? 0) - (3 * Math.PI) / 4) < 1e-12, '3π/4')
verifier(Math.abs((valeurLatex('\\sqrt{\\dfrac{100}{3}}') ?? 0) - Math.sqrt(100 / 3)) < 1e-12, 'racine de fraction')
verifier(valeurLatex('x^2+1') === null, 'expression littérale refusée')
verifier(valeurLatex('12\\text{ cm}') === null, 'unité refusée')
verifier(reponseVerifiable([L('f\'(-2)=1')])?.valeurs[0] === 1, 'f′(−2) = 1')
verifier(reponseVerifiable([L('{N=1560}')])?.valeurs[0] === 1560, '{N=1560}')
verifier(reponseVerifiable([L('|A|=56-28=28')]) === null || reponseVerifiable([L('|A|=56-28=28')])?.valeurs[0] === 28, 'chaîne : dernière valeur ou rien')
verifier(reponseVerifiable([L('a=0{,}75'), T('.')])?.valeurs[0] === 0.75, 'point final permis')
verifier(reponseVerifiable([L('P\\approx 0{,}23')]) === null, '≈ refusé')
verifier(reponseVerifiable([L('L\\approx 32{,}26')]) === null, 'arrondi refusé')
verifier(reponseVerifiable([L('x_1=1'), T(' et '), L('x_2=\\dfrac{9}{2}'), T(' : deux racines positives.')]) === null, 'texte en plus refusé')
const deux = reponseVerifiable([L('x_1=1'), T(' et '), L('x_2=\\dfrac{9}{2}')])
verifier(deux?.ordreLibre && deux.valeurs.length === 2, 'deux solutions')
verifier(reponseVerifiable([L('a=2'), T(' et '), L('b=2')]) === null, 'deux grandeurs refusées')
const ens = reponseVerifiable([L('S=\\{-2\\,;\\,3\\}')])
verifier(ens?.valeurs.join() === '-2,3', 'ensemble')
verifier(reponseVerifiable([L('S = ]-\\infty \\,;\\, -5]')]) === null, 'intervalle refusé')
verifier(reponseVerifiable([T('À l’aller, il roulait à 12 km/h.')]) === null, 'phrase refusée')
verifier(lireNombreSaisi('−3,5') === -3.5 && lireNombreSaisi('7/2') === 3.5 && lireNombreSaisi('x = 4') === 4, 'saisies simples')
verifier(Math.abs((lireNombreSaisi('2√3') ?? 0) - 2 * Math.sqrt(3)) < 1e-12 && Math.abs((lireNombreSaisi('2sqrt(3)') ?? 0) - 2 * Math.sqrt(3)) < 1e-12, 'racines tapées')
verifier(Math.abs((lireNombreSaisi('3pi/4') ?? 0) - (3 * Math.PI) / 4) < 1e-12 && Math.abs((lireNombreSaisi('3π/4') ?? 0) - (3 * Math.PI) / 4) < 1e-12, 'π tapé')
verifier(lireNombreSaisi('1 560') === 1560 && lireNombreSaisi('abc') === null, 'milliers, illisible')
verifier(verifierReponse('9/2 et 1', deux!).statut === 'juste', 'ordre libre')
verifier(verifierReponse('1 ; 4,5', deux!).statut === 'juste', 'décimal exact juste')
verifier(verifierReponse('1', deux!).statut === 'faux', 'une seule valeur : faux')
verifier(verifierReponse('1 et 4', deux!).statut === 'faux', 'valeur fausse')
verifier(verifierReponse('1 et x', deux!).statut === 'illisible', 'illisible')
const rac = reponseVerifiable([L('d=\\sqrt{17}')])!
verifier(verifierReponse('√17', rac).statut === 'juste' && verifierReponse('sqrt(17)', rac).statut === 'juste', 'racine juste')
verifier(verifierReponse('4,12', rac).statut === 'approchee', 'valeur approchée dite')
verifier(verifierReponse('5', rac).statut === 'faux', 'racine fausse')
verifier(verifierReponse(rac.exemple, rac).statut !== 'juste', 'exemple jamais juste')
const cm = reponseVerifiable([L('h=36\\text{ cm}')])!
verifier(cm?.unite === 'cm' && verifierReponse('36', cm).statut === 'juste' && verifierReponse('36 cm', cm).statut === 'juste' && verifierReponse('36 m', cm).statut === 'illisible', 'unité facultative')
const deg = reponseVerifiable([L('\\alpha = 35^\\circ')])!
verifier(deg?.unite === '°' && verifierReponse('35°', deg).statut === 'juste', 'degrés')
verifier(reponseVerifiable([T('Hauteur : '), L('36\\text{ cm}')])?.valeurs[0] === 36, 'étiquette en tête')
verifier(reponseVerifiable([T('Non : '), L('3')]) === null, 'verdict en tête refusé')
verifier(reponseVerifiable([L('x = 3 \\text{ ou } x = 5')]) === null, '« ou » en texte : refusé (pas une unité)')
verifier(valeurLatex('\\left(-\\dfrac{1}{2}\\right)') === -0.5, '\\left n’est pas \\le')

// ---------------------------------------------------------------- 2. tous les générateurs
function katexOk(latex: string): boolean {
  try {
    katex.renderToString(latex, { throwOnError: true, displayMode: false, strict: 'ignore' })
    return true
  } catch {
    return false
  }
}
function formulesOk(fr: FragmentConsigne[] | null | undefined): boolean {
  return (fr ?? []).every((f) => f.type !== 'latex' || katexOk(f.valeur))
}
const ids = Object.keys(EVALUATION_ADAPTER_REGISTRY)
const avecPage = new Set(Object.keys(ENTRAINEMENT_REGISTRY))
let instances = 0
let echecsGen = 0
const generateursEnEchec = new Set<string>()
let verifiables = 0
let verifiablesGen = new Set<string>()
let pasTotal = 0
let katexFaux = 0
const t0 = Date.now()
for (const id of ids) {
  const a = EVALUATION_ADAPTER_REGISTRY[id]
  const variantes = variantesProposees(a)
  for (let k = 0; k < 3; k++) {
    instances++
    try {
      // une instance libre, puis deux variantes au hasard quand le générateur en a
      const v = k > 0 && variantes.length > 0 ? variantes[Math.floor(Math.random() * variantes.length)].id : null
      const inst = tirerInstance(id, a, v)
      const ex = exerciceComplet(a, inst)
      const pas = nombreDePas(ex)
      const enonceVide = !(ex.enonce.enteteFragments?.length || ex.enonce.enteteHtml || ex.enonce.questions.length)
      if (enonceVide || pas === 0) throw new Error(enonceVide ? 'énoncé vide' : 'résolution vide')
      pasTotal += pas
      const toutesFormules = [ex.enonce.enteteFragments, ...ex.enonce.questions.map((q) => q.consigne), ...ex.etapes.map((e) => e.consigne), ...ex.etapes.flatMap((e) => e.lignes.map((l) => l.fragments))]
      const calculs = ex.etapes.flatMap((e) => e.lignes.flatMap((l) => (l.calcul ?? []).map((c) => c.latex)))
      if (!toutesFormules.every(formulesOk) || !calculs.every(katexOk)) katexFaux++
      if (ex.reponse) {
        verifiables++
        verifiablesGen.add(id)
        const r = ex.reponse
        const juste = r.valeurs.map((x) => String(Number(x.toPrecision(15))).replace('.', ',')).join(' et ')
        if (verifierReponse(r.exemple, r).statut === 'juste') throw new Error(`exemple juste ${r.exemple}`)
        if (verifierReponse(juste, r).statut !== 'juste') throw new Error(`valeur attendue jugée fausse ${juste}`)
      }
    } catch (e) {
      echecsGen++
      generateursEnEchec.add(id)
      if (generateursEnEchec.size <= 15) console.log(`  · ${id} : ${String((e as Error)?.message ?? e).slice(0, 120)}`)
    }
  }
}
const sansPage = ids.filter((id) => !avecPage.has(id))
console.log(`\nGénérateurs avec adaptateur : ${ids.length} (dont ${sansPage.length} sans page de générateur : ${sansPage.slice(0, 12).join(', ')}${sansPage.length > 12 ? '…' : ''})`)
console.log(`Instances : ${instances}, en échec : ${echecsGen} (${generateursEnEchec.size} générateurs : ${[...generateursEnEchec].join(', ')})`)
console.log(`Formules KaTeX invalides : ${katexFaux} instances`)
console.log(`Réponse vérifiable : ${verifiables} instances sur ${instances} (${verifiablesGen.size} générateurs)`)
console.log(`Pas de projection en moyenne : ${(pasTotal / Math.max(1, instances - echecsGen)).toFixed(1)} — ${((Date.now() - t0) / 1000).toFixed(1)} s`)
const pages = Object.keys(ENTRAINEMENT_REGISTRY)
const sansAdaptateur = pages.filter((id) => !EVALUATION_ADAPTER_REGISTRY[id])
console.log(`Pages de générateur sans adaptateur (${sansAdaptateur.length}) : ${sansAdaptateur.join(', ')}`)
verifier(echecsGen === 0, `${echecsGen} instances en échec`)
// Liste posée au build par `vite.config.ts` (`__GENERATEURS_ENONCE_COMPLET__`, même lecture du source) = clés du registre.
const source = readFileSync('src/lib/evaluationAdapterRegistry.ts', 'utf8')
const lus = new Set<string>()
for (const m of source.matchAll(/^\s+'?([0-9a-z]*gen\d+)'?\s*:/gm)) lus.add(m[1])
for (const m of source.matchAll(/REGISTRY_[0-9A-Z]+\['([0-9a-z]*gen\d+)'\]\s*=/g)) lus.add(m[1])
verifier(lus.size === ids.length && ids.every((id) => lus.has(id)), `liste du build (${lus.size}) = registre (${ids.length})`)
console.log(`\n${ok} vérifications réussies, ${echecs.length} échec(s)`)
if (echecs.length) process.exit(1)
