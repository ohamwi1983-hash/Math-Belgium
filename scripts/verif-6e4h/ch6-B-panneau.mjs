/*
 * Panneau des évaluations (`/evaluation`, session simulée : faux client de `scripts/verif-espace/`) pour la 6e (4h), chapitre
 * « Analyse combinatoire » — chantier GÉNÉRATEURS B du chapitre 6 (14/12/2026, adaptation de `ch5-B-panneau.mjs`).
 * Niveau 6e + heures 4H → le chapitre actif (pas « bientôt »), les générateurs 64gen76–79 listés, les thèmes vrai ⁄ faux du
 * quiz 64gen80 proposés ; aucun générateur 6gen du chapitre 6e (6h) « Analyse combinatoire » (slug `analyse-combinatoire`). iPhone 13 clair et 1 280 px sombre ; 0 erreur console, scrollWidth = largeur.
 * Le chapitre est écrit par le chantier COURS : la vérification se fait sur un build de test qui contient un chapitre
 * FACTICE temporaire (sections du plan du cours), jamais commité.
 * Usage : node scripts/verif-6e4h/ch6-B-panneau.mjs <build> [dossier des captures]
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
  const chip = page.locator('.admin-eval-chapitre-chip', { hasText: /^\s*(6\.\s*)?Analyse combinatoire\s*$/ })
  c.verifier((await chip.count()) === 1, `${mode.nom} : chapitre proposé`)
  c.verifier((await chip.count()) === 1 && !(await chip.isDisabled()) && !/bientôt/.test(await chip.innerText()), `${mode.nom} : chapitre actif`)
  if ((await chip.getAttribute('aria-pressed')) !== 'true') await chip.click()
  await page.waitForTimeout(1500)
  // « Sur mesure » : le catalogue complet, exercice par exercice
  const surMesure = page.getByText('Sur mesure', { exact: true }).first()
  if (await surMesure.isVisible().catch(() => false)) await surMesure.click()
  await page.waitForTimeout(1500)
  // chaque point du cours déplié (pendant la vérification, le chapitre est un brouillon : points « Point <id> »)
  const points = page.locator('[aria-expanded="false"]', { hasText: /Point|groupement|dénombr|aborder|Revenir|répétition|arrangement|permutation|combinaison|probabilit|Pascal/i })
  for (let k = 0; k < 20 && (await points.count()); k++) {
    await points.first().click().catch(() => {})
    await page.waitForTimeout(250)
  }
  const texte = await page.locator('body').innerText()
  for (const n of [76, 77, 78, 79]) c.verifier(texte.includes(`64gen${n}`), `${mode.nom} : 64gen${n} listé`)
  c.verifier(!/hypergéom|binomial|6gen\d/i.test(texte), `${mode.nom} : jamais « hypergéométrique », « binomiale », ni un générateur 6gen du chapitre 6e (6h)`)
  c.verifier((texte.match(/Vrai \/ Faux \(avec justification\)/g) ?? []).length >= 8, `${mode.nom} : vrai ⁄ faux de 64gen80 dans les 8 points`)
  const sw = await page.evaluate(() => [document.documentElement.scrollWidth, innerWidth])
  c.verifier(sw[0] <= sw[1] + 1, `${mode.nom} : scrollWidth ${sw[0]} ≤ ${sw[1]}`)
  if (CAP) await page.screenshot({ path: join(CAP, `panneau-6e4h-combinatoire-${mode.nom}.png`), fullPage: true })
  c.verifier(erreurs.length === 0, `${mode.nom} : 0 erreur console (${erreurs.slice(0, 2).join(' | ').slice(0, 200)})`)
  await ctx.close()
}
await b.close()
await srv.close?.()
process.exit(c.bilan() ? 1 : 0)
