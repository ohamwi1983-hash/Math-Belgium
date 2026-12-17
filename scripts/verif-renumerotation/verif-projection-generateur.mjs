/*
 * « Renumérotation des points » — renvois « (cours, point n) » d'un générateur PROJETÉ dans la projection (« Projeter un
 * exercice » : `iframe` vers `/entrainement/<niveau>/<id>?projection=1`). NON importé par l'application. Usage :
 *   NODE_ENV=development VITE_SUPABASE_URL=https://faux.supabase.co VITE_SUPABASE_ANON_KEY=sb_publishable_faux \
 *     npx vite build --mode test --outDir <build>
 *   PORT_VERIF=5720 node scripts/verif-renumerotation/verif-projection-generateur.mjs <build> [captures]
 * Professeur connecté (faux client de `scripts/verif-espace/`), 4e « Équations et inéquations du second degré », ordre inversé
 * (« L'inconnue au dénominateur », point 10 du site depuis le redécoupage du 17/12/2026, devient le point 4). Projection de ce point → diapo « S'entraîner » →
 * « Projeter un exercice » (gen4) → aides, réponse fausse, corrigé : le renvoi « (cours, point 10) » du corrigé doit se lire
 * « (cours, point 4) » ; sans réglage, « (cours, point 10) » inchangé. Texte posé à la main dans l'écran du générateur : même
 * attente (l'observateur traduit aussi ce qui s'ajoute après coup).
 */
import { mkdir } from 'node:fs/promises'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { navigateur } from '../verif-projection/commun.mjs'
import { demarrerServeur } from '../verif-espace/serveur.mjs'
import { UID, donnees } from '../verif-espace/donnees.mjs'

const ICI = dirname(fileURLToPath(import.meta.url))
const BUILD = process.argv[2]
const CAPTURES = process.argv[3] || join(ICI, 'captures')
const PORT = Number(process.env.PORT_VERIF) || 5720
const BASE = `http://localhost:${PORT}`
if (!BUILD) {
  console.error('Usage : node scripts/verif-renumerotation/verif-projection-generateur.mjs <build> [captures]')
  process.exit(1)
}
await mkdir(CAPTURES, { recursive: true })

const CLE = '4e/equations-inequations-second-degre'
const ORDRE = ['revision', 'contexte', 'inequations-rationnelles', 'inconnue-denominateur', 'simplifier', 'signe-produit', 'inequation-second-degre', 'etudier-signe', 'parametre-bicarree', 'factoriser-ecrire', 'somme-produit', 'formule-discriminant', 'sans-discriminant']
const RE = /[Cc]ours, point \d+/g

let ok = 0
const echecs = []
const verifier = (c, m) => {
  if (c) ok++
  else {
    echecs.push(m)
    console.log(`  ✗ ${m}`)
  }
}

async function projeter(browser, avecOrdre) {
  const d = donnees()
  if (avecOrdre) d.tables.carnet_reglages.find((x) => x.proprietaire === UID).ordre_points = { [CLE]: { ordre: ORDRE, masques: [] } }
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2, locale: 'fr-BE' })
  await ctx.addInitScript(`window.__MB_DONNEES__ = ${JSON.stringify(d)}; window.__MB_OPTIONS__ = {};`)
  await ctx.addInitScript({ path: join(ICI, '../verif-espace/faux-supabase.js') })
  // Tirage reproductible : le même exercice dans les deux passages.
  await ctx.addInitScript(() => {
    let s = 12345
    Math.random = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648
  })
  await ctx.addInitScript(`try { localStorage.setItem('accueil:visite','1'); localStorage.setItem('projection:visite','1'); localStorage.setItem('math-belgium-auth','{"faux":true}') } catch {}`)
  const page = await ctx.newPage()
  const erreurs = []
  page.on('pageerror', (e) => erreurs.push(String(e)))
  await page.goto(`${BASE}/${CLE}/projeter?etapes=inconnue-denominateur`, { waitUntil: 'domcontentloaded' })
  await page.waitForSelector('.diapo', { timeout: 30000 })
  await page.waitForTimeout(1500)
  await page.mouse.click(640, 400)
  let bouton = null
  for (let i = 0; i < 60 && !bouton; i++) {
    await page.keyboard.press('ArrowRight')
    await page.waitForTimeout(250)
    bouton = await page.$('.diapo-entrainement-projeter:visible')
  }
  verifier(!!bouton, `${avecOrdre ? 'avec' : 'sans'} ordre : bouton « Projeter un exercice » trouvé`)
  if (!bouton) return { ctx, renvois: [], injecte: '', erreurs }
  await bouton.click()
  await page.waitForSelector('.exo-generateur iframe', { timeout: 20000 })
  let fr = null
  for (let i = 0; i < 100 && !fr; i++) {
    const el = await page.$('.exo-generateur iframe')
    fr = el ? await el.contentFrame() : null
    if (!fr || !fr.url().includes('projection=1')) {
      fr = null
      await page.waitForTimeout(200)
    }
  }
  await fr.waitForSelector('.entrainement', { timeout: 30000 })
  await page.waitForTimeout(2500)
  for (let i = 0; i < 2; i++) {
    const a = await fr.$('button.btn-aide:visible')
    if (a) {
      await a.click()
      await page.waitForTimeout(300)
    }
  }
  await fr.getByRole('button', { name: 'Fermer', exact: true }).last().click().catch(() => {})
  await page.waitForTimeout(400)
  for (let i = 0; i < 3; i++) {
    const champs = await fr.$$('.entrainement input[type="text"]:visible')
    for (const c of champs) await c.fill('999').catch(() => {})
    if (!champs.length) {
      const ch = await fr.$('.entrainement .options-grid button:visible:not([disabled])')
      if (ch) await ch.click().catch(() => {})
    }
    const v = await fr.$('[data-barre="principal"]:visible:not([disabled]), .entrainement button.btn-primary:visible:not([disabled])')
    if (!v) break
    await v.click().catch(() => {})
    await page.waitForTimeout(400)
  }
  await page.waitForTimeout(800)
  const renvois = (await fr.evaluate(() => document.querySelector('.entrainement')?.innerText ?? '')).match(RE) ?? []
  const cible = fr.getByText(RE).first()
  if (await cible.count()) {
    await cible.scrollIntoViewIfNeeded().catch(() => {})
    await page.waitForTimeout(300)
    await page.screenshot({ path: join(CAPTURES, `projection-generateur-${avecOrdre ? 'avec' : 'sans'}-ordre.png`) })
  }
  const injecte = await fr.evaluate(async () => {
    const p = document.createElement('p')
    p.textContent = 'Revois le cours, point 10.'
    document.querySelector('.entrainement').appendChild(p)
    await new Promise((r) => setTimeout(r, 200))
    return p.textContent
  })
  return { ctx, renvois, injecte, erreurs }
}

const serveur = await demarrerServeur(BUILD, PORT)
const browser = await navigateur()
try {
  const sans = await projeter(browser, false)
  verifier(sans.renvois.length > 0 && sans.renvois.every((r) => r === 'cours, point 10'), `sans ordre : renvoi du site inchangé (${JSON.stringify(sans.renvois)})`)
  verifier(sans.injecte === 'Revois le cours, point 10.', `sans ordre : texte ajouté inchangé (${sans.injecte})`)
  verifier(sans.erreurs.length === 0, `sans ordre : aucune erreur (${sans.erreurs.join(' | ')})`)
  await sans.ctx.close()
  const avec = await projeter(browser, true)
  verifier(avec.renvois.length > 0 && avec.renvois.every((r) => r === 'cours, point 4'), `avec l'ordre : renvoi traduit « point 4 » (${JSON.stringify(avec.renvois)})`)
  verifier(avec.injecte === 'Revois le cours, point 4.', `avec l'ordre : texte ajouté traduit (${avec.injecte})`)
  verifier(avec.erreurs.length === 0, `avec l'ordre : aucune erreur (${avec.erreurs.join(' | ')})`)
  await avec.ctx.close()
} finally {
  await browser.close()
  serveur.close?.()
}
console.log(`\n${ok} vérifications réussies, ${echecs.length} échec(s).`)
process.exit(echecs.length ? 1 : 0)
