// Documents papier RÉELS (exécuté DANS Chromium par `ch6-B-documents.mjs`) du chantier GÉNÉRATEURS B 6e (4h),
// « Analyse combinatoire » : 64gen76–79 et les vrai ⁄ faux du quiz 64gen80 — `construirePlan` → `genererDocumentsDepuisPlan` (pipeline du panneau). Pour chaque
// générateur : évaluation 2 séries (une question par variante ; aménagée, corrigé, grille), calculatrice interdite puis
// autorisée ; feuille d'exercices (une question par variante, aménagée). Le chapitre 4h vient du chantier COURS : ici, un
// chapitre minimal (ids de section provisoires) suffit au pipeline.
import { construireItemsPayload, type ChapitreAvecSections, type EnTeteEvaluation, type LigneSelection } from '../../src/lib/evaluationPayload'
import { codesDuPlan, construirePlan, genererDocumentsDepuisPlan } from '../../src/lib/evaluationLocal'
import { EVALUATION_ADAPTER_REGISTRY } from '../../src/lib/evaluationAdapterRegistry'
import { CATALOGUE_VARIANTES as THEMES_QUIZ_64 } from '../../src/entrainement/6e-4h/generateurs64/quizCombinatoire64/generateurs6e/quizCombinatoire'

const fichiers: { nom: string; ext: string; base64: string }[] = []
const journal: string[] = []
let ok = 0
let echecs = 0
const verifier = (c: unknown, m: string) => (c ? ok++ : (echecs++, journal.push('ÉCHEC : ' + m)))
const SLUG = 'analyse-combinatoire'
const GENS: [string, string, 2 | 3][] = [
  ['64gen76', 'reconnaitre-groupement', 3],
  ['64gen77', 'probabilites', 2],
  ['64gen78', 'triangle-pascal', 2],
  ['64gen79', 'probabilites', 3],
]
const SECTIONS = ['groupements', 'arrangements', 'permutations', 'permutations-repetitions', 'combinaisons', 'reconnaitre-groupement', 'probabilites', 'triangle-pascal']
const chapitre = {
  chapitreSlug: SLUG,
  chapterNumber: 6,
  title: 'Analyse combinatoire',
  sections: SECTIONS.map((id, i) => ({ id, number: i + 1, title: id, blocks: [] })),
} as unknown as ChapitreAvecSections
async function base64(b: Blob): Promise<string> {
  const o = new Uint8Array(await b.arrayBuffer())
  let s = ''
  for (let i = 0; i < o.length; i += 0x8000) s += String.fromCharCode(...o.subarray(i, i + 0x8000))
  return btoa(s)
}
async function generer() {
  let nDocs = 0
  const lignesDe = (id: string, section: string, processus: 2 | 3): LigneSelection[] => {
    if (id === 'quiz') {
      return [{ chapitreSlug: SLUG, sectionId: 'combinaisons', processus: 1, type: 'vraiFaux', cle: 'combinaisons', nombre: 4, points: 4 } as LigneSelection, { chapitreSlug: SLUG, sectionId: 'triangle-pascal', processus: 1, type: 'vraiFaux', cle: 'pascal', nombre: 3, points: 3 } as LigneSelection, { chapitreSlug: SLUG, sectionId: 'probabilites', processus: 1, type: 'vraiFaux', cle: 'proba', nombre: 3, points: 3 } as LigneSelection]
    }
    const ad = EVALUATION_ADAPTER_REGISTRY[id] as unknown as { catalogueVariantes: { id: string }[] }
    verifier(ad, `${id} : adaptateur au registre`)
    const variantes = ad.catalogueVariantes.map((v) => v.id)
    return [{ chapitreSlug: SLUG, sectionId: section, processus, type: 'exercice', cle: id, nombre: variantes.length, points: 4, parVariante: Object.fromEntries(variantes.map((v) => [v, 1])), pointsParVariante: Object.fromEntries(variantes.map((v) => [v, 4])) }]
  }
  for (const [id, section, processus] of [...GENS, ['quiz', '', 1 as 2] as [string, string, 2]]) {
    for (const [mode, calc] of [['evaluation', 'interdite'], ['evaluation', 'autorisee'], ['exercice', undefined]] as const) {
      if (id === 'quiz' && calc === 'autorisee') continue
      const entete: EnTeteEvaluation = { date: '2026-12-14', titre: `Vérification ${id}`, niveauLabel: '6e', niveauNumero: 6, heuresSemaine: '4', nombreSeries: mode === 'exercice' ? 1 : 2, afficherTitresSection: true, mode, versionAmenagee: true, ...(calc ? { calculatrice: calc } : {}) }
      const lignes = lignesDe(id, section, processus)
      const items = construireItemsPayload(entete, lignes, [chapitre])
      // 64gen78 (comme 6gen102 sans « parties ») : toutes ses variantes sont `calcul: 'exacte'` (« sans calculatrice ») —
      // une évaluation « calculatrice autorisée » les EXCLUT (règle du 24/11/2026) : aucun item attendu.
      if (id === '64gen78' && calc === 'autorisee') {
        verifier(items.length === 0, `${id} ${mode} autorisée : exclu (se fait sans calculatrice)`)
        continue
      }
      verifier(items.length > 0, `${id} ${mode} : items`)
      const plan = await construirePlan('6e-4h', entete, items, lignes, [SLUG])
      verifier(plan.series.length === entete.nombreSeries, `${id} ${mode} : séries`)
      const codes = codesDuPlan(plan)
      if (id !== 'quiz') verifier(codes.length > 0 && new Set(codes.map((c) => c.code)).size === codes.length, `${id} ${mode} : codes distincts (${codes.length})`)
      const docs = await genererDocumentsDepuisPlan(plan)
      for (const d of docs) {
        const nom = `${id}-${mode}${calc ? '-' + calc : ''}-${d.suffixe}`
        const ext = d.blob.type.includes('html') ? 'html' : 'docx'
        fichiers.push({ nom, ext, base64: await base64(d.blob) })
        nDocs++
        if (ext === 'html') {
          const html = await d.blob.text()
          const texte = html.replace(/<style[\s\S]*?<\/style>|<script[\s\S]*?<\/script>/g, '')
          verifier(!/NaN|undefined|\[object/.test(texte), `${nom} : NaN / undefined`)
          verifier(!/cours, point|Chapitre \d|hypergéom|binomial|Γ|étoiles et barres|binôme de Newton|terme indépendant|collier|pizza|6gen\d/i.test(texte), `${nom} : renvoi au chapitre 6e (6h) ⁄ matière hors manuel 4h`)
        }
      }
    }
  }
  journal.push(`${nDocs} documents ; ${ok} vérifications, ${echecs} échec(s) ; thèmes du quiz : ${THEMES_QUIZ_64.length}`)
  return { fichiers, journal, echecs }
}
;(window as unknown as { __genererDocs: typeof generer }).__genererDocs = generer
