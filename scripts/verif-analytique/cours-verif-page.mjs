// Chapitre 5e (6h) « Géométrie analytique de l'espace » (outil de vérification, non importé) sur le build complet servi par `vite preview`.
// Carte, 20 points, Réviser (tous les tiroirs ouverts), S'entraîner, page /exercices ; iPhone 13 et 1 280 px, clair et
// sombre. Contrôles : « $ », « [[ », « ⟨ », .katex-error, formules qui débordent ([data-deborde]), éléments (svg,
// figure, .katex) qui sortent de l'écran, défilement horizontal, erreurs console (hors compute-pressure des vidéos).
// Usage : node verif-page.mjs <base>
import { devices } from 'playwright'
import { navigateur } from '../verif-projection/commun.mjs'
const BASE = (process.argv[2] || 'http://localhost:4173') + '/5e-6h/geometrie-analytique-espace'
const ids = ['vecteur-directeur-droite', 'equations-parametriques-droite', 'equations-cartesiennes-droite', 'equations-plan', 'equation-cartesienne-plan', 'vecteur-normal', 'traces-plan', 'matrices-determinants', 'mineurs-cofacteurs', 'proprietes-determinants', 'plan-par-determinant', 'parallelisme-orthogonalite', 'intersections', 'distances', 'perpendiculaire-commune', 'systemes-substitution', 'methode-gauss', 'regle-cramer', 'interpretation-geometrique', 'discussion-parametre']
const vues = ['', ...ids.map((i) => '#' + i), '#reviser', '#entrainer', '/exercices']
const browser = await navigateur()
let problemes = 0
const filtre = (t) => !/compute-pressure|ERR_TUNNEL/i.test(t) && !(process.env.RAPIDE && /403/.test(t))
for (const [nom, opts] of [
  ['iphone', { ...devices['iPhone 13'], deviceScaleFactor: 2 }],
  ['1280', { viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 }],
]) {
  if (process.env.RAPIDE && nom !== 'iphone') continue
  for (const theme of (process.env.RAPIDE ? ['light'] : ['light', 'dark'])) {
    const ctx = await browser.newContext({ ...opts, colorScheme: theme })
    const page = await ctx.newPage()
    const erreurs = []
    page.on('pageerror', (e) => erreurs.push(String(e)))
    page.on('console', (m) => { if (m.type() === 'error' && filtre(m.text())) erreurs.push(m.text().slice(0, 200)) })
    for (const v of vues) {
      await page.goto('about:blank'); await page.goto(BASE + v, { waitUntil: 'load' })
      await page.waitForTimeout(1300)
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
      await page.waitForTimeout(300)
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
        const defilants = []
        main.querySelectorAll('*').forEach((e) => {
          const s = getComputedStyle(e)
          if (/(auto|scroll)/.test(s.overflowX) && e.scrollWidth > e.clientWidth + 2 && e.clientWidth > 0) defilants.push((e.className || e.tagName).toString().slice(0, 40) + ' ' + e.scrollWidth + '>' + e.clientWidth + ' ' + (e.getAttribute('aria-label') || e.textContent || '').slice(0, 50))
        })
        return {
          err: document.querySelectorAll('.katex-error').length,
          dollar: (t.match(/\$/g) || []).length,
          crochets: (t.match(/\[\[/g) || []).length,
          note: (t.match(/⟨/g) || []).length,
          deborde: [...document.querySelectorAll('[data-deborde]')].map((e) => (e.getAttribute('aria-label') || e.querySelector('[aria-label]')?.getAttribute('aria-label') || e.textContent).slice(0, 90)),
          sorties,
          defilants,
          hscroll: document.documentElement.scrollWidth - window.innerWidth,
          h: (document.querySelector('main h1, main h2')?.innerText || '').slice(0, 40),
        }
      })
      const pb = r.err + r.dollar + r.crochets + r.note + r.deborde.length + r.sorties.length + (r.hscroll > 1 ? 1 : 0)
      problemes += pb
      console.log(`${nom}/${theme}`.padEnd(12), (v || '(carte)').padEnd(28), `err ${r.err} $ ${r.dollar} [[ ${r.crochets} ⟨ ${r.note} déb ${r.deborde.length} sort ${r.sorties.length} hs ${r.hscroll} déf ${r.defilants.length}`, r.h, pb ? '✗' : '')
      for (const d of r.deborde) console.log('     déborde : ' + d)
      for (const d of r.sorties.slice(0, 6)) console.log('     sort : ' + d)
      if (nom === 'iphone' && theme === 'light') for (const d of r.defilants.slice(0, 6)) console.log('     défile : ' + d)
    }
    console.log(`${nom}/${theme} erreurs console :`, erreurs.length, erreurs.slice(0, 4))
    problemes += erreurs.length
    await ctx.close()
  }
}
console.log(problemes === 0 ? 'OK' : `PROBLÈMES : ${problemes}`)
await browser.close()
