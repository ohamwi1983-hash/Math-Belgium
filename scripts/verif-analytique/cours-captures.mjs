// Captures du chapitre « Géométrie analytique de l'espace » pour le rapport (outil de vérification, non importé) : carte, deux
// points à figures (tiroirs ouverts), Réviser ; iPhone 13 et 1 280 px, clair et sombre.
// Usage : node scripts/verif-analytique/cours-captures.mjs <base> <dossier>
import { devices } from 'playwright'
import { navigateur } from '../verif-projection/commun.mjs'
const [base, dossier] = process.argv.slice(2)
const CH = base + '/5e-6h/geometrie-analytique-espace'
const browser = await navigateur()
const ouvrirTiroirs = async (page) => {
  for (let k = 0; k < 8; k++) {
    const n = await page.evaluate(() => {
      let c = 0
      document.querySelectorAll('button[aria-expanded="false"]').forEach((b) => { if (!b.closest('header,nav,.site-header') && !b.matches('[data-bouton-lecture],[aria-haspopup]') && b.offsetParent) { b.click(); c++ } })
      document.querySelectorAll('button').forEach((b) => { if (b.offsetParent && /Montrer (toute|tout|l.étape suivante)|Tout montrer/i.test(b.innerText)) { b.click(); c++ } })
      document.querySelectorAll('details:not([open])').forEach((d) => { d.open = true; c++ })
      return c
    })
    if (!n) break
    await page.waitForTimeout(250)
  }
}
for (const [nom, opts] of [['iphone13', { ...devices['iPhone 13'], deviceScaleFactor: 2 }], ['pc1280', { viewport: { width: 1280, height: 900 } }]]) {
  for (const theme of ['light', 'dark']) {
    const ctx = await browser.newContext({ ...opts, colorScheme: theme })
    const page = await ctx.newPage()
    for (const [vue, ouvrir] of [['', false], ['#equations-parametriques-droite', true], ['#vecteur-normal', true], ['#matrices-determinants', true], ['#methode-gauss', true], ['#interpretation-geometrique', true], ['#reviser', false]]) {
      if (theme === 'dark' && vue !== '' && vue !== '#interpretation-geometrique') continue
      await page.goto('about:blank'); await page.goto(CH + vue, { waitUntil: 'networkidle' })
      await page.waitForTimeout(1200)
      if (ouvrir) await ouvrirTiroirs(page)
      await page.waitForTimeout(400)
      await page.screenshot({ path: `${dossier}/page-${(vue || '#carte').slice(1)}-${nom}-${theme}.png`, fullPage: nom === 'iphone13' ? false : vue === '' })
      // une figure du point, en entier
      if (ouvrir) {
        const figs = await page.$$('figure')
        let k = 0
        for (const f of figs) {
          if (!(await f.evaluate((n) => !!n.offsetParent && !!n.querySelector('svg')))) continue
          if (++k > 2) break
          await f.scrollIntoViewIfNeeded()
          await f.screenshot({ path: `${dossier}/figure-${vue.slice(1)}-${k}-${nom}-${theme}.png` })
        }
      }
    }
    await ctx.close()
  }
}
await browser.close()
console.log('captures écrites dans', dossier)
