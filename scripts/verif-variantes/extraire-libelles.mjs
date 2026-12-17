/*
 * Relevé des libellés RÉELS du choix du type d'exercice de chaque générateur (17/12/2026) — NON importé par l'application.
 *
 * Usage : node scripts/verif-variantes/extraire-libelles.mjs --dist <build> --sortie <fichier.json>   (PORT_VERIF, défaut 5671)
 *
 * Ouvre chaque générateur du registre sur un build servi en local et lit les options passées au sélecteur : dans un build
 * d'AVANT le 17/12/2026, le `<select>` (`#selecteur-variante-select`) ; depuis, l'attribut `data-variantes` que le
 * composant `ChoixTypeExercice` pose (JSON `[id, libellé]`, rien d'autre). Écrit `[{ id, chantier, titre, options }]` —
 * données d'entrée de `tester-facettes.mjs` et de la liste des noms à réécrire.
 */
import { writeFileSync } from 'node:fs'
import { chromium } from 'playwright'
import { createServer } from 'vite'
import { demarrerServeur } from '../verif-espace/serveur.mjs'

const args = process.argv.slice(2)
const option = (n) => (args.includes(n) ? args[args.indexOf(n) + 1] : null)
const DIST = option('--dist')
const SORTIE = option('--sortie')
if (!DIST || !SORTIE) {
  console.error('Usage : --dist <build> --sortie <fichier.json>')
  process.exit(1)
}
const PORT = Number(process.env.PORT_VERIF) || 5671

const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true, entries: [] } })
const { ENTRAINEMENT_REGISTRY } = await vite.ssrLoadModule('/src/entrainement/registry.ts')
await vite.close()
const entrees = Object.entries(ENTRAINEMENT_REGISTRY).map(([id, e]) => ({ id, chantier: e.chantier }))

const serveur = await demarrerServeur(DIST, PORT)
let navigateur
try {
  navigateur = await chromium.launch()
} catch {
  const { default: c } = await import('@sparticuz/chromium')
  navigateur = await chromium.launch({ executablePath: await c.executablePath(), args: c.args.filter((a) => a !== '--single-process'), headless: true })
}
const ctx = await navigateur.newContext({ viewport: { width: 1280, height: 800 }, serviceWorkers: 'block' })
const resultats = []
const file = [...entrees]
async function ouvrier() {
  const page = await ctx.newPage()
  for (;;) {
    const e = file.shift()
    if (!e) break
    try {
      await page.goto(`http://localhost:${PORT}/entrainement/${e.chantier}/${e.id}`, { waitUntil: 'load' })
      await page.waitForSelector('.entrainement .app-title, .entrainement h1, .entrainement h2', { timeout: 15000 }).catch(() => {})
      await page.waitForTimeout(400)
      const lu = await page.evaluate(() => {
        const titre = (document.querySelector('.entrainement .app-title, .entrainement h1')?.textContent ?? '').trim()
        const blocs = [...document.querySelectorAll('[data-variantes]')]
        if (blocs.length) return { titre, options: blocs.map((b) => JSON.parse(b.getAttribute('data-variantes') || '[]').map(([id, label]) => ({ id, label }))) }
        const selects = [...document.querySelectorAll('select#selecteur-variante-select')]
        return { titre, options: selects.map((s) => [...s.options].map((o) => ({ id: o.value, label: o.textContent.trim() }))) }
      })
      resultats.push({ ...e, titre: lu.titre, selecteurs: lu.options.length, options: lu.options[0] ?? [] })
    } catch (err) {
      resultats.push({ ...e, erreur: String(err).slice(0, 200), selecteurs: 0, options: [] })
    }
  }
  await page.close()
}
await Promise.all([ouvrier(), ouvrier(), ouvrier(), ouvrier()])
await navigateur.close()
serveur.close()
const ordre = new Map(entrees.map((e, i) => [e.id, i]))
resultats.sort((a, b) => ordre.get(a.id) - ordre.get(b.id))
writeFileSync(SORTIE, JSON.stringify(resultats, null, 1))
const avec = resultats.filter((r) => r.options.length > 0)
console.log(`${resultats.length} générateurs ouverts, ${avec.length} avec un choix du type, ${avec.reduce((t, r) => t + r.options.length, 0)} libellés ; erreurs : ${resultats.filter((r) => r.erreur).length} ; plusieurs sélecteurs : ${resultats.filter((r) => r.selecteurs > 1).map((r) => r.id).join(', ') || 'aucun'}`)
