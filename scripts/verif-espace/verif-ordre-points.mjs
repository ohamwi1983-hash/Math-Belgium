/*
 * « Mon ordre des points » (décision du professeur du 12/12/2026, migration 0023) — vérification Playwright.
 * NON importé par l'application. Usage :
 *   NODE_ENV=development VITE_SUPABASE_URL=https://faux.supabase.co VITE_SUPABASE_ANON_KEY=sb_publishable_faux \
 *     npx vite build --mode test --outDir <build>
 *   PORT_VERIF=5681 node scripts/verif-espace/verif-ordre-points.mjs <build> [dossier des captures]
 * Faux client : `faux-supabase.js` (colonne `ordre_points`, clé `points` de la page, option `sans0023`), données `donnees.mjs`.
 * Renumérotation du 12/12/2026 : le point 5 du site devient « Point 1 », le point masqué n'a pas de numéro, les renvois du
 * cours suivent (« du point 1 » → « du point 2 »), le papier du professeur suit son ordre sans le point masqué.
 * Redécoupage du 16/12/2026 (16 points) : même scénario, point 5 « Changement de base » en tête, point 2 « Le graphique » masqué.
 * Parcours (6e (6h), « Fonctions logarithmes », classe 6e B) : le professeur range les points dans « Mon profil » (point 5 en
 * tête — souris ET clavier —, point 2 masqué, glisser-déposer annulé), enregistre, relit après rechargement ; projection
 * (lanceur : ordre, masqué absent, « Montrer les points masqués », diapos dans l'ordre avec « Point 5 » en premier) ; page du
 * chapitre du professeur (ordre, masqué signalé, point suivant) ; carnet qui publie la page de la 6e B avec les points ;
 * élève avec le code (ordre, masqué absent, `#caracteristiques-graphiques` → carte, progression sur 15 points) ; visiteur inchangé ; sans 0023
 * (rien ne casse) ; iPhone 13 et 1 280 × 800, clair et sombre ; cibles ≥ 44 px ; `scrollWidth` = largeur ; 0 erreur console.
 */
import { mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { navigateur } from '../verif-projection/commun.mjs'
import { demarrerServeur } from './serveur.mjs'
import { C6B, CODE_6B, MAINTENANT, UID, donnees } from './donnees.mjs'

const ICI = dirname(fileURLToPath(import.meta.url))
const FAUX = join(ICI, 'faux-supabase.js')
const BUILD = process.argv[2]
const CAPTURES = process.argv[3] || join(ICI, 'captures-ordre-points')
const PORT = Number(process.env.PORT_VERIF) || 5681
const BASE = `http://localhost:${PORT}`
if (!BUILD) {
  console.error('Usage : node scripts/verif-espace/verif-ordre-points.mjs <build> [captures]')
  process.exit(1)
}

let ok = 0
const echecs = []
function verifier(cond, quoi) {
  if (cond) ok++
  else {
    echecs.push(quoi)
    console.log(`  ✗ ${quoi}`)
  }
}

const CH = '/6e-6h/fonctions-logarithmes'
const CLE = '6e-6h/fonctions-logarithmes'
// Redécoupage du 16/12/2026 : 16 points. Même scénario qu'avant : le point 5 du site en tête, le point 2 masqué.
const SITE = ['definir-logarithme', 'caracteristiques-graphiques', 'echelle-logarithmique', 'calculer-logarithmes', 'changement-de-base', 'logarithme-neperien', 'equations', 'inequations', 'deriver-logarithmes', 'croissances-comparees', 'exprimer-avec-exp', 'parametres', 'hyperboliques', 'graphique', 'etude', 'problemes']
const PREMIER = 'changement-de-base'
const MASQUE = 'caracteristiques-graphiques'
const ORDRE = [PREMIER, ...SITE.filter((x) => x !== PREMIER)]
// Renumérotation (12/12/2026) : numéros du professeur ; 0 = point masqué, sans numéro (pastille « – »).
const NUM_PROF = [1, 2, 0, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]
const NUM_ELEVE = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]
const NUM_SITE = JSON.stringify(SITE.map((_, i) => i + 1))

async function contexte(browser, { tables, anonyme = false, options = {}, mobile = false, sombre = false, code = null, annee = '6e-6h' } = {}) {
  const ctx = await browser.newContext({
    viewport: mobile ? { width: 390, height: 844 } : { width: 1280, height: 800 },
    deviceScaleFactor: 2,
    isMobile: mobile,
    hasTouch: mobile,
    colorScheme: sombre ? 'dark' : 'light',
    locale: 'fr-BE',
    timezoneId: 'Europe/Brussels',
  })
  const d = donnees()
  if (tables) d.tables = tables
  await ctx.addInitScript(`window.__MB_DONNEES__ = ${JSON.stringify(d)}; window.__MB_OPTIONS__ = ${JSON.stringify({ anonyme, ...options })};`)
  await ctx.addInitScript({ path: FAUX })
  await ctx.addInitScript(
    `try { if (!sessionStorage.getItem('verif:init')) { sessionStorage.setItem('verif:init', '1'); localStorage.setItem('accueil:visite', '1'); localStorage.setItem('projection:visite', '1'); localStorage.setItem('accueil:annee', '${annee}');
      ${code ? `localStorage.setItem('classe:code', '${code}');` : ''}
      ${anonyme ? '' : `localStorage.setItem('math-belgium-auth', '{"faux":true}');`} } } catch {}`,
  )
  const page = await ctx.newPage()
  await page.clock.setFixedTime(new Date(MAINTENANT))
  const erreurs = []
  page.on('console', (m) => {
    if (m.type() === 'error' && !/favicon|ERR_INVALID_URL|Failed to load resource/.test(m.text())) erreurs.push(m.text())
  })
  page.on('pageerror', (e) => erreurs.push(String(e)))
  return { ctx, page, erreurs }
}

async function aller(page, chemin, attendre) {
  await page.goto(`${BASE}${chemin}`, { waitUntil: 'domcontentloaded' })
  if (attendre) await page.waitForSelector(attendre, { timeout: 30000, state: 'attached' })
  await page.waitForTimeout(700)
}

async function largeurOk(page, quoi) {
  const r = await page.evaluate(() => ({ s: document.documentElement.scrollWidth, w: window.innerWidth }))
  verifier(r.s <= r.w, `${quoi} : scrollWidth ${r.s} ≤ largeur ${r.w}`)
}

/** Cibles visibles trop petites (< 44 px) dans un sélecteur. */
async function cibles(page, selecteur, quoi) {
  const petites = await page.$$eval(selecteur, (els) =>
    els
      .filter((e) => e.offsetParent !== null)
      .map((e) => e.getBoundingClientRect())
      .filter((r) => r.width < 43.5 || r.height < 43.5)
      .map((r) => `${Math.round(r.width)}×${Math.round(r.height)}`),
  )
  verifier(petites.length === 0, `${quoi} : cibles ≥ 44 px (${petites.join(', ') || 'toutes'})`)
}

/** Données du faux client avec le réglage enregistré à l'étape 1 (les contextes ne partagent pas la base). */
function tablesAvecPoints() {
  const t = donnees().tables
  t.carnet_reglages.find((x) => x.proprietaire === UID).ordre_points = { [CLE]: { ordre: ORDRE, masques: [MASQUE] } }
  return t
}

const db = (page) => page.evaluate(() => window.__MB_FAUX_DB__())
const pointsDuProfil = (page) => page.$$eval('.ordre-points-liste .ordre-point', (ls) => ls.map((l) => l.getAttribute('data-point')))
/** Liste des points de la carte du chapitre : numéros (pastilles / sr-only) et signal « masqué ». */
const carte = (page) =>
  page.$$eval('#panneau-apprendre .etape-lien', (ls) =>
    ls.map((l) => ({
      id: decodeURIComponent((l.getAttribute('href') || '').split('#')[1] || ''),
      num: Number((l.querySelector('.etape-nom .sr-only')?.textContent || '').replace(/\D+/g, '')),
      masque: !!l.querySelector('.ge-pill-masque'),
    })),
  )

async function capture(page, nom, selecteur) {
  await page.waitForTimeout(250)
  if (selecteur) {
    const el = await page.$(selecteur)
    if (el) return el.screenshot({ path: join(CAPTURES, `${nom}.png`) })
  }
  await page.screenshot({ path: join(CAPTURES, `${nom}.png`), fullPage: false })
}

async function ouvrirPoints(page, { recharger = false } = {}) {
  if (recharger) {
    await page.reload({ waitUntil: 'domcontentloaded' })
    await page.waitForSelector('.ordre-liste', { timeout: 30000 })
    await page.waitForTimeout(700)
  } else await aller(page, '/profil#ordre-chapitres', '.ordre-liste')
  await page.waitForSelector('.ordre-points-bouton:not([disabled])', { timeout: 15000 })
  await page.click('.ordre-onglet:has-text("6e (6h)")')
  await page.waitForTimeout(200)
  await page.click('.ordre-ligne[data-slug="fonctions-logarithmes"] .ordre-points-bouton')
  await page.waitForSelector('.ordre-points-liste', { timeout: 10000 })
}

const browser = await navigateur()
const serveur = await demarrerServeur(BUILD, PORT)
await mkdir(CAPTURES, { recursive: true })
const tousErreurs = []
let tablesApresCarnet = null

try {
  /* ============================================================ 1. Professeur : réglage dans « Mon profil » */
  console.log('— professeur : réglage')
  {
    const { ctx, page, erreurs } = await contexte(browser)
    await ouvrirPoints(page)
    verifier(await page.evaluate(() => document.activeElement?.classList.contains('ordre-points-titre')), 'ouverture : focus sur le titre de la liste des points')
    verifier(JSON.stringify(await pointsDuProfil(page)) === JSON.stringify(SITE), 'avant : ordre du site')
    const libelles = await page.$$eval('.ordre-points-liste .ordre-point-num', (e) => e.map((x) => x.textContent.trim()))
    verifier(libelles[4] === 'Point 5', `libellé « Point 5 — … » (${libelles[4]})`)
    // Point 5 en tête : deux fois à la souris, deux fois au clavier (le focus suit le point).
    for (let i = 0; i < 2; i++) {
      await page.click(`.ordre-point[data-point="${PREMIER}"] [data-quoi="monter"]`)
      await page.waitForTimeout(80)
    }
    const focusSouris = await page.evaluate(() => document.activeElement?.closest('.ordre-point')?.getAttribute('data-point') + '|' + document.activeElement?.getAttribute('data-quoi'))
    verifier(focusSouris === `${PREMIER}|monter`, `souris : le focus suit le point (${focusSouris})`)
    for (let i = 0; i < 2; i++) {
      await page.keyboard.press('Enter')
      await page.waitForTimeout(80)
    }
    const focusClavier = await page.evaluate(() => document.activeElement?.closest('.ordre-point')?.getAttribute('data-point') + '|' + document.activeElement?.getAttribute('data-quoi'))
    verifier(focusClavier === `${PREMIER}|descendre`, `clavier : arrivé en tête, focus passé à « Descendre » (${focusClavier})`)
    verifier(JSON.stringify(await pointsDuProfil(page)) === JSON.stringify(ORDRE), `point 5 en tête (${(await pointsDuProfil(page)).slice(0, 3)})`)
    const annonce = await page.textContent('.ordre-points [aria-live]')
    verifier(/: point 1, 1e sur 16/.test(annonce), `annonce aria-live : « … : point 1, 1e sur 16. » (${annonce})`)
    const libApres = await page.$$eval('.ordre-points-liste .ordre-point-num', (e) => e.map((x) => x.textContent.trim()))
    verifier(libApres[0] === 'Point 1' && libApres[1] === 'Point 2' && libApres[4] === 'Point 5', `renumérotation en direct : « Point 1 », « Point 2 »… (${libApres.slice(0, 5)})`)
    verifier(/n° 5 sur le site/.test(await page.textContent(`.ordre-point[data-point="${PREMIER}"]`)), 'ancien numéro en petit : « n° 5 sur le site »')
    // Masquer le point 2 (clavier : Tab jusqu'au bouton n'est pas nécessaire, on vise le bouton puis Espace).
    await page.focus(`.ordre-point[data-point="${MASQUE}"] [data-quoi="masquer"]`)
    await page.keyboard.press('Space')
    await page.waitForTimeout(100)
    verifier((await page.getAttribute(`.ordre-point[data-point="${MASQUE}"] [data-quoi="masquer"]`, 'aria-pressed')) === 'true', 'point 2 masqué (aria-pressed)')
    verifier(/masqué pour vos élèves/.test(await page.textContent(`.ordre-point[data-point="${MASQUE}"]`)), 'point 2 : « masqué pour vos élèves »')
    verifier(/masqué pour vos élèves/.test(await page.textContent('.ordre-points [aria-live]')), 'annonce du masquage')
    verifier((await page.textContent(`.ordre-point[data-point="${MASQUE}"] .ordre-point-num`)).trim() === 'Masqué, sans numéro', 'point masqué : « Masqué, sans numéro »')
    verifier((await page.textContent('.ordre-point[data-point="echelle-logarithmique"] .ordre-point-num')).trim() === 'Point 3', 'point suivant le masqué : « Point 3 » (le masqué ne compte pas)')
    verifier(!/garde son numéro/.test(await page.textContent('.ordre-points .ordre-etat')), 'phrase d’explication : plus « chaque point garde son numéro »')
    verifier((await page.textContent('.ordre-ligne[data-slug="fonctions-logarithmes"] .ordre-points-resume')).trim() === 'points : votre ordre, 1 masqué', 'résumé à côté du chapitre')
    verifier(!!(await page.$('.profil-carte-tete .profil-pastille.attention')), 'pastille « non enregistré »')
    // Glisser-déposer à la souris (puis on revient : Ctrl+Z n'existe pas, on redéplace). Depuis la renumérotation, chaque
    // ligne porte aussi « n° 5 sur le site » : la liste est plus haute que 800 px — fenêtre agrandie le temps du glisser
    // (sinon la cible est hors de l'écran quand le glisser commence).
    // 16 points depuis le redécoupage du 16/12/2026 : 2 000 px de haut.
    await page.setViewportSize({ width: 1280, height: 2000 })
    await page.evaluate(() => document.querySelector('.ordre-points-liste')?.scrollIntoView({ block: 'start' }))
    await page.dragAndDrop('.ordre-point[data-point="problemes"]', `.ordre-point[data-point="${PREMIER}"]`)
    await page.waitForTimeout(150)
    const glisse = await pointsDuProfil(page)
    verifier(glisse[0] === 'problemes', `glisser-déposer : « problèmes » en tête (${glisse.slice(0, 2)})`)
    await page.dragAndDrop('.ordre-point[data-point="problemes"]', '.ordre-point[data-point="etude"]')
    await page.waitForTimeout(150)
    if ((await pointsDuProfil(page))[15] !== 'problemes') {
      // Remettre « problèmes » en dernier avec « Descendre » si le dépôt l'a posé avant « étude ».
      while ((await pointsDuProfil(page))[15] !== 'problemes') {
        await page.click('.ordre-point[data-point="problemes"] [data-quoi="descendre"]')
        await page.waitForTimeout(60)
      }
    }
    verifier(JSON.stringify(await pointsDuProfil(page)) === JSON.stringify(ORDRE), 'après le glisser : ordre voulu rétabli')
    await page.setViewportSize({ width: 1280, height: 800 })
    await capture(page, 'profil-carte-ordinateur', '#ordre-chapitres')
    await capture(page, 'reglage-ordinateur', '.ordre-points')
    await cibles(page, '.ordre-points button', 'carte (ordinateur)')
    await largeurOk(page, 'carte, ordinateur')
    await page.click('.profil-actions .carnet-bouton.principal')
    await page.waitForSelector('.compte-message', { timeout: 10000 })
    const r = (await db(page)).carnet_reglages.find((x) => x.proprietaire === UID)
    verifier(JSON.stringify(r.ordre_points) === JSON.stringify({ [CLE]: { ordre: ORDRE, masques: [MASQUE] } }), `base : ordre_points écrit (${JSON.stringify(r.ordre_points)})`)
    verifier(r.ordre_chapitres === null, 'base : ordre des chapitres inchangé (NULL)')
    verifier(/projection/.test(await page.textContent('.compte-message')), 'message après « Enregistrer »')
    // Relu après rechargement.
    await ouvrirPoints(page, { recharger: true })
    verifier(JSON.stringify(await pointsDuProfil(page)) === JSON.stringify(ORDRE), 'rechargement : ordre relu depuis la base')
    verifier((await page.getAttribute(`.ordre-point[data-point="${MASQUE}"] [data-quoi="masquer"]`, 'aria-pressed')) === 'true', 'rechargement : masque relu')
    // Jamais tous masqués : avec un seul point visible, son bouton « Masquer » est désactivé.
    const restants = SITE.filter((x) => x !== MASQUE && x !== 'definir-logarithme')
    for (const p of restants) await page.click(`.ordre-point[data-point="${p}"] [data-quoi="masquer"]`)
    verifier(await page.isDisabled('.ordre-point[data-point="definir-logarithme"] [data-quoi="masquer"]'), 'un seul point visible : impossible de le masquer')
    await page.click('.profil-actions .carnet-bouton:has-text("Annuler")')
    await page.waitForTimeout(150)
    verifier(JSON.stringify(await page.$$eval('.ordre-point.masque', (l) => l.map((x) => x.getAttribute('data-point')))) === JSON.stringify([MASQUE]), 'Annuler : retour à l’enregistré')
    tousErreurs.push(...erreurs.map((e) => `profil : ${e}`))
    await ctx.close()
  }

  /* ============================================================ 2. Professeur : projection et page du chapitre */
  console.log('— professeur : projection, chapitre, carnet')
  {
    const { ctx, page, erreurs } = await contexte(browser, { tables: tablesAvecPoints() })
    // Le réglage enregistré à l'étape 1 n'est pas partagé entre contextes : posé dans la base du faux client.
    await aller(page, `${CH}#projeter`, '.lanceur-etapes')
    await page.waitForFunction(() => document.querySelector('.lanceur-etapes .lanceur-num')?.textContent.trim() === '1' && document.querySelector('.lanceur-etape')?.textContent.includes('Changement de base'), null, { timeout: 15000 })
    const nums = await page.$$eval('.lanceur-etapes .lanceur-num', (e) => e.map((x) => Number(x.textContent.trim())))
    verifier(JSON.stringify(nums) === JSON.stringify(NUM_ELEVE), `lanceur : points dans l'ordre, point 2 absent (${nums})`)
    verifier(/Montrer les points masqués \(1\)/.test(await page.textContent('.lanceur-montrer-masques')), 'lanceur : « Montrer les points masqués (1) »')
    await page.click('.lanceur-legende .lanceur-lien')
    await page.waitForTimeout(150)
    await page.click('.lanceur-montrer-masques')
    await page.waitForTimeout(150)
    const nums2 = await page.$$eval('.lanceur-etapes .lanceur-num', (e) => e.map((x) => x.textContent.trim()))
    verifier(JSON.stringify(nums2) === JSON.stringify(NUM_PROF.map((n) => (n ? String(n) : '–'))), `lanceur : points masqués montrés, le masqué sans numéro (${nums2})`)
    verifier(/masqué pour vos élèves/.test(await page.textContent('.lanceur-etape-masquee')), 'lanceur : point 2 signalé « masqué pour vos élèves »')
    verifier(!(await page.isChecked('.lanceur-etape-masquee input')), 'lanceur : le masqué n’est pas coché par « Tous »')
    await capture(page, 'lanceur-projection', '.lanceur')
    await page.click('.lanceur-montrer-masques')
    await page.waitForTimeout(100)
    const total = await page.textContent('.lanceur-total')
    verifier(/15 points/.test(total), `lanceur : 15 points cochés (${total})`)
    await largeurOk(page, 'lanceur')
    await page.click('.lanceur-lancer')
    await page.waitForURL(/\/projeter\?/, { timeout: 15000 })
    const url = new URL(page.url())
    verifier(url.searchParams.get('etapes') === ORDRE.filter((x) => x !== MASQUE).join(','), `adresse de la projection : étapes dans l'ordre, sans le masqué (${url.searchParams.get('etapes')})`)
    await page.waitForSelector('.diapo-etape', { timeout: 30000 })
    await page.waitForTimeout(800)
    const premiere = (await page.textContent('.diapo-etape')).trim()
    verifier(/^Point 1\b/.test(premiere), `première diapo : « Point 1 » (${premiere})`)
    await page.mouse.move(640, 700)
    await page.waitForTimeout(300)
    await page.screenshot({ path: join(CAPTURES, 'diapo-point-1.png') })
    const memo = await page.evaluate((k) => JSON.parse(localStorage.getItem(`projection:${k}`) || 'null'), CLE)
    verifier(memo && memo.etapes.length === 15 && !memo.etapes.includes(MASQUE), 'choix mémorisé du lanceur : des ids (15 points)')
    try {
      await page.evaluate(() => document.fullscreenElement && document.exitFullscreen())
    } catch {}

    // Page du chapitre du professeur.
    await aller(page, CH, '#panneau-apprendre .etape-lien')
    await page.waitForFunction(() => document.querySelector('#panneau-apprendre .etape-lien')?.getAttribute('href')?.endsWith("#changement-de-base"), null, { timeout: 15000 })
    const c = await carte(page)
    verifier(JSON.stringify(c.map((x) => x.num)) === JSON.stringify(NUM_PROF), `carte du professeur : ordre (${c.map((x) => x.num)})`)
    verifier(JSON.stringify(c.filter((x) => x.masque).map((x) => x.id)) === JSON.stringify([MASQUE]), 'carte du professeur : point 2 signalé « masqué pour vos élèves »')
    const parties = await page.$$eval('#panneau-apprendre .liste-partie', (e) => e.map((x) => x.textContent.trim()))
    verifier(parties.length === 6 && /Calculer/.test(parties[0]) && /Définir/.test(parties[1]) && /Calculer/.test(parties[2]), `parties regroupées par suites consécutives (${parties.length} : ${parties.map((p) => p.slice(0, 10))})`)
    await capture(page, 'chapitre-professeur-carte', '#panneau-apprendre')
    await aller(page, `${CH}#${PREMIER}`, `#${PREMIER}.etape-active`)
    const suivant = await page.getAttribute(`#${PREMIER} .nav-suiv`, 'aria-label')
    verifier(/Point suivant : 2\./.test(suivant ?? ''), `point 1 (ex-5) : « Point suivant : 2. … » (${suivant})`)
    verifier(/Point 1 ·/.test(await page.textContent(`#${PREMIER} .etape-meta-num`)), 'méta : « Point 1 · »')
    // Renvoi du cours traduit : « principe d'équivalence fondamental (point [[#definir-logarithme]]) » → point 2
    // (definir-logarithme est 2e dans l'ordre).
    await aller(page, `${CH}#calculer-logarithmes`, '#calculer-logarithmes.etape-active')
    const txtRenvoi = await page.textContent('#calculer-logarithmes')
    verifier(/fondamental \(point 2\)/.test(txtRenvoi) && !/fondamental \(point 1\)/.test(txtRenvoi), 'renvoi du cours : « fondamental (point 1) » devient « point 2 »')
    await page.evaluate(() => [...document.querySelectorAll('#calculer-logarithmes p')].find((p) => /fondamental \(point/.test(p.textContent))?.scrollIntoView({ block: 'center' }))
    await capture(page, 'renvoi-apres-professeur')
    // Papier du professeur : DOM dans son ordre, point masqué non imprimé.
    const dom = await page.$$eval('.page.chapter-main > .chapter-section[id]', (e) => e.map((x) => x.id))
    verifier(JSON.stringify(dom) === JSON.stringify(ORDRE), `papier : sections dans l'ordre du professeur (${dom.slice(0, 3)})`)
    verifier(await page.$eval(`#${MASQUE}`, (e) => e.classList.contains('no-export')), 'papier : point masqué marqué no-export')
    await page.emulateMedia({ media: 'print' })
    verifier(!(await page.isVisible(`#${MASQUE}`)), 'impression : point masqué non imprimé')
    const numsPapier = await page.$$eval('.page.chapter-main > .chapter-section .section-num', (e) => e.filter((x) => x.offsetParent).map((x) => x.textContent.trim()))
    verifier(JSON.stringify(numsPapier) === JSON.stringify(NUM_ELEVE.map(String)), `impression : numéros 1 à 15 (${numsPapier})`)
    await page.evaluate(() => document.querySelector('.page.chapter-main > .chapter-section[id]')?.scrollIntoView({ block: 'start' }))
    await capture(page, 'papier-professeur-impression')
    await page.emulateMedia({ media: 'screen' })
    await aller(page, `${CH}/imprimer`, '.imp-quoi')
    await page.waitForTimeout(2500)
    await capture(page, 'papier-professeur-apercu')
    await page.click('.imp-quoi input[value="points"]')
    await page.waitForSelector('.imp-points', { timeout: 15000 })
    await page.waitForTimeout(500)
    const impNums = await page.$$eval('.imp-points .imp-point-num', (e) => e.map((x) => x.textContent.trim()).filter((x) => /^\d+$/.test(x)))
    verifier(JSON.stringify(impNums) === JSON.stringify(NUM_ELEVE.map(String)), `panneau « Imprimer » : points 1 à 15 dans l'ordre, sans le masqué (${impNums})`)
    await capture(page, 'papier-professeur')
    await aller(page, `${CH}#${PREMIER}`, `#${PREMIER}.etape-active`)
    verifier(/Carte/.test(await page.textContent(`#${PREMIER} .nav-prec`)), 'point 5 (premier) : « ‹ Carte »')
    await aller(page, `${CH}#${MASQUE}`, `#${MASQUE}.etape-active`)
    verifier(/Masqué pour vos élèves/.test(await page.textContent(`#${MASQUE} .etape-masquee`)), 'point 2 ouvert : « Masqué pour vos élèves »')
    await capture(page, 'chapitre-professeur-point-masque')
    await largeurOk(page, 'chapitre du professeur')

    // Carnet : la page de la 6e B est publiée avec les points.
    await aller(page, '/carnet', null)
    await page.waitForFunction((id) => {
      const p = window.__MB_FAUX_DB__().pages_classe.find((x) => x.classe_id === id)
      return p && p.contenu && p.contenu.points
    }, C6B, { timeout: 30000 })
    const base = await db(page)
    const p6 = base.pages_classe.find((x) => x.classe_id === C6B)
    verifier(JSON.stringify(p6.contenu.points) === JSON.stringify({ [CLE]: { ordre: ORDRE, masques: [MASQUE] } }), 'carnet : page de la 6e B publiée avec les points')
    const autres = base.pages_classe.filter((x) => x.classe_id !== C6B)
    verifier(autres.every((p) => !p.contenu || !('points' in p.contenu)), 'carnet : classes d’une autre année sans points')
    verifier(!(await page.$('text=Page des élèves pas mise à jour')), 'carnet : aucune erreur de publication')
    tablesApresCarnet = base
    tousErreurs.push(...erreurs.map((e) => `professeur : ${e}`))
    await ctx.close()
  }

  /* ============================================================ 3. Élève avec le code (téléphone, clair puis sombre) */
  for (const sombre of [false, true]) {
    console.log(`— élève avec le code (${sombre ? 'sombre' : 'clair'})`)
    const { ctx, page, erreurs } = await contexte(browser, { tables: tablesApresCarnet, anonyme: true, mobile: true, sombre })
    await aller(page, `/classe?code=${CODE_6B}`, '.cl-classe-nom')
    const garde = await page.evaluate(() => JSON.parse(localStorage.getItem('classe:ordre-points') || 'null'))
    verifier(garde?.code === CODE_6B && garde.points?.[CLE]?.masques?.[0] === MASQUE, 'élève : points gardés sur l’appareil avec le code')
    const ecritures = await page.evaluate(() => (window.__MB_JOURNAL__ || []).filter((j) => j.op !== 'select' && !(j.op === 'rpc' && /^lire_/.test(j.table))))
    verifier(ecritures.length === 0, 'élève : rien n’est envoyé')
    await aller(page, CH, '#panneau-apprendre .etape-lien')
    const c = await carte(page)
    verifier(JSON.stringify(c.map((x) => x.num)) === JSON.stringify(NUM_ELEVE), `élève : ordre du professeur, point 2 absent (${c.map((x) => x.num)})`)
    verifier(c.every((x) => !x.masque), 'élève : aucun signal « masqué »')
    const tete = (await page.textContent('.ge-reprendre-titre')).trim()
    verifier(tete === '15 points à lire, un par écran', `élève : 15 points (${tete})`)
    await page.evaluate(() => document.querySelector('#panneau-apprendre')?.scrollIntoView({ block: 'start' }))
    if (!sombre) await capture(page, 'chapitre-eleve-carte')
    else await capture(page, 'chapitre-eleve-carte-sombre')
    await largeurOk(page, `élève, carte (${sombre ? 'sombre' : 'clair'})`)
    // Adresse d'un point masqué : retombe sur la carte, sans erreur.
    await aller(page, `${CH}#${MASQUE}`, '.chapter-layout')
    verifier((await page.getAttribute('.chapter-layout', 'data-vue')) === 'carte', `#${MASQUE} (masqué) : la carte`)
    // Point 5 : premier ; « Point suivant : 1. … » ; marquer compris → « 1 / 9 points ».
    await aller(page, `${CH}#${PREMIER}`, `#${PREMIER}.etape-active`)
    const ent = (await page.textContent('.etape-entete-texte p')).trim()
    verifier(/point 1 \/ 15/.test(ent) && !/1er sur/.test(ent), `en-tête d'étape : « point 1 / 15 » (${ent})`)
    await page.click(`#${PREMIER} .btn-compris`)
    await page.waitForTimeout(200)
    await aller(page, `${CH}#echelle-logarithmique`, '#echelle-logarithmique.etape-active')
    const prec = await page.getAttribute('#echelle-logarithmique .nav-prec', 'aria-label')
    verifier(/Point précédent : 2\./.test(prec ?? ''), `point 3 : précédent = point 2 (le masqué est sauté) (${prec})`)
    await aller(page, `${CH}#croissances-comparees`, '#croissances-comparees.etape-active')
    const txtProp = await page.textContent('#croissances-comparees')
    verifier(/vu au point «[\s\u00a0]/.test(txtProp), 'élève : renvoi vers le point masqué = son titre (« vu au point « … » »)')
    if (!sombre) {
      await page.evaluate(() => [...document.querySelectorAll('#croissances-comparees p')].find((p) => /vu au point/.test(p.textContent))?.scrollIntoView({ block: 'center' }))
      await capture(page, 'renvoi-masque-eleve')
    }
    await aller(page, CH, '#panneau-apprendre .etape-lien')
    const comptes = (await page.textContent('.ge-reprendre-lues'))?.trim()
    verifier(comptes === '1 / 15 points compris', `progression sur 15 points (${comptes})`)
    await cibles(page, '#panneau-apprendre .etape-lien', 'élève, liste des points')
    tousErreurs.push(...erreurs.map((e) => `élève : ${e}`))
    await ctx.close()
  }

  /* ============================================================ 4. Visiteur : rien ne change */
  console.log('— visiteur')
  {
    const { ctx, page, erreurs } = await contexte(browser, { anonyme: true })
    await aller(page, CH, '#panneau-apprendre .etape-lien')
    const c = await carte(page)
    verifier(JSON.stringify(c.map((x) => x.num)) === NUM_SITE, `visiteur : ordre du site (${c.map((x) => x.num)})`)
    verifier(c.every((x) => !x.masque), 'visiteur : rien de masqué')
    await aller(page, `${CH}#${MASQUE}`, `#${MASQUE}.etape-active`)
    verifier(!(await page.$('.etape-masquee')), 'visiteur : point 2 ouvert normalement')
    await aller(page, `${CH}#calculer-logarithmes`, '#calculer-logarithmes.etape-active')
    verifier(/fondamental \(point 1\)/.test(await page.textContent('#calculer-logarithmes')), 'visiteur : renvoi du cours inchangé (« fondamental (point 1) »)')
    await page.evaluate(() => [...document.querySelectorAll('#calculer-logarithmes p')].find((p) => /fondamental \(point/.test(p.textContent))?.scrollIntoView({ block: 'center' }))
    await capture(page, 'renvoi-avant-visiteur')
    tousErreurs.push(...erreurs.map((e) => `visiteur : ${e}`))
    await ctx.close()
  }

  /* ============================================================ 5. Sans 0023 : rien ne casse */
  console.log('— sans 0023')
  {
    const { ctx, page, erreurs } = await contexte(browser, { options: { sans0023: true } })
    await aller(page, '/profil#ordre-chapitres', '.ordre-liste')
    await page.waitForSelector('text=Appliquez la migration 0023', { timeout: 15000 })
    verifier(await page.isDisabled('.ordre-points-bouton >> nth=0'), 'sans 0023 : « Ordre des points » désactivé')
    verifier(!(await page.isDisabled('.ordre-fleche[data-sens="descendre"] >> nth=0')), 'sans 0023 : l’ordre des chapitres reste réglable')
    await aller(page, CH, '#panneau-apprendre .etape-lien')
    const c = await carte(page)
    verifier(JSON.stringify(c.map((x) => x.num)) === NUM_SITE, 'sans 0023 : page du chapitre dans l’ordre du site')
    await aller(page, '/carnet', null)
    await page.waitForFunction((id) => {
      const p = window.__MB_FAUX_DB__().pages_classe.find((x) => x.classe_id === id)
      return p && p.publie_le
    }, C6B, { timeout: 30000 }).catch(() => null)
    await page.waitForTimeout(1500)
    verifier(!(await page.$('text=Page des élèves pas mise à jour')), 'sans 0023 : publication sans erreur')
    tousErreurs.push(...erreurs.map((e) => `sans 0023 : ${e}`))
    await ctx.close()
  }
  {
    // Sans 0023 mais avec un réglage dans la ligne (illisible : colonne inconnue) : ordre du site.
    const { ctx, page, erreurs } = await contexte(browser, { options: { sans0023: true }, tables: tablesAvecPoints() })
    await aller(page, CH, '#panneau-apprendre .etape-lien')
    const c = await carte(page)
    verifier(JSON.stringify(c.map((x) => x.num)) === NUM_SITE, 'sans 0023 (colonne illisible) : ordre du site')
    tousErreurs.push(...erreurs.map((e) => `sans 0023 (2) : ${e}`))
    await ctx.close()
  }

  /* ============================================================ 6. Téléphone et thème sombre : carte de réglage, lanceur */
  for (const sombre of [false, true]) {
    console.log(`— téléphone, ${sombre ? 'sombre' : 'clair'}`)
    const { ctx, page, erreurs } = await contexte(browser, { mobile: true, sombre, tables: tablesAvecPoints() })
    await ouvrirPoints(page)
    await largeurOk(page, `carte de réglage, téléphone ${sombre ? 'sombre' : 'clair'}`)
    await cibles(page, '.ordre-points button', `carte de réglage, téléphone ${sombre ? 'sombre' : 'clair'}`)
    await cibles(page, '.ordre-points-bouton', 'bouton « Ordre des points », téléphone')
    const debord = await page.$$eval('.ordre-points-liste .ordre-point', (ls) => ls.filter((l) => l.scrollWidth > l.clientWidth + 1).length)
    verifier(debord === 0, 'téléphone : aucune ligne de point plus large que l’écran')
    await page.evaluate(() => document.querySelector('.ordre-points-zone')?.scrollIntoView({ block: 'start' }))
    await capture(page, `profil-carte-telephone${sombre ? '-sombre' : ''}`)
    await aller(page, `${CH}#projeter`, '.lanceur-etapes')
    await page.waitForFunction(() => document.querySelector('.lanceur-etapes .lanceur-num')?.textContent.trim() === '1' && document.querySelector('.lanceur-etape')?.textContent.includes('Changement de base'), null, { timeout: 15000 })
    await largeurOk(page, `lanceur, téléphone ${sombre ? 'sombre' : 'clair'}`)
    await cibles(page, '.lanceur-montrer-masques', 'lien « Montrer les points masqués »')
    await aller(page, CH, '#panneau-apprendre .etape-lien')
    await page.waitForFunction(() => document.querySelector('#panneau-apprendre .etape-lien')?.getAttribute('href')?.endsWith("#changement-de-base"), null, { timeout: 15000 })
    await largeurOk(page, `chapitre du professeur, téléphone ${sombre ? 'sombre' : 'clair'}`)
    tousErreurs.push(...erreurs.map((e) => `téléphone : ${e}`))
    await ctx.close()
  }
  {
    // Ordinateur, sombre : la carte avec la liste ouverte.
    const { ctx, page, erreurs } = await contexte(browser, { sombre: true })
    await ouvrirPoints(page)
    await largeurOk(page, 'carte, ordinateur sombre')
    await capture(page, 'profil-carte-ordinateur-sombre', '#ordre-chapitres')
    tousErreurs.push(...erreurs.map((e) => `sombre : ${e}`))
    await ctx.close()
  }

  verifier(tousErreurs.length === 0, `0 erreur console (${tousErreurs.slice(0, 3).join(' | ')})`)
} finally {
  await browser.close()
  serveur.close()
}

console.log(`\n${ok} vérifications réussies, ${echecs.length} échec(s).`)
for (const e of echecs) console.log(`  - ${e}`)
process.exit(echecs.length ? 1 : 0)
