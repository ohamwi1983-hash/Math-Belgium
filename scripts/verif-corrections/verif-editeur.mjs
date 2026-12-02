/*
 * Parcours Playwright de l'éditeur du mode correction sur la page de chapitre (chantier MC-B, 0018). NON importé par
 * l'application. Usage :
 *   NODE_ENV=development npx vite build --mode test --outDir <build>
 *   node scripts/verif-corrections/verif-editeur.mjs <build> [dossier des captures]
 * Faux client : `scripts/verif-espace/faux-supabase.js` (profil administrateur dans NOS données) ; serveur statique
 * `scripts/verif-espace/serveur.mjs`. Textes du code et empreintes : `aide-verif.ts` (esbuild → node).
 * Vérifie : entrer (bouton, Alt + C, bandeau), corriger un paragraphe (gras, formule par la boîte, lien vers un point),
 * aller-retour sans perte (DOM de l'éditeur sur TOUTES les cibles de 3 chapitres ; interface : chaque texte visible
 * des points ouvert, une frappe puis effacée, Ctrl + Entrée → rien d'écrit), enregistrer (cible / empreinte / origine
 * du CODE), page à jour, rechargement, visiteur (texte corrigé, aucun bouton, aucun morceau du mode correction
 * téléchargé), ajout / masquage / historique / retour à l'origine, lexique, « 3 phrases », Échap et brouillon,
 * mises de côté, 0018 absente, iPhone 13 et 1 280 px, clair et sombre, cibles ≥ 44 px, scrollWidth, 0 erreur console.
 */
import { createRequire } from 'node:module'
import { mkdir } from 'node:fs/promises'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { dirname, join } from 'node:path'
import { tmpdir } from 'node:os'
import { build } from 'esbuild'
import { demarrerServeur } from '../verif-espace/serveur.mjs'
import { UID, donnees as donneesEspace } from '../verif-espace/donnees.mjs'

const requireGlobal = createRequire('/opt/node22/lib/node_modules/')
let playwright
try {
  playwright = requireGlobal('playwright')
} catch {
  playwright = await import('playwright')
}
const { chromium, devices } = playwright

const ICI = dirname(fileURLToPath(import.meta.url))
const BUILD = process.argv[2]
const CAPTURES = process.argv[3] || join(ICI, 'captures-editeur')
const PORT = Number(process.env.PORT_VERIF) || 5431
// `SEUL=6` : seulement l’aller-retour sans perte (le plus long).
const SEUL = process.env.SEUL || ""
const BASE = `http://localhost:${PORT}`
if (!BUILD) {
  console.error('Usage : node scripts/verif-corrections/verif-editeur.mjs <build> [captures]')
  process.exit(1)
}

// Aide : textes du code (esbuild → node).
const sortieAide = join(tmpdir(), 'verif-editeur-aide.mjs')
await build({ entryPoints: [join(ICI, 'aide-verif.ts')], bundle: true, platform: 'node', format: 'esm', outfile: sortieAide, loader: { '.css': 'empty' }, logLevel: 'error' })
const aide = await import(`${pathToFileURL(sortieAide).href}?t=${Date.now()}`)

const NIV = '4e'
const SLUG = 'statistique-descriptive'
const CHAPITRES = [
  ['4e', 'statistique-descriptive'],
  ['5e-4h', 'suites'],
  ['6e-6h', 'fonctions-logarithmes'],
]
const MORCEAUX = /\/assets\/(Blocs|EditeurEnPlace|HoteCorrection|correction)-[^/]*\.(js|css)$/

let ok = 0
const echecs = []
function verifier(cond, quoi) {
  if (cond) ok++
  else {
    echecs.push(quoi)
    console.log(`  ✗ ${quoi}`)
  }
}

/** Données de test : celles de l'espace professeur, profil ADMINISTRATEUR, + une correction « mise de côté ». */
function donnees(extra = []) {
  const d = donneesEspace()
  d.tables.profils[0].est_admin = true
  d.tables.corrections_cours = [
    // Empreinte qui ne correspond plus au texte du code : « mise de côté ».
    { id: 'mdc-1', niveau: NIV, chapitre: SLUG, cible: 'lede', nature: 'texte', empreinte: 'f1:00000000', origine: 'Ancien texte du code.', valeur: 'Ancienne correction gardée de côté.', etat: 'active', auteur: UID, cree_le: '2026-11-20T10:00:00+01:00' },
    ...extra,
  ]
  return d
}

async function contexte(browser, { mobile = false, sombre = false, options = {}, d = donnees(), dsf = 2 } = {}) {
  const ctx = await browser.newContext({
    ...(mobile ? { ...devices['iPhone 13'], defaultBrowserType: undefined, deviceScaleFactor: dsf } : { viewport: { width: 1280, height: 900 }, deviceScaleFactor: dsf }),
    colorScheme: sombre ? 'dark' : 'light',
    locale: 'fr-BE',
    timezoneId: 'Europe/Brussels',
  })
  await ctx.addInitScript(`window.__MB_DONNEES__ = ${JSON.stringify(d)}; window.__MB_OPTIONS__ = ${JSON.stringify(options)};`)
  await ctx.addInitScript({ path: join(ICI, '..', 'verif-espace', 'faux-supabase.js') })
  // Session « stockée » : une page de cours ne charge le compte que si une session est gardée (`jetonStockePresent`).
  if (!options.anonyme) await ctx.addInitScript(() => localStorage.setItem('math-belgium-auth', '{"faux":true}'))
  const page = await ctx.newPage()
  // Pas d’heure figée : le faux client date chaque version par `new Date()` (« la plus récente » doit le rester).
  const erreurs = []
  const requetes = []
  page.on('console', (m) => {
    if (m.type() === 'error' && !/favicon|ERR_INVALID_URL|Failed to load resource/.test(m.text())) erreurs.push(m.text())
  })
  page.on('pageerror', (e) => erreurs.push(String(e)))
  page.on('request', (r) => requetes.push(r.url()))
  return { ctx, page, erreurs, requetes }
}

async function aller(page, chemin, attendre = '.chapter-layout') {
  await page.goto(`${BASE}${chemin}`, { waitUntil: 'domcontentloaded' })
  await page.waitForSelector(attendre, { timeout: 30000 })
  await page.waitForTimeout(500)
}

async function largeurOk(page, quoi) {
  const r = await page.evaluate(() => ({ s: document.documentElement.scrollWidth, w: window.innerWidth }))
  verifier(r.s <= r.w, `${quoi} : scrollWidth ${r.s} = largeur ${r.w}`)
}

const db = (page) => page.evaluate(() => window.__MB_FAUX_DB__?.() ?? JSON.parse(sessionStorage.getItem('faux-supabase:db') || '{}'))
const lignes = async (page) => ((await db(page)).corrections_cours ?? []).filter((l) => l.id !== 'mdc-1')
const derniere = async (page) => {
  const l = await lignes(page)
  return l[l.length - 1]
}

async function capture(page, nom, el) {
  await page.waitForTimeout(350)
  if (el) return el.screenshot({ path: join(CAPTURES, `${nom}.png`) })
  return page.screenshot({ path: join(CAPTURES, `${nom}.png`) })
}

/** Plus petite dimension (px) des éléments visibles d'un sélecteur. */
async function cibles44(page, selecteur, quoi) {
  const r = await page.evaluate((s) => {
    const out = []
    for (const e of document.querySelectorAll(s)) {
      const b = e.getBoundingClientRect()
      if (!b.width || !b.height || getComputedStyle(e).visibility === 'hidden') continue
      out.push({ t: (e.getAttribute('aria-label') || e.textContent || '').trim().slice(0, 30), w: Math.round(b.width), h: Math.round(b.height) })
    }
    return out
  }, selecteur)
  const petits = r.filter((x) => x.w < 44 || x.h < 44)
  verifier(r.length > 0 && petits.length === 0, `${quoi} : cibles ≥ 44 px (${r.length} vues${petits.length ? ` ; trop petites : ${JSON.stringify(petits.slice(0, 4))}` : ''})`)
}

/** Ouvre l'éditeur d'une cible (clic sur le texte entouré). */
async function ouvrir(page, cible) {
  const el = page.locator(`[data-mc-cible="${cible}"]:visible`).first()
  await el.scrollIntoViewIfNeeded()
  await el.click()
  await page.waitForSelector('.mc-zone', { timeout: 8000 })
  await page.waitForTimeout(150)
}

async function fermeEditeur(page) {
  await page.waitForSelector('.mc-editeur', { state: 'detached', timeout: 8000 }).catch(() => {})
  return (await page.locator('.mc-editeur').count()) === 0
}

/** Aller-retour par l'interface : chaque texte entouré visible ouvert, une frappe puis effacée, Ctrl + Entrée. */
async function allerRetourInterface(page) {
  return page.evaluate(async () => {
    const attendre = (f, ms = 4000) =>
      new Promise((ok, ko) => {
        const t0 = performance.now()
        const tic = () => {
          const r = f()
          if (r) ok(r)
          else if (performance.now() - t0 > ms) ko(new Error('délai'))
          else requestAnimationFrame(tic)
        }
        tic()
      })
    const vues = [...document.querySelectorAll('.mc-cible')].filter((e) => e.getClientRects().length > 0).map((e) => e.dataset.mcCible)
    const avant = (window.__MB_JOURNAL__ || []).filter((j) => j.table === 'corrections_cours').length
    let n = 0
    const erreurs = []
    const plusTard = []
    const liste = [...new Set(vues)]
    const premierTour = liste.length
    for (let k = 0; k < liste.length; k++) {
      const c = liste[k]
      const deuxieme = k >= premierTour
      const visible = () => [...document.querySelectorAll(`[data-mc-cible="${CSS.escape(c)}"]`)].find((x) => x.getClientRects().length > 0)
      // Un rendu en cours (fin d'étape, morceau chargé) peut cacher le texte un instant : on lui laisse 1,5 s, puis
      // on le reprend une fois à la fin du point.
      if (deuxieme) document.querySelector(`[data-mc-cible="${CSS.escape(c)}"]`)?.scrollIntoView({ block: 'center' })
      const el = visible() ?? (await attendre(visible, 1500).catch(() => null))
      if (!el) {
        if (!deuxieme) {
          plusTard.push(c)
          liste.push(c)
          continue
        }
        let x = document.querySelector(`[data-mc-cible="${CSS.escape(c)}"]`)
        const anc = []
        while (x && anc.length < 8) {
          const cs = getComputedStyle(x)
          anc.push(`${x.tagName}.${String(x.className).split(' ')[0]}:${cs.display}/${cs.visibility}`)
          x = x.parentElement
        }
        erreurs.push(`cachée ${c} (${anc.join(' < ')})`)
        continue
      }
      el.click()
      let zone
      try {
        zone = await attendre(() => document.querySelector('.mc-zone'))
      } catch {
        erreurs.push(`éditeur pas ouvert ${c}`)
        continue
      }
      zone.focus()
      const s = getSelection()
      s.selectAllChildren(zone)
      s.collapseToEnd()
      document.execCommand('insertText', false, 'x')
      document.execCommand('delete')
      zone.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', ctrlKey: true, bubbles: true }))
      try {
        await attendre(() => !document.querySelector('.mc-zone'))
      } catch {
        erreurs.push(`pas refermé (texte changé ?) ${c} : ${document.querySelector('.mc-apercu-texte')?.textContent?.slice(0, 60)}`)
        document.querySelector('.mc-editeur')?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
        await attendre(() => !document.querySelector('.mc-zone')).catch(() => {})
      }
      n++
    }
    const apres = (window.__MB_JOURNAL__ || []).filter((j) => j.table === 'corrections_cours').length
    return { n, erreurs, ecritures: apres - avant }
  })
}

// ---------------------------------------------------------------------------------------------------------------

await mkdir(CAPTURES, { recursive: true })
const serveur = await demarrerServeur(BUILD, PORT)
const browser = await chromium.launch()

try {
  const sec = aide.sections(NIV, SLUG)
  const point3 = sec[2].id

  // =============================================================================================================
  console.log('1. Visiteur : rien du mode correction (requêtes réseau)')
  if (!SEUL) {
    const { ctx, page, erreurs, requetes } = await contexte(browser, { options: { anonyme: true } })
    await aller(page, `/${NIV}/${SLUG}#${point3}`)
    await page.waitForTimeout(800)
    verifier((await page.locator('.mc-entree').count()) === 0, 'visiteur : pas de bouton « Corriger ce texte »')
    verifier((await page.locator('.mc-cible, .mc-bandeau').count()) === 0, 'visiteur : aucun texte entouré, aucun bandeau')
    const morceaux = requetes.filter((u) => MORCEAUX.test(new URL(u).pathname))
    verifier(morceaux.length === 0, `visiteur : aucun morceau du mode correction téléchargé (${morceaux.join(', ')})`)
    await page.keyboard.press('Alt+KeyC')
    await page.waitForTimeout(300)
    verifier((await page.locator('.mc-bandeau').count()) === 0, 'visiteur : Alt + C sans effet')
    console.log(`   requêtes JS du visiteur : ${requetes.filter((u) => u.endsWith('.js')).length}`)
    verifier(erreurs.length === 0, `visiteur : 0 erreur console (${erreurs.slice(0, 2)})`)
    await ctx.close()
  }

  // =============================================================================================================
  console.log('2. Administrateur, 1 280 px clair : entrer, corriger, enregistrer')
  let valeurCorrigee = null
  let ciblePara = null
  if (!SEUL) {
    const { ctx, page, erreurs, requetes } = await contexte(browser)
    await aller(page, `/${NIV}/${SLUG}#${point3}`)
    await page.waitForSelector('.mc-entree', { timeout: 15000 })
    verifier(requetes.filter((u) => MORCEAUX.test(new URL(u).pathname)).length === 0, 'administrateur hors mode : aucun morceau chargé')
    const bouton = page.locator('.chapter-section.etape-active .mc-entree')
    verifier(await bouton.isVisible(), 'bouton « Corriger ce texte » en tête du point')
    verifier((await bouton.textContent()).includes('Corriger ce texte'), 'libellé du bouton')
    await capture(page, '01-bouton-entree', page.locator('.chapter-section.etape-active .section-head').locator('..'))
    // Alt + C
    await page.keyboard.press('Alt+KeyC')
    await page.waitForSelector('.mc-bandeau', { timeout: 10000 })
    verifier(true, 'Alt + C ouvre le mode correction')
    verifier(requetes.some((u) => MORCEAUX.test(new URL(u).pathname)), 'mode ouvert : morceaux chargés à la demande')
    const lien = page.locator('.mc-bandeau-lien')
    verifier((await lien.getAttribute('href')) === `/admin?onglet=corrections&chapitre=${NIV}/${SLUG}`, '« Mes corrections » → /admin?onglet=corrections&chapitre=…')
    verifier(/Mes corrections \(1\)/.test(await lien.textContent()), `« Mes corrections (1) » (${await lien.textContent()})`)
    verifier(/mise de côté/.test((await page.locator('.mc-mises-de-cote').textContent().catch(() => '')) ?? ''), 'bandeau « 1 correction mise de côté »')
    verifier((await page.locator('.mc-mises-de-cote a').getAttribute('href')) === `/admin?onglet=corrections&chapitre=${NIV}/${SLUG}`, 'mise de côté → /admin?onglet=corrections&chapitre=…')
    verifier((await bouton.textContent()).includes('Correction en cours'), 'bouton « Correction en cours »')
    // Terminer puis bouton.
    await page.locator('.mc-bandeau-terminer').click()
    await page.waitForSelector('.mc-bandeau', { state: 'detached' })
    verifier((await page.locator('.mc-cible').count()) === 0, '« Terminer les corrections » : plus aucun texte entouré')
    await bouton.click()
    await page.waitForSelector('.mc-bandeau')
    verifier((await page.locator('.chapter-section.etape-active .mc-cible').count()) > 5, 'bouton : textes entourés')
    if (await page.locator('.mc-aide').count()) await capture(page, '02-bandeau-aide')
    // Clavier : un texte entouré prend le focus et s'ouvre avec Entrée.
    ciblePara = await page.evaluate(() => {
      const el = [...document.querySelectorAll('.chapter-section.etape-active .mc-bloc .mc-cible')].find((e) => /\/blocks\/\d+\/text$/.test(e.dataset.mcCible) && e.closest('p'))
      return el?.dataset.mcCible ?? null
    })
    verifier(!!ciblePara, `paragraphe du point 3 trouvé (${ciblePara})`)
    const code = aide.texteDuCode(NIV, SLUG, ciblePara)
    await page.locator(`[data-mc-cible="${ciblePara}"]`).focus()
    await page.locator(`[data-mc-cible="${ciblePara}"]`).hover()
    await capture(page, '03-survol-bloc', page.locator(`[data-mc-cible="${ciblePara}"]`).locator('xpath=ancestor::div[contains(@class,"mc-bloc")][1]'))
    await page.keyboard.press('Enter')
    await page.waitForSelector('.mc-zone')
    verifier(await page.evaluate(() => document.activeElement?.classList.contains('mc-zone')), 'Entrée : éditeur ouvert, focus dans le texte')
    const largeurs = await page.evaluate(() => {
      const z = document.querySelector('.mc-zone')
      const p = z.closest('p')
      return { z: getComputedStyle(z).fontFamily, p: getComputedStyle(p).fontFamily, fz: getComputedStyle(z).fontSize, fp: getComputedStyle(p).fontSize }
    })
    verifier(largeurs.z === largeurs.p && largeurs.fz === largeurs.fp, `même police et même taille que le texte (${largeurs.z} ${largeurs.fz})`)
    verifier((await page.locator('.mc-zone .mc-jeton').count()) === (code.match(/\$[^$]+\$/g) ?? []).length, 'formules en jetons')
    verifier(!(await page.locator('.mc-zone').textContent()).includes('$'), 'aucun « $ » visible hors mode Code')
    // Gras : premier mot.
    await page.evaluate(() => {
      const z = document.querySelector('.mc-zone')
      const t = [...z.childNodes].find((n) => n.nodeType === 3 && n.data.trim())
      const r = document.createRange()
      const m = /\S+/.exec(t.data)
      r.setStart(t, m.index)
      r.setEnd(t, m.index + m[0].length)
      getSelection().removeAllRanges()
      getSelection().addRange(r)
    })
    await page.keyboard.press('Control+KeyB')
    await page.waitForTimeout(150)
    verifier((await page.locator('.mc-zone strong').count()) > 0, 'Ctrl + B : gras dans l’éditeur')
    verifier((await page.locator('.mc-apercu-texte strong').count()) > 0, 'aperçu élève en direct : gras')
    // Curseur à la fin, une phrase en plus, formule par la boîte (Ctrl + M).
    await page.evaluate(() => {
      const z = document.querySelector('.mc-zone')
      z.focus()
      const s = getSelection()
      s.selectAllChildren(z)
      s.collapseToEnd()
    })
    await page.keyboard.type(' On écrit aussi ')
    await page.keyboard.press('Control+KeyM')
    await page.waitForSelector('dialog.mc-boite-formule[open]')
    verifier(await page.evaluate(() => document.activeElement?.classList.contains('mc-champ-tex')), 'boîte Formule : focus dans le champ LaTeX')
    await page.locator('.mc-champ-tex').fill('\\dfrac{1}{2}')
    await page.waitForTimeout(150)
    verifier((await page.locator('.mc-apercu-formule .katex').count()) === 1, 'boîte Formule : aperçu KaTeX')
    await page.locator('.mc-touche[aria-label="racine carrée"]').click()
    await page.locator('.mc-champ-tex').press('x')
    verifier((await page.locator('.mc-champ-tex').inputValue()) === '\\dfrac{1}{2}\\sqrt{x}', `touche « racine carrée » (${await page.locator('.mc-champ-tex').inputValue()})`)
    await capture(page, '05-boite-formule', page.locator('dialog.mc-boite-formule'))
    await page.locator('.mc-champ-tex').fill('\\dfrac{1}{2}')
    await page.getByRole('button', { name: 'Valider', exact: true }).click()
    await page.waitForSelector('dialog.mc-boite-formule', { state: 'detached' })
    verifier((await page.locator('.mc-zone .mc-jeton[data-tex="\\\\dfrac{1}{2}"]').count()) === 1, 'formule insérée en jeton')
    // Clic sur le jeton : la boîte s'ouvre en modification (« Retirer la formule »), Annuler.
    await page.locator('.mc-zone .mc-jeton[data-tex="\\\\dfrac{1}{2}"]').click()
    await page.waitForSelector('dialog.mc-boite-formule[open]')
    verifier((await page.locator('.mc-champ-tex').inputValue()) === '\\dfrac{1}{2}', 'clic sur un jeton : boîte avec sa formule')
    verifier((await page.getByRole('button', { name: 'Retirer la formule' }).count()) === 1, '« Retirer la formule »')
    await page.keyboard.press('Escape')
    await page.waitForSelector('dialog.mc-boite-formule', { state: 'detached' })
    verifier((await page.locator('.mc-editeur').count()) === 1, 'Échap dans la boîte : l’éditeur reste ouvert')
    // Lien vers un chapitre.
    await page.evaluate(() => {
      const z = document.querySelector('.mc-zone')
      z.focus()
      const s = getSelection()
      s.selectAllChildren(z)
      s.collapseToEnd()
    })
    await page.keyboard.type(', voir ')
    await page.locator('.mc-outil', { hasText: 'Lien vers un chapitre' }).click()
    await page.waitForSelector('dialog.mc-boite-lien[open]')
    await page.locator('dialog.mc-boite-lien input[type="search"]').fill('médiane')
    await page.waitForSelector('.mc-resultat')
    const premier = page.locator('.mc-resultat').first()
    const titreRes = await premier.locator('.mc-resultat-titre').textContent()
    await premier.click()
    await page.locator('dialog.mc-boite-lien input[type="text"]').fill('la médiane')
    await capture(page, '06-boite-lien', page.locator('dialog.mc-boite-lien'))
    await page.getByRole('button', { name: 'Insérer le lien' }).click()
    await page.waitForSelector('dialog.mc-boite-lien', { state: 'detached' })
    verifier((await page.locator('.mc-zone .mc-jeton-lien').count()) === 1, `lien inséré en jeton (« ${titreRes} »)`)
    await page.keyboard.type('.')
    verifier((await page.locator('.mc-apercu-texte .katex').count()) >= 1 && (await page.locator('.mc-apercu-texte a.lien-chapitre').count()) === 1, 'aperçu : formule KaTeX et lien réel')
    verifier((await page.locator('.mc-lisibilite').count()) === 1, 'compteur de lisibilité affiché')
    const compte = await page.locator('.mc-lis-compte').textContent()
    verifier(/\d+ phrases? · \d+ mots?/.test(compte), `compteur : ${compte}`)
    await page.locator('.mc-zone').evaluate((z) => z.scrollIntoView({ block: 'start' }))
    await capture(page, '04-editeur-compteur-apercu', page.locator('.mc-editeur'))
    // Mode Code : la mini-syntaxe en clair, éditable.
    await page.locator('.mc-bascule input').check()
    await page.waitForSelector('.mc-zone-code')
    const enCode = await page.locator('.mc-zone-code').inputValue()
    verifier(enCode.includes('$\\dfrac{1}{2}$') && enCode.includes('|la médiane]]') && enCode.includes('**'), `mode Code : mini-syntaxe exacte (${enCode.slice(-90)})`)
    verifier((await page.locator('.mc-aide-code').count()) === 1, 'mode Code : aide')
    await capture(page, '07-mode-code', page.locator('.mc-editeur'))
    await page.locator('.mc-bascule input').uncheck()
    await page.waitForSelector('.mc-zone')
    // Ctrl + Z / Ctrl + Y
    await page.locator('.mc-zone').focus()
    const avantZ = await page.locator('.mc-apercu-texte').textContent()
    await page.keyboard.press('Control+KeyZ')
    await page.waitForTimeout(100)
    const apresZ = await page.locator('.mc-apercu-texte').textContent()
    await page.keyboard.press('Control+KeyY')
    await page.waitForTimeout(100)
    verifier(avantZ !== apresZ && (await page.locator('.mc-apercu-texte').textContent()) === avantZ, 'Ctrl + Z / Ctrl + Y')
    // Enregistrer (Ctrl + Entrée).
    await page.keyboard.press('Control+Enter')
    verifier(await fermeEditeur(page), 'Ctrl + Entrée : enregistré, éditeur fermé')
    const l = await derniere(page)
    verifier(l?.cible === ciblePara && l?.nature === 'texte', `insertion en base : cible ${l?.cible}, nature ${l?.nature}`)
    verifier(l?.empreinte === aide.empreinte(code) && l?.origine === code, 'empreinte et origine = texte du CODE')
    verifier(l?.niveau === NIV && l?.chapitre === SLUG && l?.auteur === UID, 'niveau, chapitre, auteur')
    verifier(/\*\*[^*]+\*\*/.test(l?.valeur ?? '') && l.valeur.includes('$\\dfrac{1}{2}$') && /\[\[4e\/statistique-descriptive#[^|\]]+\|la médiane\]\]/.test(l.valeur), `valeur : mini-syntaxe exacte (${(l?.valeur ?? '').slice(-110)})`)
    valeurCorrigee = l?.valeur
    await page.waitForTimeout(400)
    verifier((await page.locator(`[data-mc-cible="${ciblePara}"] a.lien-chapitre`).count()) === 1, 'page à jour : texte corrigé affiché')
    verifier((await page.locator('.mc-message').count()) === 1 && /Enregistré/.test(await page.locator('.mc-message').textContent()), 'message « Enregistré » + Annuler')
    verifier((await page.locator(`[data-mc-cible="${ciblePara}"] .mc-pastille-corrige`).count()) === 1, 'pastille « corrigé le … »')
    verifier(/Mes corrections \(2\)/.test(await page.locator('.mc-bandeau-lien').textContent()), '« Mes corrections (2) »')
    // Rechargement : toujours corrigé, mode toujours ouvert.
    await page.reload({ waitUntil: 'domcontentloaded' })
    await page.waitForSelector('.mc-bandeau', { timeout: 15000 })
    await page.waitForTimeout(600)
    verifier((await page.locator(`[data-mc-cible="${ciblePara}"] a.lien-chapitre`).count()) === 1, 'rechargement : texte corrigé')
    await largeurOk(page, '1 280 clair, mode correction')
    verifier(erreurs.length === 0, `1 280 clair : 0 erreur console (${erreurs.slice(0, 3)})`)
    await ctx.close()
  }

  // =============================================================================================================
  console.log('3. Visiteur : le texte corrigé, sans rien du mode correction')
  if (!SEUL) {
    const extra = [{ id: 'v-1', niveau: NIV, chapitre: SLUG, cible: ciblePara, nature: 'texte', empreinte: aide.empreinte(aide.texteDuCode(NIV, SLUG, ciblePara)), origine: aide.texteDuCode(NIV, SLUG, ciblePara), valeur: valeurCorrigee, etat: 'active', auteur: UID, cree_le: '2026-11-27T10:00:00+01:00' }]
    const { ctx, page, erreurs, requetes } = await contexte(browser, { options: { anonyme: true }, d: donnees(extra) })
    await aller(page, `/${NIV}/${SLUG}#${point3}`)
    await page.waitForTimeout(800)
    const txt = await page.locator('.chapter-section.etape-active .section-body').textContent()
    verifier(txt.includes('la médiane') && (await page.locator('.chapter-section.etape-active .section-body a.lien-chapitre', { hasText: 'la médiane' }).count()) === 1, 'visiteur : texte corrigé visible')
    verifier((await page.locator('.mc-entree, .mc-cible, .mc-bandeau').count()) === 0, 'visiteur : aucun bouton du mode correction')
    verifier(requetes.filter((u) => MORCEAUX.test(new URL(u).pathname)).length === 0, 'visiteur : aucun code du mode correction chargé')
    verifier(erreurs.length === 0, `visiteur : 0 erreur console (${erreurs.slice(0, 2)})`)
    await ctx.close()
  }

  // =============================================================================================================
  console.log('4. Ajout, masquage, historique, lexique, 3 phrases, Échap, brouillon (1 280 sombre)')
  if (!SEUL) {
    const { ctx, page, erreurs } = await contexte(browser, { sombre: true })
    await page.addInitScript(() => sessionStorage.setItem('mode-correction', '1'))
    await aller(page, `/${NIV}/${SLUG}#${point3}`, '.mc-bandeau')
    // Ajout au début du point.
    const ajout = page.locator('.chapter-section.etape-active .mc-ajout-bouton').first()
    await ajout.scrollIntoViewIfNeeded()
    await ajout.click()
    await page.waitForSelector('.mc-ajout-editeur .mc-zone')
    await page.keyboard.type('Un paragraphe ajouté pour les élèves.')
    await capture(page, '08-ajout-editeur', page.locator('.mc-ajout-editeur'))
    await page.keyboard.press('Control+Enter')
    await page.waitForSelector('.mc-ajout-editeur', { state: 'detached' })
    let l = await derniere(page)
    const blocs = `s:${point3}/blocks`
    verifier(l?.nature === 'ajout' && l?.cible === `${blocs}/apres/-1/1` && l?.valeur === 'Un paragraphe ajouté pour les élèves.', `ajout en base (${l?.cible})`)
    await page.waitForTimeout(400)
    const blocAjoute = page.locator('.chapter-section.etape-active .mc-bloc.est-ajout')
    verifier((await blocAjoute.count()) === 1, 'paragraphe ajouté marqué « ajouté »')
    // Modifier l'ajout.
    await ouvrir(page, `${blocs}/apres/-1/1`)
    await page.keyboard.press('End')
    await page.keyboard.type(' Bis.')
    await page.keyboard.press('Control+Enter')
    await fermeEditeur(page)
    l = await derniere(page)
    verifier(l?.nature === 'ajout' && l?.valeur?.endsWith('Bis.'), 'paragraphe ajouté modifiable')
    // Masquer un bloc.
    const iMasque = Number(/\/blocks\/(\d+)\//.exec(ciblePara)[1])
    const cadre = page.locator(`.mc-bloc[data-mc-bloc="${blocs}/${iMasque}"]`)
    await cadre.hover()
    await cadre.locator('.mc-bloc-outils button', { hasText: 'Masquer ce bloc' }).click()
    await page.waitForSelector('.mc-confirmation')
    await page.locator('.mc-confirmation .mc-rouge').click()
    await page.waitForTimeout(500)
    l = await derniere(page)
    verifier(l?.nature === 'masquer' && l?.cible === `${blocs}/${iMasque}/masque` && l?.valeur === 'oui', `masquage en base (${l?.cible})`)
    verifier((await page.locator(`.mc-bloc.est-masque[data-mc-bloc="${blocs}/${iMasque}"]`).count()) === 1, 'bloc masqué grisé + « Afficher ce bloc »')
    await page.evaluate(() => {
      document.querySelector('.chapter-section.etape-active .mc-bloc.est-ajout').scrollIntoView({ block: 'start' })
      window.scrollBy(0, -140)
    })
    await capture(page, '09-ajout-et-masque')
    await page.locator(`.mc-bloc.est-masque[data-mc-bloc="${blocs}/${iMasque}"] .mc-bande-masque button`).click()
    await page.waitForTimeout(500)
    l = await derniere(page)
    verifier(l?.nature === 'masquer' && l?.valeur === null, '« Afficher ce bloc » : valeur null')
    // Supprimer l'ajout.
    await page.locator('.mc-bloc.est-ajout').hover()
    await page.locator('.mc-bloc.est-ajout .mc-bloc-outils button', { hasText: 'Supprimer' }).click()
    await page.locator('.mc-confirmation .mc-rouge').click()
    await page.waitForTimeout(500)
    l = await derniere(page)
    verifier(l?.nature === 'ajout' && l?.valeur === null && (await page.locator('.mc-bloc.est-ajout').count()) === 0, 'paragraphe ajouté supprimé (valeur null)')
    // Un nouvel ajout au même endroit ne reprend pas le rang (ni l'historique) de l'ajout supprimé.
    await page.locator('.chapter-section.etape-active .mc-ajout-bouton').first().click()
    await page.waitForSelector('.mc-ajout-editeur .mc-zone')
    await page.keyboard.type('Un autre paragraphe.')
    await page.keyboard.press('Control+Enter')
    await page.waitForSelector('.mc-ajout-editeur', { state: 'detached' })
    l = await derniere(page)
    verifier(l?.nature === 'ajout' && l?.cible === `${blocs}/apres/-1/2`, `nouvel ajout : rang suivant (${l?.cible})`)
    await page.waitForTimeout(300)
    await page.locator('.mc-bloc.est-ajout').hover()
    await page.locator('.mc-bloc.est-ajout .mc-bloc-outils button', { hasText: 'Supprimer' }).click()
    await page.locator('.mc-confirmation .mc-rouge').click()
    await page.waitForTimeout(500)

    // Historique d'un texte : deux versions, revenir à l'origine, revenir à une version.
    const code = aide.texteDuCode(NIV, SLUG, ciblePara)
    await ouvrir(page, ciblePara)
    await page.keyboard.press('End')
    await page.keyboard.type(' Version un.')
    await page.keyboard.press('Control+Enter')
    await fermeEditeur(page)
    await ouvrir(page, ciblePara)
    await page.keyboard.press('End')
    await page.keyboard.type(' Version deux.')
    await page.keyboard.press('Control+Enter')
    await fermeEditeur(page)
    await page.locator(`.mc-bloc[data-mc-bloc="${blocs}/${iMasque}"]`).hover()
    await page.locator(`.mc-bloc[data-mc-bloc="${blocs}/${iMasque}"] .mc-bloc-outils button`, { hasText: 'Historique' }).click()
    await page.waitForSelector('dialog.mc-historique[open] .mc-version')
    await page.waitForTimeout(300)
    const nv = await page.locator('dialog.mc-historique .mc-version').count()
    verifier(nv >= 3, `historique : versions + texte d’origine (${nv})`)
    verifier(/vous/.test(await page.locator('dialog.mc-historique .mc-version-tete').first().textContent()), 'historique : auteur « vous »')
    await capture(page, '10-historique', page.locator('dialog.mc-historique'))
    await page.getByRole('button', { name: /Revenir au texte d.origine/ }).click()
    await page.waitForTimeout(500)
    l = await derniere(page)
    verifier(l?.cible === ciblePara && l?.valeur === null, '« Revenir au texte d’origine » : valeur null')
    await page.getByRole('button', { name: 'Revenir à cette version' }).first().click()
    await page.waitForTimeout(500)
    l = await derniere(page)
    verifier(l?.valeur?.endsWith('Version deux.'), '« Revenir à cette version »')
    await page.keyboard.press('Escape')
    await page.waitForSelector('dialog.mc-historique', { state: 'detached' })
    verifier(await page.evaluate((c) => document.activeElement?.dataset?.mcCible === c, ciblePara), 'historique fermé : focus rendu au texte')
    // Retour à l'origine par l'éditeur : valeur redevenue égale au code → valeur null.
    await ouvrir(page, ciblePara)
    await page.locator('.mc-bascule input').check()
    await page.locator('.mc-zone-code').fill(code)
    await page.locator('.mc-bascule input').uncheck()
    await page.locator('.mc-zone').focus()
    await page.keyboard.press('Control+Enter')
    await fermeEditeur(page)
    l = await derniere(page)
    verifier(l?.cible === ciblePara && l?.valeur === null, 'valeur redevenue égale au code → valeur null')

    // « 3 phrases ».
    const c3 = `s:${point3}/enTroisPhrases/0`
    if ((await page.locator(`[data-mc-cible="${c3}"]`).count()) > 0) {
      await ouvrir(page, c3)
      await page.keyboard.press('End')
      await page.keyboard.type(' Ajout.')
      await page.keyboard.press('Control+Enter')
      await fermeEditeur(page)
      l = await derniere(page)
      verifier(l?.cible === c3 && l?.valeur?.endsWith('Ajout.') && l?.origine === aide.texteDuCode(NIV, SLUG, c3), '« 3 phrases » corrigée (origine du code)')
    } else verifier(false, '« 3 phrases » : texte entouré dans le point')

    // Échap + brouillon.
    const cEss = `s:${point3}/essentiel/0`
    await ouvrir(page, cEss)
    await page.keyboard.press('End')
    await page.keyboard.type(' Brouillon.')
    await page.keyboard.press('Escape')
    verifier(await fermeEditeur(page), 'Échap : éditeur fermé sans enregistrer')
    verifier((await derniere(page))?.cible !== cEss, 'Échap : rien écrit en base')
    await page.reload({ waitUntil: 'domcontentloaded' })
    await page.waitForSelector('.mc-bandeau')
    await page.waitForTimeout(500)
    await ouvrir(page, cEss)
    verifier((await page.locator('.mc-info', { hasText: 'Brouillon retrouvé' }).count()) === 1, 'brouillon retrouvé après rechargement')
    verifier((await page.locator('.mc-apercu-texte').textContent()).includes('Brouillon.'), 'brouillon : texte gardé')
    await page.getByRole('button', { name: 'Annuler les changements' }).click()
    await fermeEditeur(page)
    verifier(await page.evaluate(() => !Object.keys(localStorage).some((k) => k.startsWith('correction:brouillon:') && k.includes('essentiel'))), '« Annuler les changements » : brouillon oublié')

    // Lexique (onglet Réviser).
    await page.goto(`${BASE}/${NIV}/${SLUG}#reviser`)
    await page.waitForSelector('.mc-bandeau')
    await page.waitForTimeout(600)
    const cLex = await page.evaluate(() => document.querySelector('[data-mc-cible^="lexique:"][data-mc-cible$="/definition"]')?.dataset.mcCible ?? null)
    verifier(!!cLex, `lexique : définition entourée (${cLex})`)
    verifier((await page.locator('.mc-cartes [data-mc-cible*="/cartes/"]').count()) > 0, 'Réviser : cartes « Teste-toi » (question et réponse) entourées')
    if (cLex) {
      await page.locator(`[data-mc-cible="${cLex}"]`).scrollIntoViewIfNeeded()
      await ouvrir(page, cLex)
      await page.keyboard.press('End')
      await page.keyboard.type(' Précision.')
      await page.keyboard.press('Control+Enter')
      await fermeEditeur(page)
      l = await derniere(page)
      verifier(l?.cible === cLex && l?.valeur?.endsWith('Précision.') && l?.origine === aide.texteDuCode(NIV, SLUG, cLex), 'mot du cours corrigé (origine du code)')
    }
    await largeurOk(page, '1 280 sombre')
    verifier(erreurs.length === 0, `1 280 sombre : 0 erreur console (${erreurs.slice(0, 3)})`)
    await ctx.close()
  }

  // =============================================================================================================
  console.log('5. 0018 absente')
  if (!SEUL) {
    const { ctx, page, erreurs } = await contexte(browser, { options: { sans0018: true } })
    await page.addInitScript(() => sessionStorage.setItem('mode-correction', '1'))
    await aller(page, `/${NIV}/${SLUG}#${point3}`, '.mc-bandeau')
    await ouvrir(page, ciblePara)
    await page.keyboard.press('End')
    await page.keyboard.type(' Essai.')
    await page.keyboard.press('Control+Enter')
    await page.waitForSelector('.mc-editeur .mc-erreur', { timeout: 8000 }).catch(() => {})
    const msg = (await page.locator('.mc-editeur .mc-erreur').textContent().catch(() => '')) ?? ''
    verifier(/collez le fichier 0018/.test(msg), `0018 absente : message « collez 0018 » (${msg.slice(0, 60)})`)
    verifier((await page.locator('.mc-editeur').count()) === 1, '0018 absente : l’éditeur reste ouvert (rien de perdu)')
    verifier(erreurs.length === 0, `0018 absente : 0 erreur console (${erreurs.slice(0, 2)})`)
    await ctx.close()
  }

  // =============================================================================================================
  console.log('6. Aller-retour sans perte (3 chapitres)')
  if (!SEUL || SEUL === "6") {
    const { ctx, page, erreurs } = await contexte(browser, { dsf: 1 })
    await page.addInitScript(() => sessionStorage.setItem('mode-correction', '1'))
    // Journal des changements d'adresse (diagnostic : un point qui change pendant le parcours).
    await page.addInitScript(() => {
      window.__nav = []
      for (const m of ['pushState', 'replaceState']) {
        const o = history[m].bind(history)
        history[m] = (s, t, u) => {
          window.__nav.push(`${m} ${u} ${(new Error().stack || '').split('\n').slice(2, 6).join(' | ')}`)
          return o(s, t, u)
        }
      }
      window.addEventListener('hashchange', () => window.__nav.push(`hashchange ${location.hash}`))
    })
    for (const [niv, slug] of CHAPITRES) {
      await aller(page, `/${niv}/${slug}#${aide.sections(niv, slug)[0].id}`, '.mc-bandeau')
      // DOM de l'éditeur (rendreDom → lireDom → serialiser) sur TOUTES les cibles du chapitre.
      await ouvrir(page, await page.evaluate(() => [...document.querySelectorAll('.chapter-section.etape-active .mc-cible')].find((e) => e.getClientRects().length).dataset.mcCible))
      await page.keyboard.press('Escape')
      await fermeEditeur(page)
      const toutes = aide.ciblesAvecTexte(niv, slug)
      const pertes = await page.evaluate((liste) => liste.filter((x) => window.__mcAllerRetour(x.texte) !== x.texte).map((x) => x.cible), toutes)
      verifier(pertes.length === 0, `${niv}/${slug} : DOM de l'éditeur sans perte sur ${toutes.length} cibles (${pertes.slice(0, 3)})`)
      // Interface : chaque point, chaque texte entouré visible.
      let total = 0
      const pb = []
      let ecritures = 0
      for (const s of aide.sections(niv, slug)) {
        await page.evaluate((id) => (location.hash = id), s.id)
        // Attendre que le point soit VRAIMENT affiché (sinon les textes du point d'avant sont parcourus, puis cachés).
        await page.waitForFunction((id) => document.getElementById(id)?.classList.contains('etape-active'), s.id, { timeout: 15000 })
        await page.waitForTimeout(250)
        await page.evaluate(() => (window.__nav = []))
        const r = await allerRetourInterface(page)
        if (r.erreurs.length) console.log(`   ${s.id} : adresse changée pendant le parcours ?`, await page.evaluate(() => window.__nav.slice(0, 6)))
        total += r.n
        ecritures += r.ecritures
        pb.push(...r.erreurs)
      }
      console.log(`   ${niv}/${slug} : ${toutes.length} cibles (DOM), ${total} textes ouverts dans l'interface`)
      verifier(pb.length === 0 && ecritures === 0 && total > 50, `${niv}/${slug} : ${total} textes ouverts / frappe / effacée / Ctrl + Entrée sans rien écrire (${ecritures} écritures ; ${pb.slice(0, 3)})`)
    }
    verifier(erreurs.length === 0, `aller-retour : 0 erreur console (${erreurs.slice(0, 3)})`)
    await ctx.close()
  }

  // =============================================================================================================
  for (const sombre of SEUL ? [] : [false, true]) {
    const nom = sombre ? 'sombre' : 'clair'
    console.log(`7. iPhone 13 ${nom}`)
    const { ctx, page, erreurs } = await contexte(browser, { mobile: true, sombre })
    await aller(page, `/${NIV}/${SLUG}#${point3}`)
    await page.waitForSelector('.mc-entree')
    await page.locator('.chapter-section.etape-active .mc-entree').click()
    await page.waitForSelector('.mc-bandeau')
    await page.waitForTimeout(400)
    await largeurOk(page, `iPhone ${nom} : mode correction`)
    await cibles44(page, '.mc-bandeau a, .mc-bandeau button, .chapter-section.etape-active .mc-crayon-bloc, .chapter-section.etape-active .mc-ajout-bouton, .mc-entree', `iPhone ${nom} : bandeau, crayons, ajout`)
    if (!sombre) await capture(page, '11-telephone-mode')
    // Crayon rond → menu du bloc.
    const cadre = page.locator(`.mc-bloc[data-mc-bloc="${ciblePara.replace(/\/text$/, '')}"]`)
    await cadre.scrollIntoViewIfNeeded()
    await cadre.locator('.mc-crayon-bloc').click()
    await page.waitForSelector('dialog.mc-menu-bloc[open]')
    await cibles44(page, 'dialog.mc-menu-bloc button', `iPhone ${nom} : menu du bloc`)
    await capture(page, `12-telephone-menu-${nom}`)
    await page.locator('dialog.mc-menu-bloc button', { hasText: 'Corriger ce texte' }).click()
    await page.waitForSelector('.mc-editeur.mc-plein .mc-zone')
    await page.waitForTimeout(300)
    await cibles44(page, '.mc-plein-tete button, .mc-onglets button, .mc-plein .mc-barre button, .mc-plein .mc-bascule', `iPhone ${nom} : éditeur plein écran`)
    const plein = await page.evaluate(() => {
      const b = document.querySelector('.mc-editeur.mc-plein').getBoundingClientRect()
      return { w: Math.round(b.width), h: Math.round(b.height), W: innerWidth, H: innerHeight }
    })
    verifier(plein.w === plein.W && plein.h >= plein.H - 2, `iPhone ${nom} : éditeur plein écran (${JSON.stringify(plein)})`)
    await page.locator('.mc-zone').focus()
    await page.keyboard.press('End')
    await page.keyboard.type(' Néanmoins une phrase de plus.')
    await page.locator('.mc-conseils').click()
    verifier((await page.locator('.mc-plein .mc-lisibilite .mc-lis-manuel').count()) >= 1, `iPhone ${nom} : conseil « mot de manuel »`)
    await capture(page, `13-telephone-editeur-${nom}`)
    await page.locator('.mc-onglets-paire button', { hasText: 'Aperçu' }).click()
    verifier((await page.locator('.mc-plein .mc-apercu').count()) === 1, `iPhone ${nom} : onglet Aperçu`)
    await page.locator('.mc-onglets-paire button', { hasText: 'Modifier' }).click()
    await page.locator('.mc-plein .mc-barre .mc-outil').nth(1).click()
    await page.waitForSelector('dialog.mc-boite-formule[open]')
    await cibles44(page, 'dialog.mc-boite-formule button', `iPhone ${nom} : boîte Formule`)
    const feuille = await page.evaluate(() => {
      const b = document.querySelector('dialog.mc-boite-formule').getBoundingClientRect()
      return { bas: Math.round(b.bottom), H: innerHeight, w: Math.round(b.width), W: innerWidth }
    })
    verifier(Math.abs(feuille.bas - feuille.H) <= 2 && feuille.w === feuille.W, `iPhone ${nom} : boîte Formule en feuille du bas (${JSON.stringify(feuille)})`)
    await capture(page, `14-telephone-formule-${nom}`)
    await page.keyboard.press('Escape')
    await page.waitForSelector('dialog.mc-boite-formule', { state: 'detached' })
    // Annuler : confirmation, puis abandon.
    await page.locator('.mc-plein-tete button', { hasText: 'Annuler' }).click()
    await page.locator('.mc-confirmer .mc-rouge').click()
    verifier(await fermeEditeur(page), `iPhone ${nom} : Annuler → confirmation → fermé`)
    await largeurOk(page, `iPhone ${nom} : après l’éditeur`)
    verifier(erreurs.length === 0, `iPhone ${nom} : 0 erreur console (${erreurs.slice(0, 3)})`)
    await ctx.close()
  }
} finally {
  await browser.close()
  serveur.close()
}

console.log(`\n${ok} vérifications réussies, ${echecs.length} échec(s). Captures : ${CAPTURES}`)
if (echecs.length) process.exit(1)
