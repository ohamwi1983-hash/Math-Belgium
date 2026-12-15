// Chapitre 6e (4h) « Variables aléatoires et lois de probabilités » (slug `lois-probabilite`, chantier COURS du chapitre 7, 15/12/2026 ; outil de
// vérification, non importé) sur le build complet servi par `vite preview`. Carte, 12 points, Réviser (tiroirs ouverts), S'entraîner,
// à 390 px (iPhone 13) et 1 280 px, clair et sombre. Contrôles : « $ », « [[ », .katex-error, NaN / undefined,
// formules qui débordent ([data-deborde]), éléments (svg, figure, .katex, img, table) qui sortent de l'écran,
// étiquettes SVG hors de leur figure (figure rognée), défilement horizontal, erreurs console, mots interdits (ce que le
// manuel 4h ne fait pas : Bayes, correction de continuité, Tchebychev, hypergéométrique, loi géométrique).
// Puis l'accueil (onglet 6e (4h) choisi, et sans choix, « Reprendre » après un point ouvert) et la recherche de l'en-tête.
// Usage : node scripts/verif-6e4h/ch6-cours-verif-page.mjs <base> [dossier des captures]
import { mkdirSync } from 'node:fs'
import { devices } from 'playwright'
import { navigateur } from '../verif-projection/commun.mjs'

const RACINE = process.argv[2] || 'http://localhost:4173'
const CAP = process.argv[3] ?? null
if (CAP) mkdirSync(CAP, { recursive: true })
const BASE = RACINE + '/6e-4h/lois-probabilite'
const ids = ['variable-discrete', 'esperance-variance', 'loi-uniforme-discrete', 'loi-binomiale', 'variable-continue', 'discrete-ou-continue', 'loi-uniforme-continue', 'loi-normale', 'calculer-loi-normale', 'suit-loi-normale', 'approximation-normale', 'loi-poisson']
const vues = ['', ...ids.map((i) => '#' + i), '#reviser', '#entrainer']
const browser = await navigateur()
let problemes = 0
const filtre = (t) => !/compute-pressure|ERR_TUNNEL|ERR_NAME_NOT_RESOLVED|youtube|ytimg/i.test(t)

async function deplier(page) {
  for (let k = 0; k < 8; k++) {
    const n = await page.evaluate(() => {
      let c = 0
      document.querySelectorAll('button[aria-expanded="false"]').forEach((b) => { if (!b.closest('header,nav,.site-header') && b.offsetParent) { b.click(); c++ } })
      document.querySelectorAll('button').forEach((b) => { if (b.offsetParent && /Montrer (toute|tout|l.étape suivante)|Tout montrer/i.test(b.innerText)) { b.click(); c++ } })
      document.querySelectorAll('details:not([open])').forEach((d) => { d.open = true; c++ })
      return c
    })
    if (!n) break
    await page.waitForTimeout(250)
  }
}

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
    for (const v of vues) {
      await page.goto('about:blank'); await page.goto(BASE + v, { waitUntil: 'load' })
      await page.waitForTimeout(1300)
      await deplier(page)
      await page.waitForTimeout(400)
      const r = await page.evaluate(() => {
        const main = document.querySelector('main') || document.body
        const t = main.innerText
        const W = document.documentElement.clientWidth
        const sorties = []
        main.querySelectorAll('svg, figure, .katex, img, table').forEach((e) => {
          if (e.closest('[data-defile], .defile, .table-defile, .feature-table-wrap, .sign-table-wrap')) return
          let p = e.parentElement, defile = false
          while (p && p !== main) { const s = getComputedStyle(p); if (/(auto|scroll)/.test(s.overflowX) && p.scrollWidth > p.clientWidth) { defile = true; break } p = p.parentElement }
          if (defile) return
          const b = e.getBoundingClientRect()
          if (b.width && (b.right > W + 1 || b.left < -1)) sorties.push(e.tagName + ':' + (e.getAttribute('aria-label') || e.textContent || '').slice(0, 60))
        })
        // Figures du cours (pas les ateliers, en Shadow DOM) : une étiquette <text> qui dépasse de son <svg> est rognée.
        const rognees = []
        main.querySelectorAll('figure svg, .diag-multi svg').forEach((svg) => {
          const s = svg.getBoundingClientRect()
          if (!s.width) return
          svg.querySelectorAll('text').forEach((tx) => {
            const b = tx.getBoundingClientRect()
            if (!b.width || !tx.textContent.trim()) return
            if (b.left < s.left - 1 || b.right > s.right + 1 || b.top < s.top - 1 || b.bottom > s.bottom + 1) rognees.push(tx.textContent.trim().slice(0, 30))
          })
        })
        return {
          err: document.querySelectorAll('.katex-error').length,
          dollar: (t.match(/\$/g) || []).length,
          crochets: (t.match(/\[\[/g) || []).length,
          nan: (t.match(/\bNaN\b|\bundefined\b/g) || []).length,
          scalaire: (t.match(/bayes|correction de continuit|tchebych|hypergéom|géométrique/gi) || []).length,
          deborde: [...document.querySelectorAll('[data-deborde]')].map((e) => (e.getAttribute('aria-label') || e.querySelector('[aria-label]')?.getAttribute('aria-label') || e.textContent).slice(0, 90)),
          sorties,
          rognees,
          hscroll: document.documentElement.scrollWidth - window.innerWidth,
          h: (document.querySelector('main h1, main h2')?.innerText || '').slice(0, 40),
          figures: main.querySelectorAll('figure svg, .diag-multi svg').length,
          ateliers: [...main.querySelectorAll('*')].filter((e) => /-WIDGET$/.test(e.tagName) && e.shadowRoot && e.shadowRoot.childElementCount > 0).map((e) => e.tagName.toLowerCase()),
        }
      })
      const pb = r.err + r.dollar + r.crochets + r.nan + r.scalaire + r.deborde.length + r.sorties.length + r.rognees.length + (r.hscroll > 1 ? 1 : 0)
      problemes += pb
      console.log(`${nom}/${theme}`.padEnd(11), (v || '(carte)').padEnd(26), `err ${r.err} $ ${r.dollar} [[ ${r.crochets} NaN ${r.nan} interdits ${r.scalaire} déb ${r.deborde.length} sort ${r.sorties.length} rogn ${r.rognees.length} hs ${r.hscroll} fig ${r.figures} ateliers ${r.ateliers.join(',') || '-'}`, r.h, pb ? '✗' : '')
      for (const d of r.deborde) console.log('     déborde : ' + d)
      for (const d of r.sorties.slice(0, 6)) console.log('     sort : ' + d)
      for (const d of r.rognees.slice(0, 6)) console.log('     rognée : ' + d)
      if (CAP) { await page.keyboard.press('Escape'); await page.screenshot({ path: `${CAP}/${nom}-${theme}-${(v || 'carte').replace(/[#/]/g, '')}.png`, fullPage: true }) }
    }
    console.log(`${nom}/${theme} erreurs console :`, erreurs.length, erreurs.slice(0, 4))
    problemes += erreurs.length
    await ctx.close()
  }
}

// Accueil : sans choix (cartes « Tu es en… »), puis 6e (4h) choisie ; recherche de l'en-tête.
for (const [nom, opts] of [
  ['390', { ...devices['iPhone 13'], deviceScaleFactor: 2 }],
  ['1280', { viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 }],
]) {
  const ctx = await browser.newContext({ ...opts, colorScheme: 'light' })
  const page = await ctx.newPage()
  const erreurs = []
  page.on('pageerror', (e) => erreurs.push(String(e)))
  page.on('console', (m) => { if (m.type() === 'error' && filtre(m.text())) erreurs.push(m.text().slice(0, 200)) })
  await page.goto(RACINE + '/', { waitUntil: 'load' })
  await page.waitForTimeout(1200)
  const sansChoix = await page.evaluate(() => {
    const visibles = [...document.querySelectorAll('button, a')].filter((e) => e.offsetParent && /6e \(4h\)/.test(e.innerText))
    const cartes = [...document.querySelectorAll('.choix-nom')].filter((e) => e.offsetParent).map((e) => e.innerText.trim())
    return { cartes, sixQuatre: visibles.length, hscroll: document.documentElement.scrollWidth - innerWidth }
  })
  const ordreOk = JSON.stringify(sansChoix.cartes) === JSON.stringify(['4e', '5e (4h)', '5e (6h)', '6e (4h)', '6e (6h)'])
  console.log(`accueil ${nom} sans choix : cartes ${JSON.stringify(sansChoix.cartes)} ${ordreOk ? 'OK' : '✗'} hs ${sansChoix.hscroll}`)
  if (!ordreOk || sansChoix.hscroll > 1) problemes++
  if (CAP) await page.screenshot({ path: `${CAP}/accueil-${nom}-sans-choix.png`, fullPage: true })
  const carte = page.locator('.choix-carte', { hasText: '6e (4h)' }).first()
  await carte.click()
  await page.waitForTimeout(900)
  const choisi = await page.evaluate(() => ({
    attr: document.documentElement.getAttribute('data-annee-accueil'),
    liens: [...document.querySelectorAll('a[href*="/6e-4h/"]')].filter((a) => a.offsetParent).map((a) => a.getAttribute('href')),
    onglets: [...document.querySelectorAll('[role="tab"], .annee-onglet, .onglets-annee button, .onglets-annee a')].filter((e) => e.offsetParent).map((e) => e.innerText.trim()).filter(Boolean),
    hscroll: document.documentElement.scrollWidth - innerWidth,
    stocke: localStorage.getItem('accueil:annee'),
  }))
  const okChoix = choisi.attr === '6e-4h' && choisi.stocke === '6e-4h' && choisi.liens.some((h) => h.includes('/6e-4h/lois-probabilite')) && choisi.liens.some((h) => h.includes('calcul-vectoriel-espace')) && choisi.liens.some((h) => h.includes('fonctions-exponentielles-logarithmes'))
  console.log(`accueil ${nom} 6e (4h) choisie : attr ${choisi.attr}, liens ${choisi.liens.length}, onglets ${JSON.stringify(choisi.onglets)} ${okChoix ? 'OK' : '✗'} hs ${choisi.hscroll}`)
  if (!okChoix || choisi.hscroll > 1) problemes++
  if (CAP) await page.screenshot({ path: `${CAP}/accueil-${nom}-6e4h.png`, fullPage: true })
  // « Reprendre » : un point du chapitre ouvert, puis retour à l'accueil (année 6e (4h) gardée).
  await page.goto(BASE + '#loi-binomiale', { waitUntil: 'load' })
  await page.waitForTimeout(1500)
  await page.goto(RACINE + '/', { waitUntil: 'load' })
  await page.waitForTimeout(1200)
  const reprise = await page.evaluate(() => [...document.querySelectorAll('a')].filter((a) => a.offsetParent && /6e-4h\/lois-probabilite#/.test(a.getAttribute('href') || '')).map((a) => a.getAttribute('href') + ' « ' + a.innerText.trim().replace(/\s+/g, ' ').slice(0, 60) + ' »'))
  // « Reprendre » mène au premier point pas encore marqué « J'ai compris » (`pointAReprendre`) : ici le point 1.
  const okReprise = reprise.some((h) => /Reprendre/.test(h))
  console.log(`accueil ${nom} « Reprendre » : ${JSON.stringify(reprise.slice(0, 3))} ${okReprise ? 'OK' : '✗'}`)
  if (!okReprise) problemes++
  if (CAP) await page.screenshot({ path: `${CAP}/accueil-${nom}-reprendre.png`, fullPage: true })
  // Recherche
  const champ = page.locator('header input[type="search"], header input').first()
  if (await champ.count()) {
    if (!(await champ.isVisible())) { const btn = page.locator('header button[aria-label*="hercher"]').first(); if (await btn.count()) await btn.click() }
    await champ.click()
    await champ.fill('loi binomiale')
    await page.waitForTimeout(1500)
    // Résultats = options de la liste (`role="option"`) ; contexte « 6e (4h) · … » ; choisir la première mène au chapitre.
    const options = page.locator('[role="option"]', { hasText: '6e (4h)' }).filter({ hasText: /binomiale/i })
    const trouves = await options.count()
    let arrivee = ''
    if (CAP) await page.screenshot({ path: `${CAP}/recherche-${nom}.png` })
    if (trouves) { await options.first().click(); await page.waitForTimeout(1500); arrivee = new URL(page.url()).pathname }
    const okRech = trouves > 0 && arrivee === '/6e-4h/lois-probabilite'
    console.log(`recherche ${nom} « loi binomiale » : ${trouves} résultat(s) « 6e (4h) », clic → ${arrivee} ${okRech ? 'OK' : '✗'}`)
    if (!okRech) problemes++
  } else { console.log(`recherche ${nom} : champ introuvable ✗`); problemes++ }
  console.log(`accueil ${nom} erreurs console :`, erreurs.length, erreurs.slice(0, 3))
  problemes += erreurs.length
  await ctx.close()
}
console.log(problemes === 0 ? 'OK' : `PROBLÈMES : ${problemes}`)
await browser.close()
