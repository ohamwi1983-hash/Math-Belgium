/*
 * Vérification du chantier « parcours élève A » (12/12/2026) — générateurs : saisie illisible et fin d'exercice.
 * NON importé par l'application. Sert le build de PRODUCTION (`dist/`, le panneau « Aa » ne s'ouvre pas sur un
 * build de développement) :
 *   npx vite preview --port 5541 --strictPort        (après `npm run build`)
 *   node scripts/verif-eleve/verif-generateurs.mjs [dossier-captures]
 * Variables : BASE (défaut http://localhost:5541) ; AVANT (facultatif, ex. http://localhost:5542 : un build d'avant
 * la correction, pour les captures « avant » — rien n'y est vérifié).
 *
 * Ce qui est prouvé (téléphone iPhone 13 émulé, ordinateur 1280 × 800, thème sombre une fois, 0 erreur console) :
 * 1. gen30 : « 6 fois » dans une case d'effectif → message propre au champ (« Effectif non reconnu : écris un nombre
 *    entier, par exemple 3. Cette saisie ne compte pas comme une tentative. »), jamais « la place de x » ; trois
 *    « Valider » de suite : aucune tentative comptée, l'écran n'est pas clos, la réponse n'est pas révélée, rien
 *    n'est noté dans « Ma progression » (`suivi:essais:v1`) ; « Je bloque » apparaît après la 2e saisie illisible.
 * 2. Fin d'exercice ratée (réponses fausses) : un SEUL bouton « un autre exercice » visible (plus de « Nouvel
 *    exercice » du générateur ni dans la barre du bas), phrase « Relis le point 1 du cours… », lien vers le point.
 * 3. Fin d'exercice réussie du premier coup (réponses calculées depuis la liste) : phrase « Bravo ! … point suivant »,
 *    bouton « Passer au point 2 du cours ». « Un autre exercice » relance bien un exercice (la carte disparaît).
 * 4. Un générateur de 4e (gen32), de 5e (4h) et de 6e (6h) dont le premier écran a un champ libre : saisie illisible
 *    refusée trois fois sans tentative, message au gabarit, écran jamais clos.
 */
import { chromium, devices } from 'playwright'
import { mkdir } from 'node:fs/promises'
import { join } from 'node:path'

const BASE = process.env.BASE || 'http://localhost:5541'
const AVANT = process.env.AVANT || ''
const DOSSIER = process.argv[2] || join(process.cwd(), 'captures-verif-eleve')
await mkdir(DOSSIER, { recursive: true })

let ok = 0
const echecs = []
function verifier(cond, quoi) {
  if (cond) ok++
  else {
    echecs.push(quoi)
    console.log(`  ✗ ${quoi}`)
  }
}

const INIT = "try{localStorage.setItem('accueil:annee','4e');localStorage.setItem('accueil:visite','1');}catch(e){}"

async function contexte(browser, { mode, sombre = false }) {
  const opts =
    mode === 'tel'
      ? { ...devices['iPhone 13'] }
      : { viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2 }
  delete opts.defaultBrowserType
  const ctx = await browser.newContext({ ...opts, colorScheme: sombre ? 'dark' : 'light', locale: 'fr-BE', serviceWorkers: 'block' })
  await ctx.addInitScript(INIT)
  const page = await ctx.newPage()
  const erreurs = []
  page.on('console', (m) => {
    if (m.type() === 'error' && !/favicon|Failed to load resource/.test(m.text())) erreurs.push(m.text().slice(0, 300))
  })
  page.on('pageerror', (e) => erreurs.push(String(e).slice(0, 300)))
  return { ctx, page, erreurs }
}

async function lancer() {
  try {
    return await chromium.launch()
  } catch {
    const { default: c } = await import('@sparticuz/chromium')
    return chromium.launch({ executablePath: await c.executablePath(), args: c.args.filter((a) => a !== '--single-process'), headless: true })
  }
}

const attendre = (page, ms) => page.waitForTimeout(ms)
async function capture(page, nom) {
  const f = join(DOSSIER, `${nom}.png`)
  await page.screenshot({ path: f })
  console.log('  capture', f)
}

async function ouvrir(page, base, id, niveau = '4e') {
  await page.goto(`${base}/entrainement/${niveau}/${id}?depuis=point`, { waitUntil: 'domcontentloaded' })
  await page.waitForSelector('.entrainement main', { timeout: 30000 })
  await attendre(page, 1200)
}

async function valider(page) {
  await page.locator('[data-barre="principal"]:visible').first().click()
  await attendre(page, 500)
}

const messages = (page) => page.locator('.entrainement main .alert-error:visible').allInnerTexts()
const jeBloqueVisible = async (page) => (await page.locator('.je-bloque-bouton:visible').count()) > 0
const essaisNotes = (page) => page.evaluate(() => localStorage.getItem('suivi:essais:v1'))

/** Remplit l'écran 1 de gen30 : une ligne, valeur 5, effectif « 6 fois ». */
async function saisieIllisibleGen30(page) {
  const champs = page.locator('.tf-table input')
  await champs.nth(0).fill('5')
  await champs.nth(1).fill('6 fois')
}

// -------------------------------------------------------------------------------------------- avant
if (AVANT) {
  console.log('\n# Captures « avant » (build sans la correction)')
  const b = await lancer()
  const { ctx, page } = await contexte(b, { mode: 'tel' })
  await ouvrir(page, AVANT, 'gen30')
  await saisieIllisibleGen30(page)
  await valider(page)
  await capture(page, '01-avant-saisie-illisible-message-x')
  await valider(page)
  await valider(page)
  await attendre(page, 400)
  await capture(page, '02-avant-troisieme-saisie-illisible-revele')
  await ctx.close()
  await b.close()
}

const b = await lancer()

// --------------------------------------------------------------- 1. saisie illisible (téléphone, ordinateur)
for (const mode of ['tel', 'ordi']) {
  console.log(`\n# 1. gen30 — saisie illisible (${mode})`)
  const { ctx, page, erreurs } = await contexte(b, { mode })
  await ouvrir(page, BASE, 'gen30')
  await saisieIllisibleGen30(page)
  await valider(page)
  let m = await messages(page)
  verifier(m.some((t) => /^Effectif non reconnu : écris un nombre entier, par exemple 3\. Cette saisie ne compte pas comme une tentative\.$/.test(t.trim())), `${mode} : message propre au champ d'effectif (${m.join(' | ')})`)
  verifier(!m.some((t) => /place de x|tentative \d/.test(t)), `${mode} : ni « place de x » ni « tentative n/3 »`)
  if (mode === 'tel') await capture(page, '03-apres-message-adapte-effectif')
  verifier(!(await jeBloqueVisible(page)), `${mode} : « Je bloque » pas encore là après une saisie illisible`)
  await valider(page)
  verifier(await jeBloqueVisible(page), `${mode} : « Je bloque » visible après deux saisies illisibles`)
  if (mode === 'tel') await capture(page, '04-apres-je-bloque-visible')
  await valider(page)
  m = await messages(page)
  verifier((await page.locator('.validation-ecran:visible').count()) === 0, `${mode} : après 3 saisies illisibles, l'écran n'est pas clos (réponse jamais révélée)`)
  verifier(!m.some((t) => /tentative/i.test(t) && !/ne compte pas/.test(t)), `${mode} : aucune tentative comptée`)
  verifier((await essaisNotes(page)) === null, `${mode} : rien noté dans « Ma progression »`)
  if (mode === 'tel') await capture(page, '05-apres-troisieme-saisie-illisible-rien-revele')
  // Valeur illisible : message propre à la valeur.
  await page.locator('.tf-table input').nth(0).fill('cinq')
  await page.locator('.tf-table input').nth(1).fill('3')
  await valider(page)
  m = await messages(page)
  verifier(m.some((t) => t.startsWith('Valeur non reconnue : écris un nombre (virgule ou point), par exemple 5.')), `${mode} : message propre au champ de valeur (${m.join(' | ')})`)
  verifier(erreurs.length === 0, `${mode} : 0 erreur console (${erreurs.join(' | ')})`)
  await ctx.close()
}

// ------------------------------------------------------------------------------- 2. fin d'exercice ratée
async function finRatee(mode, sombre = false) {
  console.log(`\n# 2. gen30 — fin d'exercice ratée (${mode}${sombre ? ', sombre' : ''})`)
  const { ctx, page, erreurs } = await contexte(b, { mode, sombre })
  await ouvrir(page, BASE, 'gen30')
  for (let ecran = 0; ecran < 6 && !(await page.locator('[data-fin-exercice]').count()); ecran++) {
    for (let essai = 0; essai < 3; essai++) {
      const champs = page.locator('.entrainement main .tf-table input:visible')
      const n = await champs.count()
      for (let i = 0; i < n; i++) await champs.nth(i).fill('999')
      await valider(page)
      if (await page.locator('.validation-ecran:visible').count()) break
    }
    const suivant = page.locator('.validation-suivant:visible').first()
    if (await page.locator('[data-fin-exercice]').count()) break
    if (await suivant.count()) {
      await suivant.click()
      await attendre(page, 700)
    }
  }
  const fin = page.locator('[data-fin-exercice]')
  verifier((await fin.count()) === 1, `${mode} : carte de fin d'exercice affichée`)
  await fin.scrollIntoViewIfNeeded()
  await attendre(page, 500)
  const boutons = await page.locator('.entrainement button:visible').allInnerTexts()
  const autres = boutons.filter((t) => /^\s*(→\s*)?(nouvel exercice|un autre exercice)/i.test(t))
  verifier(autres.length === 1 && /Un autre exercice/.test(autres[0]), `${mode} : un seul bouton « un autre exercice » visible (${autres.join(' | ')})`)
  verifier((await page.locator('.entrainement[data-barre-active]').count()) === 0, `${mode} : la barre fixe du bas ne reprend plus « Nouvel exercice »`)
  const texte = await fin.innerText()
  verifier(/Relis le point 1 du cours et son exemple, puis refais un exercice\./.test(texte), `${mode} : phrase « quoi faire » après un exercice raté`)
  verifier((await fin.locator('a', { hasText: 'Revoir le cours du point 1' }).count()) === 1, `${mode} : lien direct vers le point du cours`)
  verifier((await fin.locator('a', { hasText: /Passer au point/ }).count()) === 0, `${mode} : pas de « point suivant » après un exercice raté`)
  await capture(page, `06-apres-fin-ratee-${mode}${sombre ? '-sombre' : ''}`)
  verifier(erreurs.length === 0, `${mode} : 0 erreur console (${erreurs.join(' | ')})`)
  await ctx.close()
}
await finRatee('tel')
await finRatee('ordi')
await finRatee('tel', true)

// ------------------------------------------------------------------------- 3. fin d'exercice réussie
const virgule = (x) => String(Math.round(x * 100) / 100).replace('.', ',')
async function finReussie(mode) {
  console.log(`\n# 3. gen30 — fin d'exercice réussie du premier coup (${mode})`)
  const { ctx, page, erreurs } = await contexte(b, { mode })
  await ouvrir(page, BASE, 'gen30')
  const brutes = (await page.locator('.tf-liste-brute-item').allInnerTexts()).map((t) => Number(t.trim().replace(',', '.').replace(/\s/g, '')))
  const n = brutes.length
  const distinctes = [...new Set(brutes)].sort((a, b) => a - b)
  const effectifs = distinctes.map((v) => brutes.filter((x) => x === v).length)
  // Écran 1 : une ligne par valeur distincte.
  for (let i = 1; i < distinctes.length; i++) await page.getByRole('button', { name: '+ Ajouter une ligne' }).click()
  const champs = page.locator('.tf-table input')
  for (let i = 0; i < distinctes.length; i++) {
    await champs.nth(2 * i).fill(virgule(distinctes[i]))
    await champs.nth(2 * i + 1).fill(String(effectifs[i]))
  }
  const listes = [
    effectifs.map((e) => virgule((e / n) * 100)),
    effectifs.map((_, i) => String(effectifs.slice(0, i + 1).reduce((a, b) => a + b, 0))),
    effectifs.map((_, i) => virgule((effectifs.slice(0, i + 1).reduce((a, b) => a + b, 0) / n) * 100)),
  ]
  await valider(page)
  for (const valeurs of listes) {
    const suivant = page.locator('.validation-suivant:visible').first()
    if (!(await suivant.count())) break
    await suivant.click()
    await attendre(page, 700)
    const c = page.locator('.entrainement main .tf-table input:visible')
    for (let i = 0; i < valeurs.length; i++) await c.nth(i).fill(valeurs[i])
    await valider(page)
  }
  const fin = page.locator('[data-fin-exercice]')
  verifier((await fin.count()) === 1, `${mode} : carte de fin d'exercice (réussi)`)
  if (await fin.count()) {
    await fin.scrollIntoViewIfNeeded()
    await attendre(page, 500)
    const texte = await fin.innerText()
    verifier(/juste.* du premier coup/.test(texte), `${mode} : bilan « du premier coup » (${texte.slice(0, 120).replace(/\n+/g, ' | ')})`)
    verifier(/Bravo ! Fais-en un autre pour t’entraîner encore, ou passe au point suivant du cours\./.test(texte), `${mode} : phrase « quoi faire » après un exercice réussi`)
    const lien = fin.locator('a', { hasText: 'Passer au point 2 du cours' })
    verifier((await lien.count()) === 1, `${mode} : bouton « Passer au point 2 du cours »`)
    verifier(/^\/4e\/[^#]+#.+/.test((await lien.getAttribute('href')) ?? ''), `${mode} : lien direct vers le point 2`)
    await capture(page, `07-apres-fin-reussie-${mode}`)
    // « Un autre exercice » relance un exercice : la carte s'en va.
    await fin.getByRole('button', { name: 'Un autre exercice' }).click()
    await attendre(page, 900)
    verifier((await page.locator('[data-fin-exercice]').count()) === 0, `${mode} : « Un autre exercice » relance un exercice`)
    verifier((await page.locator('[data-doublon-fin]').count()) === 0, `${mode} : le bouton du générateur n'est plus masqué pendant l'exercice`)
    verifier((await page.locator('.entrainement[data-barre-active]').count()) === (mode === 'tel' ? 1 : 1), `${mode} : la barre du bas est revenue pendant l'exercice`)
  }
  verifier(erreurs.length === 0, `${mode} : 0 erreur console (${erreurs.join(' | ')})`)
  await ctx.close()
}
await finReussie('tel')
await finReussie('ordi')

// ------------------------------------------------------------------- 4. autres générateurs (4e, 5e)
const GABARIT = /^[^:]+ non reconnue? : écris\S* .+, par exemple .+\. Cette saisie ne compte pas comme une tentative\.$/
for (const [niveau, candidats] of [
  ['4e', ['gen32']],
  ['5e-4h', ['5gen14', '5gen15', '5gen16', '5gen17', '5gen18']],
  ['6e-6h', ['6gen17', '6gen19', '6gen30', '6gen31', '6gen35']],
]) {
  let fait = false
  for (const id of candidats) {
    const { ctx, page, erreurs } = await contexte(b, { mode: 'tel' })
    await ouvrir(page, BASE, id, niveau)
    const champs = page.locator('.entrainement main input[type="text"]:visible, .entrainement main input:not([type]):visible')
    const nb = await champs.count()
    if (nb === 0) {
      console.log(`  ${id} : premier écran sans champ libre, générateur suivant`)
      await ctx.close()
      continue
    }
    console.log(`\n# 4. ${id} — saisie illisible (téléphone)`)
    for (let i = 0; i < nb; i++) await champs.nth(i).fill('@@')
    for (let k = 0; k < 3; k++) await valider(page)
    const m = await messages(page)
    verifier(m.some((t) => GABARIT.test(t.trim())), `${id} : message au gabarit (${m.join(' | ')})`)
    verifier(!m.some((t) => /tentative \d/.test(t)), `${id} : aucune tentative comptée`)
    verifier((await page.locator('.validation-ecran:visible').count()) === 0, `${id} : trois saisies illisibles, écran jamais clos`)
    await capture(page, `08-apres-${id}-saisie-illisible`)
    verifier(erreurs.length === 0, `${id} : 0 erreur console (${erreurs.join(' | ')})`)
    await ctx.close()
    fait = true
    break
  }
  verifier(fait, `${niveau} : un générateur à champ libre essayé`)
}

await b.close()
console.log(`\n${ok} vérifications réussies, ${echecs.length} échec(s).`)
for (const e of echecs) console.log(`  - ${e}`)
process.exit(echecs.length ? 1 : 0)
