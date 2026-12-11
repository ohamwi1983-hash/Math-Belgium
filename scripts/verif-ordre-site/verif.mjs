/*
 * « Mon ordre des chapitres » appliqué au SITE (décision du professeur du 11/12/2026) — vérification Playwright.
 * NON importé par l'application. Usage :
 *   NODE_ENV=development VITE_SUPABASE_URL=https://faux.supabase.co VITE_SUPABASE_ANON_KEY=sb_publishable_faux \
 *     npx vite build --mode test --outDir <build>
 *   node scripts/verif-ordre-site/verif.mjs <build> [dossier des captures]
 * Faux client : `scripts/verif-espace/faux-supabase.js` (données `donnees.mjs`, heure figée au vendredi 27/11/2026 10 h).
 * Parcours : visiteur (rien ne change) ; professeur connecté qui range sa 4e dans « Mon profil » puis enregistre (relu
 * après rechargement, accueil, page de chapitre, M'entraîner, Ma progression, plan, recherche) puis « Ne pas numéroter » ;
 * carnet qui publie l'ordre de la 6e avec la page de la 6e B ; élève (sans compte) qui entre le code : accueil, page de
 * chapitre, M'entraîner, Ma progression, plan, recherche dans l'ordre et les numéros du professeur — pour la 6e seulement —,
 * « ne pas numéroter », « Quitter cette classe » ; sans 0022 (publication qui retombe sans l'ordre, élève = site) ;
 * téléphone 390 × 844 ; 0 erreur console ; `scrollWidth` = largeur.
 */
import { chromium } from 'playwright'
import { mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { demarrerServeur } from '../verif-espace/serveur.mjs'
import { C6B, CODE_6B, MAINTENANT, UID, donnees } from '../verif-espace/donnees.mjs'

const ICI = dirname(fileURLToPath(import.meta.url))
const FAUX = join(ICI, '..', 'verif-espace', 'faux-supabase.js')
const BUILD = process.argv[2]
const CAPTURES = process.argv[3] || join(ICI, 'captures')
const PORT = Number(process.env.PORT_VERIF) || 5447
const BASE = `http://localhost:${PORT}`
if (!BUILD) {
  console.error('Usage : node scripts/verif-ordre-site/verif.mjs <build> [captures]')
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

const SITE_4E = ['fonction-second-degre', 'equations-inequations-second-degre', 'caracteristiques-fonctions-reference', 'statistique-descriptive', 'cercle-trigonometrique-triangles', 'calcul-vectoriel', 'geometrie-analytique-plane', 'geometrie-dans-espace']
const SITE_6E = ['fonctions-reciproques-cyclometriques', 'fonctions-exponentielles', 'fonctions-logarithmes', 'primitives-integrales', 'nombres-complexes', 'probabilites', 'analyse-combinatoire', 'variables-aleatoires', 'lieux-geometriques', 'coniques']
const ORDRE_6E = ['probabilites', 'analyse-combinatoire', 'fonctions-exponentielles', 'fonctions-logarithmes']
const ATTENDU_6E = [...ORDRE_6E, ...SITE_6E.filter((s) => !ORDRE_6E.includes(s))]

async function navigateur() {
  try {
    return await chromium.launch()
  } catch {
    const { default: c } = await import('@sparticuz/chromium')
    return chromium.launch({ executablePath: await c.executablePath(), args: c.args.filter((a) => a !== '--single-process'), headless: true })
  }
}

async function contexte(browser, { tables, anonyme = false, options = {}, annee = '4e', mobile = false, sombre = false, code = null } = {}) {
  const ctx = await browser.newContext({
    viewport: mobile ? { width: 390, height: 844 } : { width: 1280, height: 900 },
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
    `try { if (!sessionStorage.getItem('verif:init')) { sessionStorage.setItem('verif:init', '1'); localStorage.setItem('accueil:visite', '1'); localStorage.setItem('accueil:annee', '${annee}');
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

/** Liste des chapitres de l'année montrée à l'accueil : slugs, pastilles, « Chapitre n », note. */
async function accueil(page, niveau) {
  return page.evaluate((n) => {
    const bloc = document.querySelector(`[data-annee-bloc="${n}"].accueil-annee`)
    if (!bloc) return null
    const liens = [...bloc.querySelectorAll('.accueil-chapitres a')]
    return {
      slugs: liens.map((a) => a.getAttribute('href').split('/').pop()),
      pastilles: liens.map((a) => a.querySelector('.chapitre-pastille').textContent.trim()),
      nums: liens.map((a) => a.querySelector('.chapitre-num')?.textContent.trim() ?? null),
      note: bloc.querySelector('.accueil-ordre-note')?.textContent.trim() ?? null,
      ordre: bloc.querySelector('.accueil-chapitres')?.getAttribute('data-ordre'),
      visible: getComputedStyle(bloc.querySelector('.accueil-chapitres')).visibility,
    }
  }, niveau)
}

async function largeurOk(page, quoi) {
  const r = await page.evaluate(() => ({ s: document.documentElement.scrollWidth, w: window.innerWidth }))
  verifier(r.s <= r.w, `${quoi} : scrollWidth ${r.s} ≤ largeur ${r.w}`)
}

async function capture(page, nom) {
  // Barre du bas du téléphone (fixe) masquée le temps de la capture pleine page (sinon posée au milieu de la liste).
  await page.addStyleTag({ content: '.ge-barre { visibility: hidden !important; }' })
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.waitForTimeout(300)
  await page.screenshot({ path: join(CAPTURES, `${nom}.png`), fullPage: true })
  await page.addStyleTag({ content: '.ge-barre { visibility: visible !important; }' })
}

async function chercher(page, texte) {
  await page.fill('.recherche-champ input', '')
  await page.click('.recherche-champ input')
  await page.fill('.recherche-champ input', texte)
  await page.waitForSelector('.recherche-liste li', { timeout: 10000 })
  await page.waitForTimeout(300)
  return page.$$eval('.recherche-liste li', (lis) => lis.map((li) => ({ contexte: li.querySelector('.recherche-contexte')?.textContent.trim(), titre: li.querySelector('.recherche-titre')?.textContent.trim() })))
}

async function optionsEntrainer(page, niveau) {
  return page.$$eval(`#ge-ent-chapitre optgroup`, (gs, n) => {
    const labels = { '4e': '4e', '5e-4h': '5e (4h)', '5e-6h': '5e (6h)', '6e-6h': '6e (6h)' }
    const g = gs.find((x) => x.label === labels[n])
    return g ? [...g.querySelectorAll('option')].map((o) => ({ v: o.value.split('/')[1], t: o.textContent.trim() })) : null
  }, niveau)
}

const db = (page) => page.evaluate(() => window.__MB_FAUX_DB__())
const titreDe = (page, slug) => page.evaluate((s) => document.querySelector(`a[href$="/${s}"] .chapitre-titre`)?.textContent.trim(), slug)

const browser = await navigateur()
const serveur = await demarrerServeur(BUILD, PORT)
await mkdir(CAPTURES, { recursive: true })
const tousErreurs = []

try {
  /* ============================================================ 1. Visiteur : rien ne change */
  console.log('— visiteur')
  {
    const { ctx, page, erreurs } = await contexte(browser, { anonyme: true, annee: '4e' })
    await aller(page, '/', '.accueil-chapitres')
    const a = await accueil(page, '4e')
    verifier(JSON.stringify(a.slugs) === JSON.stringify(SITE_4E), 'visiteur : 4e dans l’ordre du site')
    verifier(a.pastilles.join(',') === '1,2,3,4,5,6,7,8', `visiteur : numéros du site (${a.pastilles})`)
    verifier(a.note === null, 'visiteur : pas de note sur l’ordre')
    verifier(a.ordre === 'site', 'visiteur : data-ordre="site"')
    verifier((await page.getAttribute('html', 'data-ordre-attente')) === null, 'visiteur : pas de filet anti-saut')
    await aller(page, '/4e/calcul-vectoriel', '.chapter-head')
    verifier((await page.textContent('.chapter-head .ecran-seul')).trim() === '4e — Chapitre 6', 'visiteur : page de chapitre « 4e — Chapitre 6 »')
    const r = await chercher(page, 'vectoriel')
    verifier(r.some((x) => x.contexte === 'Chapitre 6 · 4e'), `visiteur : recherche « Chapitre 6 · 4e » (${r.map((x) => x.contexte)})`)
    tousErreurs.push(...erreurs.map((e) => `visiteur : ${e}`))
    await ctx.close()
  }

  /* ============================================================ 2. Professeur connecté */
  console.log('— professeur')
  let tablesApresCarnet = null
  {
    const { ctx, page, erreurs } = await contexte(browser, { annee: '4e' })
    await aller(page, '/', '.accueil-chapitres')
    await page.waitForTimeout(800)
    const avant = await accueil(page, '4e')
    verifier(JSON.stringify(avant.slugs) === JSON.stringify(SITE_4E) && avant.note === null, 'professeur sans ordre : ordre du site, pas de note')
    await capture(page, 'professeur-accueil-avant')

    // Ranger la 4e : « Géométrie dans l'espace » en tête (7 × « Monter »).
    await aller(page, '/profil#ordre-chapitres', '.ordre-liste')
    for (let i = 0; i < 7; i++) {
      await page.click('.ordre-ligne[data-slug="geometrie-dans-espace"] [data-sens="monter"]')
      await page.waitForTimeout(80)
    }
    await page.click('.profil-actions .carnet-bouton.principal')
    await page.waitForSelector('.compte-message', { timeout: 10000 })
    const message = await page.textContent('.compte-message')
    verifier(/Le site/.test(message), `enregistré : le message parle du site (${message.slice(0, 60)}…)`)
    const reglages = (await db(page)).carnet_reglages.find((r) => r.proprietaire === UID)
    const ATTENDU_4E = ['geometrie-dans-espace', ...SITE_4E.slice(0, 7)]
    verifier(JSON.stringify(reglages.ordre_chapitres?.['4e']) === JSON.stringify(ATTENDU_4E), `enregistrement : ordre écrit dans carnet_reglages (${JSON.stringify(reglages.ordre_chapitres)})`)
    verifier(reglages.ordre_sans_numero === false, 'enregistrement : numérotés')
    // Relu après rechargement (la base, pas l'état de la page).
    await page.reload({ waitUntil: 'domcontentloaded' })
    await page.waitForSelector('.ordre-liste', { timeout: 30000 })
    await page.waitForTimeout(800)
    const relu = await page.$$eval('.ordre-ligne', (ls) => ls.map((l) => l.getAttribute('data-slug')))
    verifier(JSON.stringify(relu) === JSON.stringify(ATTENDU_4E), 'rechargement de /profil : ordre relu depuis la base')

    // Accueil (navigation interne puis rechargement : l'ordre arrive après la lecture du compte).
    await aller(page, '/', '.accueil-chapitres')
    await page.waitForFunction(() => document.querySelector('[data-annee-bloc="4e"] .accueil-chapitres')?.getAttribute('data-ordre') === 'perso', null, { timeout: 15000 })
    const apres = await accueil(page, '4e')
    verifier(JSON.stringify(apres.slugs) === JSON.stringify(ATTENDU_4E), `accueil du professeur : 4e dans son ordre (${apres.slugs[0]}…)`)
    verifier(apres.pastilles.join(',') === '1,2,3,4,5,6,7,8' && apres.nums[0] === 'Chapitre 1', 'accueil : « Chapitre 1 » = géométrie dans l’espace')
    verifier(/Dans votre ordre des chapitres, avec vos numéros/.test(apres.note ?? ''), `accueil : note du professeur (${apres.note})`)
    const a6 = await accueil(page, '6e-6h')
    verifier(JSON.stringify(a6.slugs) === JSON.stringify(SITE_6E) && a6.note === null, 'accueil : 6e non rangée = ordre du site, sans note')
    await capture(page, 'professeur-accueil-apres')

    await aller(page, '/4e/geometrie-dans-espace', '.chapter-head')
    await page.waitForFunction(() => document.querySelector('.chapter-head .ecran-seul')?.textContent.includes('Chapitre 1'), null, { timeout: 15000 })
    verifier((await page.textContent('.chapter-head .ecran-seul')).trim() === '4e — Chapitre 1', 'page de chapitre : « 4e — Chapitre 1 » à l’écran')
    verifier((await page.textContent('.chapter-head .impression-seule')).trim() === '4e — Chapitre 1', 'impression : numéro du professeur (inchangé)')
    await capture(page, 'professeur-chapitre')
    await aller(page, '/4e/calcul-vectoriel#norme', '.cote-titre .eyebrow')
    await page.waitForTimeout(800)
    verifier((await page.textContent('.cote-titre .eyebrow')).trim() === '4e · chapitre 7', `colonne d’une étape : « 4e · chapitre 7 » (${(await page.textContent('.cote-titre .eyebrow')).trim()})`)

    const r = await chercher(page, 'vectoriel')
    verifier(r.some((x) => x.contexte === 'Chapitre 7 · 4e'), `recherche : « Chapitre 7 · 4e » (${r.map((x) => x.contexte)})`)
    await aller(page, '/entrainer?niveau=4e&chapitre=calcul-vectoriel', '#ge-ent-chapitre')
    const o = await optionsEntrainer(page, '4e')
    verifier(o?.[0].v === 'geometrie-dans-espace' && o[0].t.startsWith('1. ') && o[6].t.startsWith('7. Calcul'), `M’entraîner : liste dans son ordre (${o?.[0].t} … ${o?.[6].t})`)
    const o6 = await optionsEntrainer(page, '6e-6h')
    verifier(o6?.[0].v === SITE_6E[0] && !/^\d+\./.test(o6[0].t), 'M’entraîner : 6e inchangée (titres seuls)')
    await aller(page, '/suivi?niveau=4e', '.suivi-onglets')
    const onglets = await page.$$eval('.suivi-onglet', (b) => b.map((x) => x.textContent.trim()))
    verifier(/^1Géométrie dans l/.test(onglets[0]) && /^7Calcul vectoriel/.test(onglets[6]), `Ma progression : onglets dans son ordre (${onglets[0]}, ${onglets[6]})`)
    await aller(page, '/suivi/plan', 'form.plan-formulaire')
    await page.selectOption('form.plan-formulaire select >> nth=0', '4e')
    await page.waitForTimeout(300)
    const plan = await page.$$eval('form.plan-formulaire select >> nth=1', (s) => [...s[0].options].map((o) => o.textContent.trim()))
    verifier(/^1\. Géométrie dans l/.test(plan[0]) && /^7\. Calcul vectoriel/.test(plan[6]), `plan : chapitres dans son ordre (${plan[0]})`)

    // « Ne pas numéroter » : titres seuls sur le site.
    await aller(page, '/profil#ordre-chapitres', '.ordre-liste')
    await page.check('.ordre-case input')
    await page.click('.profil-actions .carnet-bouton.principal')
    await page.waitForSelector('.compte-message', { timeout: 10000 })
    await aller(page, '/', '.accueil-chapitres')
    await page.waitForFunction(() => document.querySelector('[data-annee-bloc="4e"] .accueil-chapitres')?.getAttribute('data-ordre') === 'perso', null, { timeout: 15000 })
    const sansNum = await accueil(page, '4e')
    verifier(JSON.stringify(sansNum.slugs) === JSON.stringify(ATTENDU_4E), 'ne pas numéroter : ordre gardé')
    verifier(sansNum.nums.every((n) => n === null) && sansNum.pastilles.every((p) => p === ''), 'ne pas numéroter : aucun « Chapitre n », pastilles sans numéro')
    verifier(/sans numéros/.test(sansNum.note ?? ''), `ne pas numéroter : note (${sansNum.note})`)
    const a6b = await accueil(page, '6e-6h')
    verifier(a6b.pastilles[0] === '1' && a6b.nums[0] === 'Chapitre 1', 'ne pas numéroter : 6e non rangée garde les numéros du site')
    await capture(page, 'professeur-accueil-sans-numeros')
    await aller(page, '/4e/geometrie-dans-espace', '.chapter-head')
    await page.waitForFunction(() => document.querySelector('.chapter-head .ecran-seul')?.textContent.trim() === '4e', null, { timeout: 15000 })
    verifier((await page.textContent('.chapter-head .ecran-seul')).trim() === '4e', 'ne pas numéroter : page de chapitre « 4e » seul')
    const rs = await chercher(page, 'vectoriel')
    verifier(rs.some((x) => x.contexte === 'Chapitre · 4e'), `ne pas numéroter : recherche « Chapitre · 4e » (${rs.map((x) => x.contexte)})`)
    await largeurOk(page, 'professeur, page de chapitre')

    // Ranger aussi la 6e (pour la page de la 6e B), puis ouvrir Mes classes : publication automatique.
    await aller(page, '/profil#ordre-chapitres', '.ordre-liste')
    await page.uncheck('.ordre-case input')
    await page.click('.ordre-onglet:has-text("6e (6h)")')
    await page.waitForTimeout(200)
    for (const [slug, montees] of [['probabilites', 5], ['analyse-combinatoire', 5]])
      for (let i = 0; i < montees; i++) {
        await page.click(`.ordre-ligne[data-slug="${slug}"] [data-sens="monter"]`)
        await page.waitForTimeout(60)
      }
    for (let i = 0; i < 2; i++) await page.click('.ordre-ligne[data-slug="fonctions-reciproques-cyclometriques"] [data-sens="descendre"]')
    await page.waitForTimeout(100)
    const brouillon6 = await page.$$eval('.ordre-ligne', (ls) => ls.map((l) => l.getAttribute('data-slug')))
    verifier(JSON.stringify(brouillon6) === JSON.stringify(ATTENDU_6E), `6e rangée (${brouillon6.slice(0, 5)})`)
    await page.click('.profil-actions .carnet-bouton.principal')
    await page.waitForSelector('.compte-message', { timeout: 10000 })
    await aller(page, '/carnet', null)
    await page.waitForFunction((id) => {
      const p = window.__MB_FAUX_DB__().pages_classe.find((x) => x.classe_id === id)
      return p && p.contenu && p.contenu.ordre
    }, C6B, { timeout: 30000 })
    const base = await db(page)
    const p6 = base.pages_classe.find((x) => x.classe_id === C6B)
    verifier(JSON.stringify(p6.contenu.ordre) === JSON.stringify({ niveau: '6e-6h', chapitres: ATTENDU_6E, numeroter: true }), `carnet : page de la 6e B publiée avec l’ordre de la 6e (${JSON.stringify(p6.contenu.ordre).slice(0, 80)})`)
    const p5 = base.pages_classe.find((x) => x.classe_id !== C6B)
    verifier(p5 && p5.contenu && !('ordre' in p5.contenu), 'carnet : 5e A (année non rangée) publiée sans ordre')
    verifier(!(await page.$('text=Page des élèves pas mise à jour')), 'carnet : aucune erreur de publication')
    tablesApresCarnet = base
    tousErreurs.push(...erreurs.map((e) => `professeur : ${e}`))
    await ctx.close()
  }

  /* ============================================================ 3. Élève avec le code */
  console.log('— élève')
  {
    // Avant : page publiée SANS ordre (le professeur n'avait rien rangé).
    const sansOrdre = JSON.parse(JSON.stringify(tablesApresCarnet))
    for (const p of sansOrdre.pages_classe) delete p.contenu.ordre
    {
      const { ctx, page, erreurs } = await contexte(browser, { tables: sansOrdre, anonyme: true, annee: '6e-6h' })
      await aller(page, `/classe?code=${CODE_6B}`, '.cl-classe-nom')
      await aller(page, '/', '.accueil-chapitres')
      await page.waitForTimeout(1500)
      const a = await accueil(page, '6e-6h')
      verifier(JSON.stringify(a.slugs) === JSON.stringify(SITE_6E) && a.note === null, 'élève, page sans ordre : ordre du site')
      verifier((await page.evaluate(() => localStorage.getItem('classe:ordre'))) === null, 'élève, page sans ordre : rien de gardé')
      await capture(page, 'eleve-accueil-avant')
      tousErreurs.push(...erreurs.map((e) => `élève avant : ${e}`))
      await ctx.close()
    }

    const { ctx, page, erreurs } = await contexte(browser, { tables: tablesApresCarnet, anonyme: true, annee: '6e-6h' })
    await aller(page, `/classe?code=${CODE_6B}`, '.cl-classe-nom')
    const garde = await page.evaluate(() => JSON.parse(localStorage.getItem('classe:ordre') || 'null'))
    verifier(garde?.code === CODE_6B && JSON.stringify(garde.chapitres) === JSON.stringify(ATTENDU_6E), 'élève : ordre gardé sur l’appareil avec le code')
    const cles = await page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith('classe:')).sort())
    verifier(JSON.stringify(cles) === JSON.stringify(['classe:code', 'classe:derniere', 'classe:ordre']), `élève : clés locales (${cles})`)
    const ecritures = await page.evaluate(() => (window.__MB_JOURNAL__ || []).filter((j) => j.op !== 'select' && !(j.op === 'rpc' && /^lire_/.test(j.table))))
    verifier(ecritures.length === 0, 'élève : rien n’est envoyé (aucune écriture serveur)')
    await aller(page, '/', '.accueil-chapitres')
    const a = await accueil(page, '6e-6h')
    verifier(JSON.stringify(a.slugs) === JSON.stringify(ATTENDU_6E), `élève : 6e dans l’ordre du professeur (${a.slugs.slice(0, 3)})`)
    verifier(a.pastilles.slice(0, 3).join(',') === '1,2,3' && a.nums[0] === 'Chapitre 1', 'élève : numéros du professeur (probabilités = chapitre 1)')
    verifier(a.note === "Dans l'ordre de ton professeur, avec ses numéros.", `élève : note (${a.note})`)
    verifier((await titreDe(page, 'probabilites')) === 'Les probabilités', `élève : titre inchangé (${await titreDe(page, 'probabilites')})`)
    await capture(page, 'eleve-accueil-apres')
    const a4 = await accueil(page, '4e')
    verifier(JSON.stringify(a4.slugs) === JSON.stringify(SITE_4E) && a4.note === null && a4.pastilles[0] === '1', 'élève : autre année (4e) = ordre et numéros du site')
    // Rechargement : ordre appliqué dès le premier rendu, filet anti-saut retiré.
    await page.reload({ waitUntil: 'domcontentloaded' })
    await page.waitForSelector('.accueil-chapitres', { state: 'attached' })
    await page.waitForTimeout(500)
    const r2 = await accueil(page, '6e-6h')
    verifier(r2.slugs[0] === 'probabilites' && r2.visible === 'visible', 'rechargement : ordre du professeur, liste visible')
    verifier((await page.getAttribute('html', 'data-ordre-attente')) === null, 'rechargement : filet anti-saut retiré au premier rendu')
    // Script en ligne seul (JS de l'application bloqué) : l'attribut est posé, la liste pré-rendue de la 6e cachée.
    {
      // Contexte à part, sans service worker (il servirait le JS depuis son cache, hors de `route`).
      const gardes = await page.evaluate(() => ({ code: localStorage.getItem('classe:code'), ordre: localStorage.getItem('classe:ordre') }))
      const c2 = await browser.newContext({ serviceWorkers: 'block' })
      const brut = await c2.newPage()
      await brut.route(/\/assets\/.*\.js$/, (route) => route.abort())
      await brut.goto(`${BASE}/`, { waitUntil: 'domcontentloaded' })
      verifier((await brut.getAttribute('html', 'data-ordre-attente')) === null, 'index.html sans ordre gardé : pas d’attribut')
      await brut.evaluate((g) => (localStorage.setItem('classe:code', g.code), localStorage.setItem('classe:ordre', g.ordre)), gardes)
      await brut.goto(`${BASE}/`, { waitUntil: 'domcontentloaded' })
      verifier((await brut.getAttribute('html', 'data-ordre-attente')) === '6e-6h', 'index.html : data-ordre-attente="6e-6h" posé avant le JS')
      // Build pré-rendu seulement (le build de test n'a pas de HTML pré-rendu) : la liste de la 6e attend React.
      const cache = await brut.evaluate(() => {
        const l = document.querySelector('[data-annee-bloc="6e-6h"] .accueil-chapitres')
        return l ? getComputedStyle(l).visibility : 'absente'
      })
      if (cache !== 'absente') verifier(cache === 'hidden', `page pré-rendue : liste de la 6e (ordre du site) cachée en attendant React (${cache})`)
      else console.log('  (build sans pré-rendu : liste cachée non vérifiable ici)')
      await brut.evaluate((g) => localStorage.setItem('classe:ordre', g.ordre.replace(g.code, 'AAAAAA')), gardes)
      await brut.goto(`${BASE}/`, { waitUntil: 'domcontentloaded' })
      verifier((await brut.getAttribute('html', 'data-ordre-attente')) === null, 'index.html : ordre d’un autre code ignoré')
      await c2.close()
    }
    await aller(page, '/6e-6h/probabilites', '.chapter-head')
    verifier((await page.textContent('.chapter-head .ecran-seul')).trim() === '6e (6h) — Chapitre 1', `élève : page de chapitre « 6e (6h) — Chapitre 1 » (${(await page.textContent('.chapter-head .ecran-seul')).trim()})`)
    verifier((await page.textContent('.chapter-head .impression-seule')).trim() === '6e (6h)', 'élève : impression = niveau seul (documents inchangés)')
    await capture(page, 'eleve-chapitre')
    await aller(page, '/4e/calcul-vectoriel', '.chapter-head')
    verifier((await page.textContent('.chapter-head .ecran-seul')).trim() === '4e — Chapitre 6', 'élève : chapitre de 4e = numéro du site')
    const r = await chercher(page, 'probabilit')
    verifier(r.some((x) => x.contexte === 'Chapitre 1 · 6e (6h)'), `élève : recherche « Chapitre 1 · 6e (6h) » (${r.map((x) => x.contexte)})`)
    await aller(page, '/entrainer?niveau=6e-6h&chapitre=coniques', '#ge-ent-chapitre')
    const o = await optionsEntrainer(page, '6e-6h')
    verifier(o?.[0].v === 'probabilites' && o[0].t === '1. Les probabilités', `élève : M’entraîner (${o?.[0].t})`)
    const o4 = await optionsEntrainer(page, '4e')
    verifier(o4?.[0].v === SITE_4E[0] && !/^\d+\./.test(o4[0].t), 'élève : M’entraîner 4e inchangée')
    await aller(page, '/suivi?niveau=6e-6h', '.suivi-onglets')
    const ong = await page.$$eval('.suivi-onglet', (b) => b.map((x) => x.textContent.trim()))
    verifier(/^1Les probabilités/.test(ong[0]), `élève : Ma progression (${ong[0]})`)
    await aller(page, '/suivi/plan', 'form.plan-formulaire')
    await page.selectOption('form.plan-formulaire select >> nth=0', '6e-6h')
    await page.waitForTimeout(300)
    const plan = await page.$$eval('form.plan-formulaire select >> nth=1', (s) => [...s[0].options].map((o) => o.textContent.trim()))
    verifier(plan[0] === '1. Les probabilités', `élève : plan de révision (${plan[0]})`)

    // « Ne pas numéroter » publié : titres seuls.
    await page.evaluate((code) => {
      const o = JSON.parse(localStorage.getItem('classe:ordre'))
      localStorage.setItem('classe:ordre', JSON.stringify({ ...o, code, numeroter: false }))
    }, CODE_6B)
    await aller(page, '/', '.accueil-chapitres')
    const sn = await accueil(page, '6e-6h')
    verifier(sn.slugs[0] === 'probabilites' && sn.nums.every((n) => n === null) && sn.note === "Dans l'ordre de ton professeur.", `élève, ne pas numéroter : ordre sans numéros (${sn.note})`)
    // Quitter la classe : tout est oublié, retour au site.
    await aller(page, '/classe', '.cl-classe-nom')
    await page.click('button:has-text("Quitter")')
    await page.waitForTimeout(500)
    const confirmer = await page.$('button:has-text("Oui, quitter"), button:has-text("Quitter cette classe")')
    if (confirmer) await confirmer.click().catch(() => {})
    await page.waitForTimeout(500)
    verifier((await page.evaluate(() => localStorage.getItem('classe:ordre'))) === null, 'quitter la classe : ordre oublié')
    await aller(page, '/', '.accueil-chapitres')
    const q = await accueil(page, '6e-6h')
    verifier(JSON.stringify(q.slugs) === JSON.stringify(SITE_6E), 'quitter la classe : accueil dans l’ordre du site')
    tousErreurs.push(...erreurs.map((e) => `élève : ${e}`))
    await ctx.close()

    // Téléphone 390 × 844, clair et sombre.
    for (const sombre of [false, true]) {
      const t = await contexte(browser, { tables: tablesApresCarnet, anonyme: true, annee: '6e-6h', mobile: true, sombre, code: CODE_6B })
      await aller(t.page, '/classe', '.cl-classe-nom')
      await aller(t.page, '/', '.accueil-chapitres')
      const m = await accueil(t.page, '6e-6h')
      verifier(m.slugs[0] === 'probabilites', `téléphone${sombre ? ' sombre' : ''} : ordre du professeur`)
      await largeurOk(t.page, `téléphone${sombre ? ' sombre' : ''}, accueil`)
      await capture(t.page, `eleve-accueil-telephone${sombre ? '-sombre' : ''}`)
      await aller(t.page, '/6e-6h/probabilites', '.chapter-head')
      verifier((await t.page.textContent('.chapter-head .ecran-seul')).trim() === '6e (6h) — Chapitre 1', `téléphone${sombre ? ' sombre' : ''} : page de chapitre`)
      await largeurOk(t.page, `téléphone${sombre ? ' sombre' : ''}, chapitre`)
      tousErreurs.push(...t.erreurs.map((e) => `téléphone : ${e}`))
      await t.ctx.close()
    }
  }

  /* ============================================================ 4. Sans 0022 */
  console.log('— sans 0022')
  {
    const d = donnees()
    d.tables.carnet_reglages[0].ordre_chapitres = { '6e-6h': ORDRE_6E }
    const { ctx, page, erreurs } = await contexte(browser, { tables: d.tables, options: { sans0022: true }, annee: '6e-6h' })
    await aller(page, '/carnet', null)
    await page.waitForFunction((id) => {
      const p = window.__MB_FAUX_DB__().pages_classe.find((x) => x.classe_id === id)
      return p && p.contenu && Array.isArray(p.contenu.seances)
    }, C6B, { timeout: 30000 })
    await page.waitForTimeout(1500)
    const journal = await page.evaluate(() => window.__MB_JOURNAL__.filter((j) => j.table === 'pages_classe'))
    const refus = journal.filter((j) => j.op === 'refus')
    verifier(refus.length === 1 && refus[0].valeurs.contenu.ordre, `sans 0022 : un seul refus (23514) de la copie avec l’ordre (${refus.length})`)
    const base = await db(page)
    const p6 = base.pages_classe.find((x) => x.classe_id === C6B)
    verifier(p6.contenu && !('ordre' in p6.contenu) && p6.contenu.v === 1, 'sans 0022 : page publiée SANS l’ordre (jamais un échec)')
    verifier(!(await page.$('text=Page des élèves pas mise à jour')), 'sans 0022 : aucun message d’erreur')
    // Une autre action du carnet (rechargement des données) : pas de nouveau refus en boucle.
    await page.reload({ waitUntil: 'domcontentloaded' })
    await page.waitForTimeout(3000)
    const refus2 = (await page.evaluate(() => window.__MB_JOURNAL__.filter((j) => j.table === 'pages_classe' && j.op === 'refus'))).length
    verifier(refus2 <= 2, `sans 0022 : pas de republication en boucle (${refus2} refus après rechargement)`)
    const tables = await db(page)
    tousErreurs.push(...erreurs.map((e) => `sans 0022 professeur : ${e}`))
    await ctx.close()
    const e = await contexte(browser, { tables, anonyme: true, annee: '6e-6h', options: { sans0022: true } })
    await aller(e.page, `/classe?code=${CODE_6B}`, '.cl-classe-nom')
    await aller(e.page, '/', '.accueil-chapitres')
    const a = await accueil(e.page, '6e-6h')
    verifier(JSON.stringify(a.slugs) === JSON.stringify(SITE_6E) && a.note === null, 'sans 0022 : élève = ordre du site')
    tousErreurs.push(...e.erreurs.map((x) => `sans 0022 élève : ${x}`))
    await e.ctx.close()
  }
} finally {
  await browser.close()
  serveur.close()
}

verifier(tousErreurs.length === 0, `0 erreur console (${tousErreurs.slice(0, 3).join(' | ')})`)
console.log(`${ok} vérifications réussies, ${echecs.length} échec(s)`)
process.exitCode = echecs.length ? 1 : 0
