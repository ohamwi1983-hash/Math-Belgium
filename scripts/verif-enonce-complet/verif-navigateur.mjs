/*
 * Vérification Playwright du mode « Pas à pas ⁄ Énoncé complet » des générateurs (17/12/2026). NON importé par l'application.
 * Usage :
 *   node scripts/verif-enonce-complet/verif-navigateur.mjs --prod <dist> --test <build de test> [--captures <dossier>]
 *   (build de test : NODE_ENV=development VITE_SUPABASE_URL=https://faux.supabase.co VITE_SUPABASE_ANON_KEY=sb_publishable_faux \
 *    npx vite build --mode test --outDir <dossier>)
 *
 * 1. Six générateurs (un par année + un à figure), ordinateur 1 280 et iPhone 13, clair et sombre (build de production) :
 *    interrupteur visible (barre ≥ 900 px, rangée sous la barre sur téléphone), « Énoncé complet » → énoncé, « Ta réponse
 *    finale » seulement si vérifiable (exemple jamais juste, saisie illisible = message au gabarit), « Voir la résolution
 *    détaillée », « Nouvel exercice » (résolution refermée), choix gardé après rechargement, retour « Pas à pas » (écrans
 *    d'avant), 0 erreur console, 0 débordement, 0 « $ » visible, 0 `.katex-error`.
 * 2. Projection (`?projection=1`) : une ligne de la résolution par clic (bouton, flèche →, clic sur la résolution), « Tout
 *    montrer », « Nouvel exercice ».
 * 3. Page de classe (build de test + faux Supabase de `scripts/verif-espace/`) : le professeur règle « Exercices en ligne »
 *    (écrit dans `pages_classe.mode_exercices`), l'élève qui a le code reçoit ce mode d'office, son propre choix passe avant ;
 *    sans 0026 : réglage désactivé avec la marche à suivre, rien d'écrit, l'élève reste en « Pas à pas ».
 */
import { chromium, devices } from 'playwright'
import { mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { demarrerServeur } from '../verif-espace/serveur.mjs'
import { C6B, CODE_6B, MAINTENANT, donnees } from '../verif-espace/donnees.mjs'

const ICI = dirname(fileURLToPath(import.meta.url))
const arg = (n) => {
  const i = process.argv.indexOf(n)
  return i > 0 ? process.argv[i + 1] : null
}
const PROD = arg('--prod')
const TEST = arg('--test')
const CAPTURES = arg('--captures')
if (!PROD || !TEST) {
  console.error('Usage : node scripts/verif-enonce-complet/verif-navigateur.mjs --prod <dist> --test <build de test> [--captures <dossier>]')
  process.exit(1)
}
const PORT_PROD = 5421
const PORT_TEST = 5420
const BASE_PROD = `http://localhost:${PORT_PROD}`
const BASE_TEST = `http://localhost:${PORT_TEST}`

let ok = 0
const echecs = []
function verifier(cond, quoi) {
  if (cond) ok++
  else {
    echecs.push(quoi)
    console.log(`  ✗ ${quoi}`)
  }
}

const GENERATEURS = [
  ['4e', 'gen1'],
  ['4e', 'gen10'],
  ['5e-4h', '5gen20'],
  ['5e-6h', '56gen18'],
  ['6e-4h', '64gen9'],
  ['6e-6h', '6gen9'],
]

async function contexte(browser, { mobile, sombre, base, test = false, options = {}, mutation = null }) {
  const ctx = await browser.newContext({
    ...(mobile ? { ...devices['iPhone 13'] } : { viewport: { width: 1280, height: 800 } }),
    colorScheme: sombre ? 'dark' : 'light',
    locale: 'fr-BE',
    timezoneId: 'Europe/Brussels',
  })
  if (test) {
    const d = donnees()
    if (mutation) mutation(d)
    await ctx.addInitScript(`window.__MB_DONNEES__ = ${JSON.stringify(d)}; window.__MB_OPTIONS__ = ${JSON.stringify(options)};`)
    await ctx.addInitScript({ path: join(ICI, '..', 'verif-espace', 'faux-supabase.js') })
  }
  await ctx.addInitScript(`try { localStorage.setItem('accueil:visite', '1'); localStorage.setItem('espace:visite', '1') } catch {}`)
  const page = await ctx.newPage()
  const erreurs = []
  page.on('console', (m) => {
    if (m.type() === 'error' && !/favicon|Failed to load resource|ERR_INVALID_URL/.test(m.text())) erreurs.push(m.text())
  })
  page.on('pageerror', (e) => erreurs.push(String(e)))
  return { ctx, page, erreurs, base }
}

async function etatPage(page) {
  return page.evaluate(() => {
    const ec = document.querySelector('.ec')
    const texte = ec ? ec.cloneNode(true) : null
    if (texte) texte.querySelectorAll('.katex, svg, script, style').forEach((n) => n.remove())
    return {
      scroll: document.documentElement.scrollWidth,
      largeur: window.innerWidth,
      dollars: texte ? (texte.textContent.match(/\$/g) || []).length : 0,
      erreursKatex: document.querySelectorAll('.katex-error').length,
    }
  })
}

async function controleGeneral(page, quoi, erreurs) {
  const e = await etatPage(page)
  verifier(e.scroll <= e.largeur, `${quoi} : scrollWidth ${e.scroll} ≤ ${e.largeur}`)
  verifier(e.dollars === 0, `${quoi} : aucun « $ » visible (${e.dollars})`)
  verifier(e.erreursKatex === 0, `${quoi} : aucune erreur KaTeX (${e.erreursKatex})`)
  verifier(erreurs.length === 0, `${quoi} : 0 erreur console (${erreurs.slice(0, 2).join(' | ')})`)
}

const bascule = (page, nom) => page.locator('.gen-bascule:visible button', { hasText: nom })

async function capture(page, nom, pleine = false) {
  if (!CAPTURES) return
  await page.screenshot({ path: join(CAPTURES, `${nom}.png`), fullPage: pleine })
}

/** Capture pleine page limitée à 7 500 px de haut (pixels de l'image). */
async function capturePleine(page, nom) {
  if (!CAPTURES) return
  const { h, dpr } = await page.evaluate(() => ({ h: document.documentElement.scrollHeight, dpr: window.devicePixelRatio || 1 }))
  const v = page.viewportSize()
  const max = Math.floor(7500 / dpr)
  if (h <= max) await page.screenshot({ path: join(CAPTURES, `${nom}.png`), fullPage: true })
  else await page.screenshot({ path: join(CAPTURES, `${nom}.png`), clip: { x: 0, y: 0, width: v.width, height: max }, fullPage: true })
}

/* ---------------------------------------------------------------------------- 1. générateurs */
async function generateurs(browser) {
  for (const mobile of [false, true]) {
    for (const sombre of [false, true]) {
      const vue = `${mobile ? 'iPhone 13' : '1 280'} ${sombre ? 'sombre' : 'clair'}`
      for (const [niveau, id] of GENERATEURS) {
        const { ctx, page, erreurs } = await contexte(browser, { mobile, sombre, base: BASE_PROD })
        const quoi = `${id} (${vue})`
        try {
          await page.goto(`${BASE_PROD}/entrainement/${niveau}/${id}`, { waitUntil: 'networkidle' })
          await page.waitForSelector('.entrainement main', { timeout: 30000 })
          verifier((await page.locator('.gen-bascule:visible').count()) === 1, `${quoi} : un interrupteur visible`)
          const dansBarre = await page.locator('.gen-barre .gen-bascule:visible').count()
          verifier(mobile ? dansBarre === 0 : dansBarre === 1, `${quoi} : interrupteur ${mobile ? 'sous la barre' : 'dans la barre'}`)
          verifier((await bascule(page, 'Pas à pas').getAttribute('aria-pressed')) === 'true', `${quoi} : « Pas à pas » d'office`)
          const h = await bascule(page, 'Énoncé complet').boundingBox()
          verifier(h && h.height >= (mobile ? 44 : 38), `${quoi} : bouton de ${Math.round(h?.height ?? 0)} px`)
          await bascule(page, 'Énoncé complet').click()
          await page.waitForSelector('.ec-enonce', { timeout: 30000 })
          await page.waitForTimeout(400)
          verifier((await bascule(page, 'Énoncé complet').getAttribute('aria-pressed')) === 'true', `${quoi} : « Énoncé complet » choisi`)
          verifier((await page.locator('.gen-barre-segments').count()) === 0, `${quoi} : plus de segments d'écrans`)
          const enonce = (await page.locator('.ec-enonce').innerText()).trim()
          verifier(enonce.length > 20, `${quoi} : énoncé affiché`)
          const premier = enonce
          await controleGeneral(page, `${quoi} énoncé`, erreurs)
          if (!sombre && GENERATEURS.findIndex((g) => g[1] === id) < 3) await capturePleine(page, `${id}-${mobile ? 'tel' : 'ordi'}-avant`)
          // Réponse finale : seulement si vérifiable.
          const champ = page.locator('.ec-champ')
          if ((await champ.count()) > 0) {
            const ph = await champ.getAttribute('placeholder')
            verifier(/ex : /.test(ph ?? ''), `${quoi} : placeholder « ex : … »`)
            verifier(await page.locator('.ec-verifier').isDisabled(), `${quoi} : « Vérifier » grisé tant que vide`)
            await champ.fill('abc')
            await page.locator('.ec-verifier').click()
            verifier(/non reconnue/.test(await page.locator('.ec-verdict').innerText()), `${quoi} : saisie illisible dite`)
            verifier((await champ.inputValue()) === 'abc', `${quoi} : frappe jamais filtrée`)
            const exemple = (ph ?? '').replace(/^.*ex : /, '')
            await champ.fill(exemple)
            await champ.press('Enter')
            verifier(!/^Juste/.test(await page.locator('.ec-verdict').innerText()), `${quoi} : l'exemple n'est pas juste`)
            await champ.fill('−3,5')
            verifier((await champ.inputValue()) === '-3,5', `${quoi} : « − » normalisé`)
          }
          await page.locator('button', { hasText: 'Voir la résolution détaillée' }).click()
          await page.waitForSelector('.ec-resolution', { timeout: 10000 })
          const lignes = await page.locator('.ec-resolution :is(.corrige-ecran-ligne, .corrige-ecran-piege, .ec-texte)').count()
          verifier(lignes > 0, `${quoi} : résolution détaillée (${lignes} lignes)`)
          verifier((await page.locator('button', { hasText: 'Voir la résolution détaillée' }).count()) === 0, `${quoi} : bouton de la résolution retiré`)
          await controleGeneral(page, `${quoi} résolution`, erreurs)
          if (GENERATEURS.findIndex((g) => g[1] === id) < 3 && (!sombre || id === 'gen1')) await capturePleine(page, `${id}-${mobile ? 'tel' : 'ordi'}${sombre ? '-sombre' : ''}-apres`)
          await page.locator('.ec-nouvel').click()
          await page.waitForTimeout(500)
          verifier((await page.locator('.ec-resolution').count()) === 0, `${quoi} : « Nouvel exercice » referme la résolution`)
          const second = (await page.locator('.ec-enonce').innerText()).trim()
          verifier(second.length > 20, `${quoi} : nouvel énoncé (${second === premier ? 'identique, tirage' : 'différent'})`)
          // Choix gardé après rechargement.
          await page.reload({ waitUntil: 'networkidle' })
          await page.waitForSelector('.ec-enonce', { timeout: 30000 })
          verifier((await bascule(page, 'Énoncé complet').getAttribute('aria-pressed')) === 'true', `${quoi} : choix gardé après rechargement`)
          // Retour « Pas à pas » : les écrans d'avant.
          await bascule(page, 'Pas à pas').click()
          await page.waitForSelector('.entrainement main.card, .entrainement .app-shell main', { timeout: 30000 })
          await page.waitForTimeout(600)
          verifier((await page.locator('.ec').count()) === 0, `${quoi} : « Pas à pas » rend les écrans`)
          await controleGeneral(page, `${quoi} pas à pas`, erreurs)
        } catch (e) {
          verifier(false, `${quoi} : ${String(e.message ?? e).split('\n')[0]}`)
        }
        await ctx.close()
      }
    }
  }
}

/* ---------------------------------------------------------------------------- 2. projection */
async function projection(browser) {
  const { ctx, page, erreurs } = await contexte(browser, { mobile: false, sombre: false, base: BASE_PROD })
  try {
    await page.goto(`${BASE_PROD}/guide`, { waitUntil: 'domcontentloaded' })
    await page.evaluate(() => localStorage.setItem('generateur:mode', 'enonce-complet'))
    await page.goto(`${BASE_PROD}/entrainement/4e/gen1?projection=1`, { waitUntil: 'networkidle' })
    await page.waitForSelector('.ec-enonce', { timeout: 30000 })
    verifier((await page.locator('.gen-barre-projection .gen-bascule:visible').count()) === 1, 'projection : interrupteur dans la barre')
    verifier((await page.locator('.ec-note').count()) === 0, 'projection : pas de phrase « Ma progression »')
    await page.locator('button', { hasText: 'Voir la résolution détaillée' }).click()
    await page.waitForTimeout(400)
    const total = Number(((await page.locator('.ec-pas-compte').innerText()).match(/sur (\d+)/) || [])[1])
    const vues = async () => page.locator('.ec-resolution :is(.corrige-ecran-ligne, .corrige-ecran-piege)').count()
    verifier((await vues()) === 1, `projection : une ligne d'abord (${await vues()})`)
    verifier(total > 1, `projection : ${total} lignes en tout`)
    await page.locator('button', { hasText: 'Ligne suivante' }).click()
    await page.waitForTimeout(200)
    verifier((await vues()) === 2, 'projection : « Ligne suivante » = une ligne de plus')
    await page.keyboard.press('ArrowRight')
    await page.waitForTimeout(200)
    verifier((await vues()) === Math.min(3, total), 'projection : flèche → = une ligne de plus')
    if (total > 3) {
      await page.locator('.ec-resolution .corrige-ecran-titre').click()
      await page.waitForTimeout(200)
      verifier((await vues()) === 4, 'projection : clic sur la résolution = une ligne de plus')
    }
    verifier((await page.locator('.ec-courante').count()) >= 1, 'projection : ligne qui vient d’apparaître repérée')
    await capture(page, 'projection-pas-a-pas')
    if ((await page.locator('button', { hasText: 'Tout montrer' }).count()) > 0) await page.locator('button', { hasText: 'Tout montrer' }).click()
    await page.waitForTimeout(200)
    verifier((await vues()) === total, 'projection : « Tout montrer »')
    await page.locator('.ec-nouvel').click()
    await page.waitForTimeout(400)
    verifier((await page.locator('.ec-resolution').count()) === 0, 'projection : « Nouvel exercice »')
    await controleGeneral(page, 'projection', erreurs)
  } catch (e) {
    verifier(false, `projection : ${String(e.message ?? e).split('\n')[0]}`)
  }
  await ctx.close()
}

/* ---------------------------------------------------------------------------- 3. page de classe */
async function pageDeClasse(browser) {
  // Professeur : règle « Exercices en ligne » de la 6e B.
  for (const mobile of [false, true]) {
    const { ctx, page, erreurs } = await contexte(browser, { mobile, sombre: false, base: BASE_TEST, test: true })
    const quoi = `classe (${mobile ? 'iPhone 13' : '1 280'})`
    try {
      await page.clock.setFixedTime(new Date(MAINTENANT))
      await page.goto(`${BASE_TEST}/carnet/classe/${C6B}/eleves`, { waitUntil: 'networkidle' })
      await page.waitForSelector('.pce-mode', { timeout: 30000 })
      verifier(await page.locator('.pce-mode input[value="pas-a-pas"]').isChecked(), `${quoi} : « Pas à pas » d'office`)
      verifier(!(await page.locator('.pce-mode input[value="enonce-complet"]').isDisabled()), `${quoi} : réglage actif (0026)`)
      await page.locator('.pce-mode label', { hasText: 'Énoncé complet' }).click()
      await page.waitForTimeout(1200)
      verifier(await page.locator('.pce-mode input[value="enonce-complet"]').isChecked(), `${quoi} : « Énoncé complet » coché`)
      const ecrit = await page.evaluate(() => JSON.parse(sessionStorage.getItem('faux-supabase:db')).pages_classe.find((p) => p.code)?.mode_exercices)
      const ecrit6B = await page.evaluate((c) => JSON.parse(sessionStorage.getItem('faux-supabase:db')).pages_classe.find((p) => p.classe_id === c)?.mode_exercices, C6B)
      verifier(ecrit6B === 'enonce-complet', `${quoi} : écrit en base (${ecrit6B ?? ecrit})`)
      const h = await page.locator('.pce-mode label').first().boundingBox()
      verifier(h && h.height >= 44, `${quoi} : choix de ${Math.round(h?.height ?? 0)} px`)
      const e = await etatPage(page)
      verifier(e.scroll <= e.largeur, `${quoi} : scrollWidth ${e.scroll} ≤ ${e.largeur}`)
      if (!mobile) {
        await page.locator('.pce-mode').scrollIntoViewIfNeeded()
        await capture(page, 'classe-reglage')
      }
      // L'élève (même onglet : même faux serveur) ouvre la page de classe avec le code, puis un générateur.
      await page.evaluate(() => {
        try {
          localStorage.removeItem('generateur:mode')
        } catch {}
      })
      await page.goto(`${BASE_TEST}/classe?code=${CODE_6B}`, { waitUntil: 'networkidle' })
      await page.waitForTimeout(1500)
      const garde = await page.evaluate(() => JSON.parse(localStorage.getItem('classe:derniere') ?? 'null')?.page?.mode_exercices)
      verifier(garde === 'enonce-complet', `${quoi} : mode gardé avec la page de classe (${garde})`)
      await page.goto(`${BASE_TEST}/entrainement/4e/gen1`, { waitUntil: 'networkidle' })
      await page.waitForSelector('.ec-enonce', { timeout: 30000 })
      verifier((await bascule(page, 'Énoncé complet').getAttribute('aria-pressed')) === 'true', `${quoi} : l'élève reçoit « Énoncé complet » d'office`)
      if (mobile) await capture(page, 'classe-eleve-enonce-complet')
      await bascule(page, 'Pas à pas').click()
      await page.waitForTimeout(800)
      await page.reload({ waitUntil: 'networkidle' })
      await page.waitForTimeout(1200)
      verifier((await bascule(page, 'Pas à pas').getAttribute('aria-pressed')) === 'true', `${quoi} : le choix de l'élève passe avant celui de la classe`)
      verifier(erreurs.length === 0, `${quoi} : 0 erreur console (${erreurs.slice(0, 2).join(' | ')})`)
    } catch (e) {
      verifier(false, `${quoi} : ${String(e.message ?? e).split('\n')[0]}`)
    }
    await ctx.close()
  }
  // Sans 0026 : réglage désactivé, rien d'écrit ; l'élève reste en « Pas à pas ».
  {
    const { ctx, page, erreurs } = await contexte(browser, { mobile: false, sombre: false, base: BASE_TEST, test: true, options: { sans0026: true } })
    try {
      await page.clock.setFixedTime(new Date(MAINTENANT))
      await page.goto(`${BASE_TEST}/carnet/classe/${C6B}/eleves`, { waitUntil: 'networkidle' })
      await page.waitForSelector('.pce-mode', { timeout: 30000 })
      verifier(await page.locator('.pce-mode input[value="enonce-complet"]').isDisabled(), 'sans 0026 : réglage désactivé')
      verifier(/0026_mode_exercices_page_classe\.sql/.test(await page.locator('.pce-mode').innerText()), 'sans 0026 : marche à suivre')
      verifier((await page.locator('.pce-interrupteur').count()) >= 5, 'sans 0026 : le reste de la page intact')
      await page.goto(`${BASE_TEST}/classe?code=${CODE_6B}`, { waitUntil: 'networkidle' })
      await page.waitForTimeout(1500)
      await page.goto(`${BASE_TEST}/entrainement/4e/gen1`, { waitUntil: 'networkidle' })
      await page.waitForSelector('.gen-bascule', { timeout: 30000 })
      verifier((await bascule(page, 'Pas à pas').getAttribute('aria-pressed')) === 'true', 'sans 0026 : élève en « Pas à pas »')
      verifier(erreurs.length === 0, `sans 0026 : 0 erreur console (${erreurs.slice(0, 2).join(' | ')})`)
    } catch (e) {
      verifier(false, `sans 0026 : ${String(e.message ?? e).split('\n')[0]}`)
    }
    await ctx.close()
  }
  // Un générateur sans adaptateur (quiz vrai/faux) : pas d'interrupteur.
  {
    const { ctx, page, erreurs } = await contexte(browser, { mobile: true, sombre: false, base: BASE_PROD })
    await page.goto(`${BASE_PROD}/entrainement/4e/gen60`, { waitUntil: 'networkidle' })
    await page.waitForSelector('.entrainement main', { timeout: 30000 })
    verifier((await page.locator('.gen-bascule').count()) === 0, 'quiz sans adaptateur : pas d’interrupteur')
    verifier(erreurs.length === 0, 'quiz : 0 erreur console')
    await ctx.close()
  }
}

async function navigateur() {
  try {
    return await chromium.launch()
  } catch {
    const { default: c } = await import('@sparticuz/chromium')
    return chromium.launch({ executablePath: await c.executablePath(), args: c.args.filter((a) => a !== '--single-process'), headless: true })
  }
}
const browser = await navigateur()
const s1 = await demarrerServeur(PROD, PORT_PROD)
const s2 = await demarrerServeur(TEST, PORT_TEST)
if (CAPTURES) await mkdir(CAPTURES, { recursive: true })
try {
  console.log('— générateurs')
  await generateurs(browser)
  console.log('— projection')
  await projection(browser)
  console.log('— page de classe')
  await pageDeClasse(browser)
} finally {
  await browser.close()
  s1.close()
  s2.close()
}
console.log(`\n${ok} vérifications réussies, ${echecs.length} échec(s)`)
process.exit(echecs.length ? 1 : 0)
