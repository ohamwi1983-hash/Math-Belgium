/*
 * Panneau des évaluations (`/evaluation`, session simulée : faux client de `scripts/verif-espace/`) pour la 6e (4h), chapitre
 * « Géométrie analytique de l'espace » — chantier GÉNÉRATEURS B du chapitre 4 (14/12/2026, adaptation de `ch3-B-panneau.mjs`).
 * Niveau 6e + heures 4H → le chapitre actif (pas « bientôt »), les générateurs 64gen49–55 listés (64gen54 non fait), les thèmes vrai ⁄ faux
 * du quiz 64gen56 proposés. iPhone 13 clair et 1 280 px sombre ; 0 erreur console, scrollWidth = largeur.
 * Le chapitre est écrit par le chantier COURS : la vérification se fait sur un build de test qui contient un chapitre
 * FACTICE temporaire (sections du plan du cours), jamais commité.
 * Usage : node scripts/verif-6e4h/ch4-B-panneau.mjs <build> [dossier des captures]
 */
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { navigateur, serveur, contexte, compteur } from '../verif-projection/commun.mjs'
import * as commun from '../verif-projection/commun.mjs'

const BUILD = process.argv[2]
const CAP = process.argv[3] ?? null
if (CAP) mkdirSync(CAP, { recursive: true })
const srv = await serveur(BUILD)
const b = await navigateur()
const c = compteur()
for (const mode of [{ nom: '390', largeur: 390, hauteur: 844, sombre: false, toucher: true }, { nom: '1280', largeur: 1280, hauteur: 900, sombre: true }]) {
  const { ctx, page, erreurs } = await contexte(b, mode)
  await page.goto(`${commun.BASE}/evaluation`, { waitUntil: 'domcontentloaded' })
  await page.waitForSelector('#eval-niveau', { timeout: 60000 })
  await page.selectOption('#eval-niveau', '6e')
  const opt4h = page.locator('#eval-heures option[value="4H"]')
  c.verifier(!(await opt4h.isDisabled()), `${mode.nom} : 4H sélectionnable en 6e`)
  await page.selectOption('#eval-heures', '4H')
  await page.waitForTimeout(500)
  const chip = page.locator('.admin-eval-chapitre-chip', { hasText: "Géométrie analytique de l'espace" })
  c.verifier((await chip.count()) === 1, `${mode.nom} : chapitre proposé`)
  c.verifier((await chip.count()) === 1 && !(await chip.isDisabled()) && !/bientôt/.test(await chip.innerText()), `${mode.nom} : chapitre actif`)
  if ((await chip.getAttribute('aria-pressed')) !== 'true') await chip.click()
  await page.waitForTimeout(1500)
  // « Sur mesure » : le catalogue complet, exercice par exercice
  const surMesure = page.getByText('Sur mesure', { exact: true }).first()
  if (await surMesure.isVisible().catch(() => false)) await surMesure.click()
  await page.waitForTimeout(1500)
  // chaque point du cours déplié (pendant la vérification, le chapitre est un brouillon : points « Point <id> »)
  const points = page.locator('[aria-expanded="false"]', { hasText: /Point|droite|plan|vecteur|orthogona|parallél|Gauss|solution|problème/i })
  for (let k = 0; k < 20 && (await points.count()); k++) {
    await points.first().click().catch(() => {})
    await page.waitForTimeout(250)
  }
  const texte = await page.locator('body').innerText()
  for (const n of [49, 50, 51, 52, 53, 55]) c.verifier(texte.includes(`64gen${n}`), `${mode.nom} : 64gen${n} listé`)
  c.verifier(!/scalaire|déterminant|Cramer|λ|μ/i.test(texte), `${mode.nom} : jamais « scalaire », « déterminant », « Cramer », λ, μ`)
  c.verifier(!texte.includes('64gen54'), `${mode.nom} : 64gen54 absent`)
  c.verifier((texte.match(/Vrai \/ Faux \(avec justification\)/g) ?? []).length >= 9, `${mode.nom} : vrai ⁄ faux de 64gen56 dans les points de ses thèmes`)
  const sw = await page.evaluate(() => [document.documentElement.scrollWidth, innerWidth])
  c.verifier(sw[0] <= sw[1] + 1, `${mode.nom} : scrollWidth ${sw[0]} ≤ ${sw[1]}`)
  if (CAP) await page.screenshot({ path: join(CAP, `panneau-6e4h-analytique-${mode.nom}.png`), fullPage: true })
  c.verifier(erreurs.length === 0, `${mode.nom} : 0 erreur console (${erreurs.slice(0, 2).join(' | ').slice(0, 200)})`)
  await ctx.close()
}
await b.close()
await srv.close?.()
process.exit(c.bilan() ? 1 : 0)
