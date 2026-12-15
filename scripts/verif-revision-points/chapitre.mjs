/*
 * Page du 4e « Cercle trigonométrique et triangles quelconques » après le redécoupage (15/12/2026), build de PRODUCTION
 * (pré-rendu) servi en local. NON importé par l'application. Usage :
 *   PORT_VERIF=4196 node scripts/verif-revision-points/chapitre.mjs <dist> [dossier des captures] [dist d'avant]
 * Carte, les 11 points, Réviser, S'entraîner — 390 × 844 et 1 280 × 800, clair et sombre : aucun « $ » visible, aucune
 * formule KaTeX en erreur, aucun débordement horizontal, 0 erreur console. Captures (panneaux fermés) : carte après (et avant
 * si le build d'avant est donné), points 6 à 9 sur téléphone et ordinateur.
 */
import { mkdir } from 'node:fs/promises'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { navigateur } from '../verif-projection/commun.mjs'
import { demarrerServeur } from '../verif-espace/serveur.mjs'

const ICI = dirname(fileURLToPath(import.meta.url))
const [, , DIST, CAPTURES = join(ICI, 'captures'), DIST_AVANT] = process.argv
if (!DIST) {
  console.error('Usage : node scripts/verif-revision-points/chapitre.mjs <dist> [captures] [dist d\'avant]')
  process.exit(1)
}
await mkdir(CAPTURES, { recursive: true })
const PORT = Number(process.env.PORT_VERIF) || 4196
const CH = '/4e/cercle-trigonometrique-triangles'
const POINTS = ['cercle', 'identite', 'remarquables', 'associes', 'equations', 'loi-sinus', 'loi-cosinus', 'quelle-formule', 'aire-triangle', 'triangulation', 'revision']

let ok = 0
const echecs = []
const verifier = (cond, quoi) => {
  if (cond) ok++
  else {
    echecs.push(quoi)
    console.log(`  ✗ ${quoi}`)
  }
}

async function controles(page, quoi) {
  const r = await page.evaluate(() => {
    const zone = document.querySelector('.chapter-layout') ?? document.body
    const texte = zone.innerText
    return {
      dollars: (texte.match(/\$/g) ?? []).length,
      etoiles: (texte.match(/\*\*/g) ?? []).length,
      katex: [...document.querySelectorAll('.katex-error')].filter((e) => e.getClientRects().length > 0).length,
      deborde: document.documentElement.scrollWidth - window.innerWidth,
    }
  })
  verifier(r.dollars === 0 && r.etoiles === 0, `${quoi} : aucun « $ » ni « ** » visible (${r.dollars}, ${r.etoiles})`)
  verifier(r.katex === 0, `${quoi} : 0 formule en erreur (${r.katex})`)
  verifier(r.deborde <= 0, `${quoi} : aucun débordement (${r.deborde} px)`)
}

const browser = await navigateur()
async function contexte(mobile, sombre) {
  const ctx = await browser.newContext({ viewport: mobile ? { width: 390, height: 844 } : { width: 1280, height: 800 }, deviceScaleFactor: 2, isMobile: mobile, hasTouch: mobile, colorScheme: sombre ? 'dark' : 'light', locale: 'fr-BE' })
  await ctx.addInitScript(`try { localStorage.setItem('accueil:visite', '1'); localStorage.setItem('accueil:annee', '4e') } catch {}`)
  const page = await ctx.newPage()
  const erreurs = []
  page.on('console', (m) => m.type() === 'error' && !/favicon|i\.ytimg|youtube|Failed to load resource/.test(m.text()) && erreurs.push(m.text()))
  page.on('pageerror', (e) => erreurs.push(String(e)))
  return { ctx, page, erreurs }
}

const srv = await demarrerServeur(DIST, PORT)
try {
  for (const [mobile, sombre] of [[true, false], [false, false], [true, true], [false, true]]) {
    const nom = `${mobile ? '390' : '1280'} ${sombre ? 'sombre' : 'clair'}`
    console.log(nom)
    const { ctx, page, erreurs } = await contexte(mobile, sombre)
    await page.goto(`http://localhost:${PORT}${CH}`)
    await page.waitForSelector('.liste-carte a.etape-lien')
    const liens = await page.$$eval('.liste-carte a.etape-lien', (l) => l.map((a) => a.getAttribute('href')))
    verifier(JSON.stringify(liens) === JSON.stringify(POINTS.map((p) => `#${p}`)), `${nom} : carte des 11 points dans l'ordre`)
    const parties = await page.$$eval('.liste-carte .liste-partie', (l) => l.map((p) => p.textContent))
    verifier(parties.some((p) => /triangles quelconques/i.test(p ?? '')), `${nom} : partie « Les triangles quelconques » (${parties.join(' | ')})`)
    await controles(page, `${nom} carte`)
    if (!sombre) await page.screenshot({ path: join(CAPTURES, `carte-apres-${mobile ? 'telephone' : 'ordinateur'}.png`), fullPage: true })
    for (const [i, p] of POINTS.entries()) {
      await page.goto(`http://localhost:${PORT}${CH}#${p}`)
      await page.waitForFunction((id) => !!document.querySelector(`#${id} h2`) && document.querySelector(`#${id} h2`).getClientRects().length > 0, p, { timeout: 10000 }).catch(() => {})
      const visible = await page.locator(`#${p} h2`).first().isVisible().catch(() => false)
      verifier(visible, `${nom} : point ${i + 1} (${p}) affiché`)
      await page.waitForTimeout(250)
      await controles(page, `${nom} point ${i + 1}`)
      if (!sombre && i >= 5 && i <= 8) await page.screenshot({ path: join(CAPTURES, `point-${i + 1}-${p}-${mobile ? 'telephone' : 'ordinateur'}.png`), fullPage: true })
    }
    for (const vue of ['reviser', 'entrainer']) {
      await page.goto(`http://localhost:${PORT}${CH}#${vue}`)
      await page.waitForTimeout(800)
      verifier((await page.evaluate(() => document.querySelector('.chapter-layout')?.getAttribute('data-vue'))) === vue, `${nom} : vue ${vue}`)
      await controles(page, `${nom} ${vue}`)
    }
    verifier(erreurs.length === 0, `${nom} : 0 erreur console (${erreurs.slice(0, 3).join(' | ')})`)
    await ctx.close()
  }
} finally {
  srv.close()
}

if (DIST_AVANT) {
  const avant = await demarrerServeur(DIST_AVANT, PORT + 1)
  try {
    for (const mobile of [true, false]) {
      const { ctx, page } = await contexte(mobile, false)
      await page.goto(`http://localhost:${PORT + 1}${CH}`)
      await page.waitForSelector('.liste-carte a.etape-lien')
      await page.screenshot({ path: join(CAPTURES, `carte-avant-${mobile ? 'telephone' : 'ordinateur'}.png`), fullPage: true })
      await ctx.close()
    }
  } finally {
    avant.close()
  }
}
await browser.close()
console.log(`\n${ok} vérifications réussies, ${echecs.length} échec(s).`)
process.exit(echecs.length ? 1 : 0)
