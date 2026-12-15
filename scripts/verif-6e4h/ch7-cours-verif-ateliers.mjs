// Chapitre 6e (4h) « Variables aléatoires et lois de probabilités » (slug `lois-probabilite`, chantier COURS du chapitre 7,
// 15/12/2026 ; outil de vérification, non importé) : chaque atelier ouvert un à un (bouton « Ouvrir l'atelier » du point),
// à 390 px et 1 280 px, clair et sombre. Contrôles : Web Component monté (Shadow DOM non vide), aucun « NaN » ⁄ « undefined »
// ⁄ « Infinity » ⁄ « $ » dans son texte VISIBLE, aucun mot que le manuel 4h ne fait pas (Bayes, Tchebychev, correction de
// continuité, hypergéométrique) hors du point 12, défilement horizontal nul, aucune erreur console. Attributs vérifiés :
// `sans-tchebychev` (bouton caché, jamais de comparaison même après un clic forcé) et `sans-correction` (bouton « X = k »
// caché, valeurs « exacte » et « avec la loi normale » seulement, borne à k).
// Usage : node scripts/verif-6e4h/ch7-cours-verif-ateliers.mjs <base> [dossier des captures]
import { mkdirSync } from 'node:fs'
import { devices } from 'playwright'
import { navigateur } from '../verif-projection/commun.mjs'

const RACINE = process.argv[2] || 'http://localhost:4173'
const CAP = process.argv[3] ?? null
if (CAP) mkdirSync(CAP, { recursive: true })
const BASE = RACINE + '/6e-4h/lois-probabilite'
const POINTS = { 'esperance-variance': 2, 'loi-binomiale': 1, 'variable-continue': 1, 'loi-normale': 1, 'calculer-loi-normale': 2, 'approximation-normale': 1, 'loi-poisson': 1 }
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
        const r = await page.evaluate((point) => {
          const w = [...document.querySelectorAll('*')].find((e) => /-WIDGET$/.test(e.tagName) && e.shadowRoot)
          if (!w) return { tag: null }
          const visible = (e) => !e.closest('[hidden]') && (typeof e.checkVisibility !== 'function' || e.checkVisibility())
          const t = [...w.shadowRoot.querySelectorAll('*')].filter((e) => e.tagName !== 'STYLE' && visible(e)).map((e) => [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join(' ')).join(' ')
          const interdits = point === 'loi-poisson' ? /bayes|tchebych|correction|hypergéom/gi : /bayes|tchebych|correction|hypergéom|poisson/gi
          return { tag: w.tagName.toLowerCase(), noeuds: w.shadowRoot.querySelectorAll('*').length, bad: (t.match(/\bNaN\b|\bundefined\b|Infinity|\$/g) || []).length, mots: (t.match(interdits) || []), hs: document.documentElement.scrollWidth - innerWidth }
        }, point)
        const pb = !r.tag || r.noeuds < 5 || r.bad > 0 || r.mots.length > 0 || r.hs > 1
        if (r.tag) ouverts++
        problemes += pb ? 1 : 0
        console.log(`${nom}/${theme}`.padEnd(11), point.padEnd(22), r.tag ?? '(aucun)', `nœuds ${r.noeuds} NaN/$ ${r.bad} mots ${r.mots.join(',') || 0} hs ${r.hs}`, pb ? '✗' : 'OK')
        if (r.tag === 'regle-empirique-widget') {
          const g = await page.evaluate(async () => {
            const w = document.querySelector('regle-empirique-widget'), sh = w.shadowRoot
            const b = sh.getElementById('tcheb')
            const cache = b.hidden && !b.checkVisibility()
            b.click(); await new Promise((ok) => setTimeout(ok, 300))
            return { attribut: w.hasAttribute('sans-tchebychev'), cache, comparaison: /Tchebychev \(au moins\)/.test(sh.getElementById('calc').textContent) }
          })
          const okG = g.attribut && g.cache && !g.comparaison
          console.log('     sans-tchebychev :', JSON.stringify(g), okG ? 'OK' : '✗')
          if (!okG) problemes++
        }
        if (r.tag === 'binomiale-vers-normale-widget') {
          const g = await page.evaluate(() => {
            const w = document.querySelector('binomiale-vers-normale-widget'), sh = w.shadowRoot
            const v = sh.getElementById('valeurs').textContent
            return {
              attribut: w.hasAttribute('sans-correction'),
              eqCache: sh.querySelector('[data-t="eq"]').hidden,
              legende: sh.getElementById('leg-sans').hidden,
              dt: [...sh.querySelectorAll('#valeurs dt')].map((d) => d.textContent),
              correction: /correction/i.test(v),
              bornes: sh.querySelectorAll('#svg line.b-sans').length,
            }
          })
          const okG = g.attribut && g.eqCache && g.legende && g.dt.length === 2 && /Avec la loi normale/.test(g.dt[1]) && !g.correction && g.bornes === 0
          console.log('     sans-correction :', JSON.stringify(g), okG ? 'OK' : '✗')
          if (!okG) problemes++
        }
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
