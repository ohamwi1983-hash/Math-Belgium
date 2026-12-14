// Captures des figures de chaque point du chapitre « Géométrie analytique de l'espace » (outil de vérification, non importé).
import { navigateur } from '../verif-projection/commun.mjs'
const BASE = process.env.BASE || 'http://localhost:5471'
const SORTIE = process.env.SORTIE || '.'
const IDS = ['vecteur-directeur-droite', 'equations-parametriques-droite', 'equations-cartesiennes-droite', 'equations-plan', 'equation-cartesienne-plan', 'vecteur-normal', 'traces-plan', 'matrices-determinants', 'mineurs-cofacteurs', 'proprietes-determinants', 'plan-par-determinant', 'parallelisme-orthogonalite', 'intersections', 'distances', 'perpendiculaire-commune', 'systemes-substitution', 'methode-gauss', 'regle-cramer', 'interpretation-geometrique', 'discussion-parametre']
export async function ouvrirTiroirs(page) {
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
const nav = await navigateur()
const page = await nav.newPage({ viewport: { width: 1280, height: 900 } })
const erreurs = []
page.on('console', (m) => { if (m.type() === 'error') erreurs.push(m.text()) })
page.on('pageerror', (e) => erreurs.push(String(e)))
for (const id of IDS) {
  await page.goto(`${BASE}/5e-6h/geometrie-analytique-espace#${id}`, { waitUntil: 'networkidle' })
  await page.waitForTimeout(600)
  // ouvrir tous les tiroirs d'exemples
  await ouvrirTiroirs(page)
  const figs = []
  for (const f of await page.$$('figure svg')) if (await f.evaluate((n) => !!n.closest('figure').offsetParent)) figs.push(f)
  let i = 0
  for (const f of figs) {
    const fig = await f.evaluateHandle((n) => n.closest('figure'))
    await fig.asElement().screenshot({ path: `${SORTIE}/fig-${id}-${++i}.png` })
  }
  console.log(id, figs.length, 'figures')
}
console.log('erreurs console :', erreurs.length, erreurs.slice(0, 5))
await nav.close()
