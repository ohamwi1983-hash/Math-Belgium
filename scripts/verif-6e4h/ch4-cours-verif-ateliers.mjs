// Chapitre 6e (4h) « Géométrie analytique de l'espace » (chantier COURS du chapitre 4, 14/12/2026 ; outil de vérification,
// non importé) : chaque atelier ouvert un à un (bouton « Ouvrir l'atelier » du point), à 390 px et 1 280 px, clair et
// sombre. Contrôles : Web Component monté (Shadow DOM non vide), aucun « NaN » ⁄ « undefined » ⁄ « Infinity » ⁄ « $ »
// dans son texte, défilement horizontal nul, aucune erreur console. Captures panneau ouvert (c'est l'atelier qu'on montre).
// Usage : node scripts/verif-6e4h/ch4-cours-verif-ateliers.mjs <base> [dossier des captures]
import { mkdirSync } from 'node:fs'
import { devices } from 'playwright'
import { navigateur } from '../verif-projection/commun.mjs'

const RACINE = process.argv[2] || 'http://localhost:4173'
const CAP = process.argv[3] ?? null
if (CAP) mkdirSync(CAP, { recursive: true })
const BASE = RACINE + '/6e-4h/analytique-espace'
const POINTS = { 'equations-droite': 1, 'traces-plan': 1, 'trois-plans': 1, 'interpretation-solutions': 1 }
const filtre = (t) => !/compute-pressure|ERR_TUNNEL|ERR_NAME_NOT_RESOLVED|youtube|ytimg/i.test(t)
const browser = await navigateur()
let problemes = 0, ouverts = 0
for (const [nom, opts] of [
  ['390', { ...devices['iPhone 13'], deviceScaleFactor: 2 }],
  ['1280', { viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 }],
]) {
  for (const theme of ['light', 'dark']) {
    const ctx = await browser.newContext({ ...opts, colorScheme: theme })
    const page = await ctx.newPage()
    const erreurs = []
    page.on('pageerror', (e) => erreurs.push(String(e)))
    page.on('console', (m) => { if (m.type() === 'error' && filtre(m.text())) erreurs.push(m.text().slice(0, 200)) })
    for (const [point, n] of Object.entries(POINTS)) {
      for (let i = 0; i < n; i++) {
        await page.goto('about:blank'); await page.goto(`${BASE}#${point}`, { waitUntil: 'load' })
        await page.waitForTimeout(1200)
        const boutons = page.getByRole('button', { name: /Ouvrir l.atelier/ })
        if ((await boutons.count()) <= i) { console.log(`${nom}/${theme} ${point} : bouton ${i + 1} introuvable ✗`); problemes++; continue }
        await boutons.nth(i).click()
        await page.waitForTimeout(1800)
        const r = await page.evaluate(() => {
          const w = [...document.querySelectorAll('*')].find((e) => /-WIDGET$/.test(e.tagName) && e.shadowRoot)
          if (!w) return { tag: null }
          const t = w.shadowRoot.textContent || ''
          return { tag: w.tagName.toLowerCase(), noeuds: w.shadowRoot.querySelectorAll('*').length, bad: (t.match(/NaN|undefined|Infinity|\$|scalaire|déterminant|Cramer/gi) || []).length, hs: document.documentElement.scrollWidth - innerWidth }
        })
        const pb = !r.tag || r.noeuds < 5 || r.bad > 0 || r.hs > 1
        if (r.tag) ouverts++
        problemes += pb ? 1 : 0
        console.log(`${nom}/${theme}`.padEnd(11), point.padEnd(22), r.tag ?? '(aucun)', `nœuds ${r.noeuds} NaN/$ ${r.bad} hs ${r.hs}`, pb ? '✗' : 'OK')
        if (CAP && theme === 'light') await page.screenshot({ path: `${CAP}/atelier-${nom}-${r.tag ?? point}.png` })
        await page.keyboard.press('Escape')
      }
    }
    console.log(`${nom}/${theme} erreurs console :`, erreurs.length, erreurs.slice(0, 4))
    problemes += erreurs.length
    await ctx.close()
  }
}
console.log(`${ouverts} ouvertures d'ateliers ;`, problemes === 0 ? 'OK' : `PROBLÈMES : ${problemes}`)
await browser.close()
