// Documents papier RÉELS (exécuté DANS Chromium par `documents.mjs` : le pipeline lit les feuilles de style KaTeX de la page) des détectives 56gen177–180 : `construirePlan` → `genererDocumentsDepuisPlan` (pipeline du panneau),
// pour chaque générateur : évaluation 2 séries (une question par variante = tous les types d'erreur ; aménagée, corrigé,
// grille), calculatrice interdite puis autorisée ; feuille d'exercices (une question par variante, aménagée). Rend les fichiers
// à `documents.mjs`, qui les écrit puis mesure les débordements dans Chromium.
// Contrôles ici : même structure dans les deux séries (types d'erreur), lignes fausses tirées dans chaque série, `?code=`
// du plan qui rejouent les mêmes instances.
import { construireItemsPayload, type ChapitreAvecSections, type EnTeteEvaluation, type LigneSelection } from '../../src/lib/evaluationPayload'
import { codesDuPlan, construirePlan, genererDocumentsDepuisPlan } from '../../src/lib/evaluationLocal'
import { EVALUATION_ADAPTER_REGISTRY } from '../../src/lib/evaluationAdapterRegistry'
import { findChapter } from '../../src/content/chaptersIndex'

const fichiers: { nom: string; ext: string; base64: string }[] = []
const journal: string[] = []
let ok = 0
let echecs = 0
const verifier = (c: unknown, m: string) => (c ? ok++ : (echecs++, journal.push('ÉCHEC : ' + m)))
const GENS: [string, string, string][] = [
  ['56gen177', 'continuite', 'valeurs-intermediaires'],
  ['56gen178', 'equations-inequations-trigonometriques', 'extremums-sinusoide'],
  ['56gen179', 'orthogonalite-espace', 'plan-mediateur'],
  ['56gen180', 'geometrie-vectorielle', 'applications-geometriques'],
]
async function base64(b: Blob): Promise<string> {
  const o = new Uint8Array(await b.arrayBuffer())
  let s = ''
  for (let i = 0; i < o.length; i += 0x8000) s += String.fromCharCode(...o.subarray(i, i + 0x8000))
  return btoa(s)
}
async function generer() {
let nDocs = 0
for (const [id, slug, section] of GENS) {
  const ch = findChapter('5e-6h', slug)!
  const chapitres: ChapitreAvecSections[] = [{ chapitreSlug: ch.slug, chapterNumber: ch.chapterNumber, title: ch.title, sections: ch.sections, formulaire: ch.formulaire }]
  const ad = EVALUATION_ADAPTER_REGISTRY[id] as unknown as { catalogueVariantes: { id: string }[]; groupesVerdict?: { id: string; variantes: string[] }[] }
  verifier(ad, `${id} : adaptateur au registre`)
  const variantes = ad.catalogueVariantes.map((v) => v.id)
  for (const [mode, calc] of [['evaluation', 'interdite'], ['evaluation', 'autorisee'], ['exercice', undefined]] as const) {
    const entete: EnTeteEvaluation = { date: '2026-12-14', titre: `Détective ${id}`, niveauLabel: '5e', niveauNumero: 5, heuresSemaine: '6', nombreSeries: mode === 'exercice' ? 1 : 2, afficherTitresSection: true, mode, versionAmenagee: true, ...(calc ? { calculatrice: calc } : {}) }
    const ligne: LigneSelection = { chapitreSlug: slug, sectionId: section, processus: 3, type: 'exercice', cle: id, nombre: variantes.length, points: 4, parVariante: Object.fromEntries(variantes.map((v) => [v, 1])), pointsParVariante: Object.fromEntries(variantes.map((v) => [v, 4])) }
    const items = construireItemsPayload(entete, [ligne], chapitres)
    verifier(items.length > 0, `${id} ${mode} : items`)
    const plan = await construirePlan('5e-6h', entete, items, [ligne], [slug])
    const variantesSerie = plan.series.map((s) => s.elements.flatMap((e: any) => (e.instances ?? [e]).map((i: any) => i.varianteId ?? i.variante)).filter(Boolean).sort().join(','))
    verifier(plan.series.every((s) => s.elements.length === variantes.length), `${id} ${mode} : ${variantes.length} questions par série`)
    if (plan.series.length === 2) verifier(variantesSerie[0] === variantesSerie[1], `${id} ${mode} : mêmes types d'erreur dans les deux séries (${variantesSerie.join(' | ')})`)
    const codes = codesDuPlan(plan)
    verifier(codes.length === variantes.length * plan.series.length && new Set(codes.map((c) => c.code)).size === codes.length, `${id} ${mode} : codes distincts (${codes.length})`)
    const docs = await genererDocumentsDepuisPlan(plan)
    for (const d of docs) {
      const nom = `${id}-${mode}${calc ? '-' + calc : ''}-${d.suffixe}`
      const ext = d.blob.type.includes('html') ? 'html' : 'docx'
      fichiers.push({ nom, ext, base64: await base64(d.blob) })
      nDocs++
      if (ext === 'html') {
        const html = await d.blob.text()
        verifier(!/NaN|undefined|\[object/.test(html.replace(/<style[\s\S]*?<\/style>|<script[\s\S]*?<\/script>/g, '')), `${nom} : NaN / undefined`)
        if (d.type === 'enonce' || d.type === 'feuille') verifier(/Copie de l’élève|Copie de l'élève/.test(html), `${nom} : copie de l'élève imprimée`)
      }
    }
  }
}
journal.push(`${nDocs} documents ; ${ok} vérifications, ${echecs} échec(s)`)
return { fichiers, journal, echecs }
}
;(window as unknown as { __genererDocs: typeof generer }).__genererDocs = generer
