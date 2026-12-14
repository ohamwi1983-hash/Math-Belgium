// Largeur de chaque formule $…$ du chapitre « Géométrie analytique de l'espace » (outil de vérification, non
// importé) : rendue par KaTeX dans la vraie page (iPhone 13, police du cours), liste celles qui dépassent SEUIL px (défaut 262 :
// la colonne la plus étroite d'un tiroir d'exemple à 390 px). Usage : node cours-largeur-formules.mjs <base> [seuil]
import { createServer } from 'vite'
import katex from 'katex'
import { devices } from 'playwright'
import { navigateur } from '../verif-projection/commun.mjs'
const [base, seuilTxt] = process.argv.slice(2)
const SEUIL = Number(seuilTxt || 262)
const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true, entries: [] } })
const { geometrieAnalytiqueEspace } = await vite.ssrLoadModule('/src/content/chapters/5e-6h/geometrie-analytique-espace.ts')
await vite.close()
const formules = []
const voir = (v, chemin) => {
  if (typeof v === 'string') { for (const m of v.matchAll(/\$([^$]+)\$/g)) formules.push([chemin, m[1]]); return }
  if (Array.isArray(v)) return v.forEach((x, i) => voir(x, `${chemin}[${i}]`))
  if (v && typeof v === 'object') { if (v.kind === 'planeSketch') return; for (const [k, x] of Object.entries(v)) if (typeof x !== 'function') voir(x, `${chemin}.${k}`) }
}
voir(geometrieAnalytiqueEspace.sections, 's')
voir(geometrieAnalytiqueEspace.intro, 'intro')
voir(geometrieAnalytiqueEspace.recap, 'recap')
voir(geometrieAnalytiqueEspace.formulaire, 'formulaire')
const html = formules.map(([, t]) => katex.renderToString(t, { throwOnError: false, output: 'html' }))
const nav = await navigateur()
const ctx = await nav.newContext({ ...devices['iPhone 13'] })
const page = await ctx.newPage()
await page.goto(base + '/5e-6h/geometrie-analytique-espace#equations-cartesiennes-droite', { waitUntil: 'networkidle' })
await page.waitForTimeout(1000)
const largeurs = await page.evaluate((html) => {
  const p = [...document.querySelectorAll('.math-inline')].find((e) => e.getBoundingClientRect().width > 0 && e.parentElement.tagName === 'P' && !e.closest('figure, table, .essentiel')).parentElement
  return html.map((h) => { const s = document.createElement('span'); s.className = 'math-inline'; s.style.overflow = 'visible'; s.style.maxWidth = 'none'; s.innerHTML = h; p.appendChild(s); const w = s.querySelector('.katex').getBoundingClientRect().width; s.remove(); return Math.round(w) })
}, html)
await nav.close()
const trop = formules.map((f, i) => [largeurs[i], ...f]).filter(([w]) => w > SEUIL).sort((a, b) => a[1].localeCompare(b[1]))
console.log(formules.length, 'formules ;', trop.length, 'de plus de', SEUIL, 'px')
for (const [w, c, t] of trop) console.log(w, c, '|', t)
