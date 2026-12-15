/*
 * Documents papier RÉELS des générateurs 64gen83–64gen89 (6e (4h), « Variables aléatoires et lois de probabilités », GÉNÉRATEURS A
 * du chapitre 7, 15/12/2026 ; adaptée de `ch6-A-documents.mjs`) : le
 * pipeline du panneau (`construirePlan` → `genererDocumentsDepuisPlan`, chargés par le serveur Vite en SSR) produit, pour
 * chaque générateur et TOUTES ses variantes, une évaluation (2 séries, calculatrice interdite, version aménagée : copie,
 * corrigé, grille, aménagée) et une feuille d'exercices ; chaque HTML est ouvert par Playwright à 680, 820 et 1 280 px.
 * Contrôles : 0 débordement horizontal, 0 formule ou figure qui dépasse sa colonne, 0 `.katex-error`, 0 « NaN ».
 * Contrôle en plus : aucun mot interdit du chapitre (« hypergéométrique », « Bayes », « König »…) dans un document.
 * Le chapitre n'étant pas encore dans `chaptersIndex.ts` (chantier COURS), lancer avec le chapitre FACTICE temporaire.
 * Usage : node scripts/verif-6e4h/ch7-A-documents.mjs [dossier de sortie]
 */
import { mkdirSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { createServer } from 'vite'
import { navigateur } from '../verif-projection/commun.mjs'

const SORTIE = process.argv[2] ?? '/tmp/docs-6e4h-ch7-A'
mkdirSync(SORTIE, { recursive: true })
const GENS = { '64gen83': 5, '64gen84': 1, '64gen85': 8, '64gen86': 2, '64gen87': 2, '64gen88': 2, '64gen89': 1 }
/** Variantes retirées (gardées au catalogue de 6gen50 pour les `?code=`, jamais proposées). */
const RETIREES = ['B_exactement', 'B_auMoins', 'B_auPlus', 'B_aucun', 'B_tous']

// Serveur Vite de contrôle (polices KaTeX servies : `fs.strict: false`, node_modules est un lien) ; le pipeline tourne DANS
// le navigateur (il lit les feuilles de style KaTeX du document).
const PORT = Number(process.env.PORT_VERIF) || 4217
// REUTILISER=1 : contrôle seul des documents déjà écrits dans le dossier de sortie.
const REUTILISER = !!process.env.REUTILISER
const vite = REUTILISER ? null : await createServer({ server: { port: PORT, strictPort: true, fs: { strict: false }, hmr: false }, logLevel: 'error' })
await vite?.listen()
const b = await navigateur()
const pg = await b.newPage()
const fichiers = REUTILISER ? readdirSync(SORTIE).filter((f) => f.endsWith('.html')).map((f) => join(SORTIE, f)) : []
pg.on('pageerror', (e) => console.log('! erreur page', String(e).slice(0, 200)))
if (!REUTILISER) await pg.goto(`http://localhost:${PORT}/`, { waitUntil: 'load' })
if (!REUTILISER) await pg.waitForTimeout(1500)
for (const [id, nv] of REUTILISER ? [] : Object.entries(GENS)) {
  const docs = await pg.evaluate(
    async ({ id, nv }) => {
      await import('/node_modules/katex/dist/katex.min.css')
      const L = await import('/src/lib/evaluationLocal.ts')
      const R = await import('/src/lib/evaluationAdapterRegistry.ts')
      const adapt = R.EVALUATION_ADAPTER_REGISTRY[id]
      const variantes = adapt.catalogueVariantes.filter((c) => !c.retiree).map((c) => c.id)
      const sortie = { avertissements: [], docs: [] }
      if (adapt.catalogueVariantes.length !== nv) sortie.avertissements.push(`${id} : ${variantes.length} variantes`)
      const item = { processus: 2, titreSection: 'Variables aléatoires et lois de probabilités', points: 4 * variantes.length, exercice: { generatorId: id, parVariante: variantes.map((v) => ({ varianteId: v, nombre: 1, points: 4 })) } }
      const ligne = { chapitreSlug: 'lois-probabilite', sectionId: 'x', processus: 2, type: 'exercice', cle: id, nombre: variantes.length, points: 4 }
      for (const mode of ['evaluation', 'exercice']) {
        const entete = { date: '2026-12-15', titre: `Vérification ${id}`, niveauLabel: '6e (4h)', niveauNumero: 6, heuresSemaine: '4', nombreSeries: mode === 'evaluation' ? 2 : 1, afficherTitresSection: true, mode, versionAmenagee: true, afficherDuree: true, ...(mode === 'evaluation' ? { calculatrice: 'interdite', numero: '1' } : {}) }
        const plan = await L.construirePlan('6e-4h', entete, [item], [ligne], ['lois-probabilite'])
        for (const d of await L.genererDocumentsDepuisPlan(plan)) sortie.docs.push({ nom: `${id}-${mode}-${d.suffixe}.html`, html: await d.blob.text() })
        if (mode === 'evaluation')
          for (const type of ['copie', 'corrige', 'grille']) {
            try {
              const blob = await L.genererDocxDepuisPlan(plan, 'A', type)
              if (!blob || blob.size < 1000) sortie.avertissements.push(`${id} Word ${type} vide`)
              else sortie.docs.push({ nom: `${id}-word-${type}.docx`, taille: blob.size })
            } catch (e) {
              sortie.avertissements.push(`${id} Word ${type} : ${String(e).slice(0, 160)}`)
            }
          }
      }
      return sortie
    },
    { id, nv },
  )
  for (const a of docs.avertissements) console.log('! ' + a)
  for (const d of docs.docs) {
    if (!d.html) continue
    const f = join(SORTIE, d.nom)
    writeFileSync(f, d.html)
    fichiers.push(f)
  }
  console.log(`${id} : ${docs.docs.length} documents`)
}
await pg.close()
await vite?.close()

const defauts = []
for (const largeur of [680, 820, 1280]) {
  const page = await b.newPage({ viewport: { width: largeur, height: 1000 } })
  for (const f of fichiers) {
    await page.goto(`file://${f}`)
    await page.waitForTimeout(60)
    // Les documents ont la largeur d'une feuille A4 (body 21 cm) : on contrôle que rien ne dépasse le corps de la
    // page ni le bloc qui le contient (une question, une cellule, une colonne).
    const r = await page.evaluate(() => {
      const corps = document.body.getBoundingClientRect()
      const pad = parseFloat(getComputedStyle(document.body).paddingRight) || 0
      const limite = corps.right - pad + 2
      const deborde = []
      for (const el of document.querySelectorAll('.katex, svg, table, img')) {
        const box = el.getBoundingClientRect()
        if (box.width === 0 || el.closest('svg') !== el && el.closest('svg')) continue
        let p = el.parentElement
        while (p && getComputedStyle(p).display.startsWith('inline')) p = p.parentElement
        const pb = p?.getBoundingClientRect()
        const coupe = p && ['hidden', 'clip'].includes(getComputedStyle(p).overflowX)
        if (box.right > limite || (pb && !coupe && box.right > pb.right + 2)) deborde.push(`${el.tagName}.${el.className?.baseVal ?? el.className} ${(el.textContent ?? '').slice(0, 40)} (${Math.round(box.right)} > ${Math.round(Math.min(limite, pb?.right ?? 1e9))})`)
      }
      return { sw: document.documentElement.scrollWidth, w: Math.max(innerWidth, Math.round(corps.right)), katex: document.querySelectorAll('.katex-error').length, nan: /\bNaN\b|\bundefined\b|\[object/.test(document.body.innerText) || /hyperg[ée]om|Bayes|correction de continuit|Tchebychev|K[öo]nig|Poisson|risqu[ée]|\(cours, point|Chapitre \d/i.test(document.body.innerText), deborde: deborde.slice(0, 3) }
    })
    if (r.sw > r.w + 1 || r.katex || r.nan || r.deborde.length) defauts.push(`${largeur}px ${f.split('/').pop()} ${JSON.stringify(r)}`)
  }
  await page.close()
}
await b.close()
console.log(`${fichiers.length} documents HTML × 3 largeurs ; ${defauts.length} défaut(s)`)
for (const d of defauts.slice(0, 40)) console.log(' - ' + d)
process.exit(defauts.length ? 1 : 0)
