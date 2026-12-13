/*
 * Vérification Playwright du DÉMÉNAGEMENT de math-belgium.vercel.app vers math-belgium.com (13/12/2026), avec les VRAIES
 * origines — NON importé par l'application.
 *
 * Usage :
 *   NODE_ENV=development VITE_SUPABASE_URL=https://faux.supabase.co VITE_SUPABASE_ANON_KEY=sb_publishable_faux_cle_de_test_1234 \
 *     npx vite build --mode test --outDir <build>
 *   node scripts/verif-migration/verif-transfert.mjs <build> [dossier des captures]
 *
 * `context.route('https://math-belgium.vercel.app/**')` sert `transfert-vercel/` comme `vercel.json` (tout → index.html,
 * sauf sw.js et le fichier Google) ; `context.route('https://math-belgium.com/**')` sert le build comme Cloudflare
 * (`wrangler.jsonc` : fichier exact, sinon `{chemin}/index.html` sans redirection, « / » final → 307 sans « / », sinon
 * index.html en 200 — même pour /assets/ absent). Une adresse `/__amorce` (test seulement, sur chaque origine) sert une page
 * vide pour poser des données. Cas : 1) transfert complet ; 2) clé déjà présente non écrasée ; 3) seconde visite =
 * redirection simple (et renvoi dans la minute) ; 4) lien piégé ; 4b) données illisibles ; 5) ≈ 3 Mo ; 6) application
 * installée (display-mode émulé) ; 7) service worker « tueur » (vrai service worker, serveur local) ; 8) repli SPA ;
 * 9) morceau JS absent → HTML 200 : jamais gardé par le service worker, page rechargée une fois.
 * Captures de la page de transfert (1 280 et 390, clair et sombre, application installée).
 */
import { createServer } from 'node:http'
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { dirname, extname, join, normalize } from 'node:path'
import { fileURLToPath } from 'node:url'
import { navigateur, compteur } from '../verif-projection/commun.mjs'
import { ADRESSE_SITE, ANCIENNE_ADRESSE } from '../adresse-site.mjs'
import { demarrerServeur } from '../verif-espace/serveur.mjs'

const ICI = dirname(fileURLToPath(import.meta.url))
const RACINE = join(ICI, '..', '..')
const BUILD = process.argv[2]
const CAPTURES = process.argv[3] || join(ICI, 'captures')
if (!BUILD || !existsSync(join(BUILD, 'index.html'))) {
  console.error('Usage : node scripts/verif-migration/verif-transfert.mjs <build> [dossier des captures]')
  process.exit(1)
}
mkdirSync(CAPTURES, { recursive: true })
const TRANSFERT = join(RACINE, 'transfert-vercel')
const { verifier, bilan } = compteur()
const CHAPITRE = '/4e/calcul-vectoriel'
const TITRE = 'Calcul vectoriel'

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2', '.woff': 'font/woff', '.webmanifest': 'application/manifest+json', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml' }
const AMORCE = '<!doctype html><meta charset="utf-8"><title>amorce</title><p>amorce</p>'
const estFichier = (f) => existsSync(f) && statSync(f).isFile()

/** Réponse de l'ancienne adresse (comme vercel.json du commit B). */
function reponseAncienne(chemin) {
  if (chemin === '/__amorce') return { status: 200, contentType: 'text/html', body: AMORCE }
  const fichier = chemin === '/sw.js' || chemin === '/google7b773bad17870840.html' ? join(TRANSFERT, chemin) : join(TRANSFERT, 'index.html')
  return { status: 200, headers: { 'Cache-Control': 'no-store', 'Content-Type': TYPES[extname(fichier)] }, body: readFileSync(fichier) }
}

/** Journal des réponses de la nouvelle adresse (chemin → type), pour le cas 9. */
const journalNouvelle = []
/** Réponse de la nouvelle adresse (comme Cloudflare avec wrangler.jsonc). */
function reponseNouvelle(chemin, recherche) {
  if (chemin === '/__amorce') return { status: 200, contentType: 'text/html', body: AMORCE }
  if (chemin.length > 1 && chemin.endsWith('/')) return { status: 307, headers: { Location: chemin.replace(/\/+$/, '') + recherche } }
  const base = normalize(BUILD)
  const exact = normalize(join(base, chemin))
  let fichier = null
  if (exact.startsWith(base)) {
    if (estFichier(exact)) fichier = exact
    else if (estFichier(join(exact, 'index.html'))) fichier = join(exact, 'index.html')
  }
  if (!fichier) fichier = join(base, 'index.html') // not_found_handling: single-page-application
  journalNouvelle.push({ chemin, type: TYPES[extname(fichier)] })
  return { status: 200, headers: { 'Content-Type': TYPES[extname(fichier)] || 'application/octet-stream', 'Cache-Control': 'public, max-age=0, must-revalidate' }, body: readFileSync(fichier) }
}

const browser = await navigateur()

/** Contexte avec les deux origines ; `sombre`, `largeur`, `installee` (display-mode: standalone). */
async function contexte({ largeur = 1280, hauteur = 800, sombre = false, installee = false, travailleurs = 'block' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: largeur, height: hauteur }, colorScheme: sombre ? 'dark' : 'light', locale: 'fr-BE', serviceWorkers: travailleurs, deviceScaleFactor: largeur < 500 ? 2 : 1, isMobile: largeur < 500, hasTouch: largeur < 500 })
  await ctx.route(`${ANCIENNE_ADRESSE}/**`, (r) => { const u = new URL(r.request().url()); return r.fulfill(reponseAncienne(u.pathname)) })
  await ctx.route(`${ADRESSE_SITE}/**`, (r) => { const u = new URL(r.request().url()); return r.fulfill(reponseNouvelle(decodeURIComponent(u.pathname), u.search)) })
  // Ressources extérieures (polices Google, Supabase) : coupées, sans effet sur ce qui est vérifié.
  await ctx.route(/^https:\/\/(fonts\.googleapis\.com|fonts\.gstatic\.com|faux\.supabase\.co)\//, (r) => r.abort())
  // Adresses vues par la nouvelle origine, fragment compris (avant tout script de la page).
  await ctx.addInitScript(() => {
    if (location.hostname !== 'math-belgium.com') return
    try {
      const vues = JSON.parse(sessionStorage.getItem('__vues') || '[]')
      vues.push(location.pathname + location.search + location.hash.slice(0, 40) + (location.hash.length > 40 ? '…' : ''))
      sessionStorage.setItem('__vues', JSON.stringify(vues))
    } catch {}
  })
  if (installee) {
    await ctx.addInitScript(() => {
      const origine = window.matchMedia.bind(window)
      window.matchMedia = (q) => (/display-mode:\s*standalone/.test(q) ? { matches: true, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, onchange: null, dispatchEvent: () => false } : origine(q))
    })
  }
  return ctx
}

async function poser(page, origine, donnees) {
  await page.goto(`${origine}/__amorce`)
  await page.evaluate((d) => { localStorage.clear(); sessionStorage.clear(); for (const [k, v] of Object.entries(d)) localStorage.setItem(k, v) }, donnees)
}
const stockage = (page) => page.evaluate(() => Object.fromEntries(Object.keys(localStorage).map((k) => [k, localStorage.getItem(k)])))
const erreursConsole = (page) => {
  const e = []
  page.on('pageerror', (x) => e.push(String(x.message || x)))
  page.on('console', (m) => { if (m.type() === 'error' && !/ERR_FAILED|ERR_ABORTED|net::|Failed to load resource|fonts\.g/.test(m.text())) e.push(m.text()) })
  return e
}
async function arriveeChapitre(page) {
  await page.waitForURL((u) => u.hostname === 'math-belgium.com' && !u.hash.startsWith('#mb-transfert'), { timeout: 20000 })
  await page.waitForFunction((t) => [...document.querySelectorAll('h1')].some((h) => h.textContent.includes(t)), TITRE, { timeout: 20000 })
}

const DONNEES = {
  'lecture:reglages': JSON.stringify({ theme: 'sombre', taille: '3' }),
  'accueil:annee': '4e',
  'classe:code': 'ABCD-1234',
  'suivi:essais:v1': JSON.stringify({ v: 1, g: { gen3: [{ t: Date.parse('2026-12-10T10:00:00Z'), e: 'oa' }] } }),
  'sb-qklnpxofjsxyubdyyrgl-auth-token': '{"access_token":"secret"}',
  'math-belgium-auth': '{"refresh_token":"secret"}',
}

// ---------- 1. Transfert complet ----------
console.log('1. Transfert complet (progression, réglages, session refusée)')
{
  const ctx = await contexte()
  const page = await ctx.newPage()
  const erreurs = erreursConsole(page)
  await poser(page, ANCIENNE_ADRESSE, DONNEES)
  await page.goto(`${ANCIENNE_ADRESSE}${CHAPITRE}?x=1#vecteurs`)
  await arriveeChapitre(page)
  const url = new URL(page.url())
  verifier(url.pathname === CHAPITRE && url.search === '?x=1' && url.hash === '#vecteurs', `arrivée sur ${ADRESSE_SITE}${CHAPITRE}?x=1#vecteurs (${page.url()})`)
  const s = await stockage(page)
  for (const k of ['lecture:reglages', 'accueil:annee', 'classe:code', 'suivi:essais:v1']) verifier(s[k] === DONNEES[k], `clé « ${k} » transférée`)
  verifier(!Object.keys(s).some((k) => k.startsWith('sb-')) && !('math-belgium-auth' in s), 'aucune session (sb-…, math-belgium-auth) transférée')
  verifier(!Number.isNaN(Date.parse(s['transfert:recu'])), 'transfert:recu posé (date ISO)')
  verifier((await page.getAttribute('html', 'data-theme')) === 'sombre', 'réglage de lecture appliqué (thème sombre) : l’application l’a lu')
  const vues = await page.evaluate(() => JSON.parse(sessionStorage.getItem('__vues') || '[]'))
  verifier(vues.length === 2 && vues[0].includes('#mb-transfert=g.') && vues[1] === `${CHAPITRE}?x=1#vecteurs`, `deux chargements : avec les données, puis à l’adresse d’origine (${vues.join(' | ')})`)
  verifier(await page.evaluate(() => (window).__mbTransfert !== true), 'application démarrée après l’import')
  verifier(erreurs.length === 0, `0 erreur console (${erreurs.slice(0, 3).join(' | ')})`)
  await poser(page, ANCIENNE_ADRESSE, {})
  await page.goto(`${ANCIENNE_ADRESSE}/__amorce`)
  await ctx.close()
}

// ---------- 2. Pas d'écrasement ----------
console.log('2. Une clé déjà présente sur la nouvelle adresse n’est pas écrasée')
{
  const ctx = await contexte()
  const page = await ctx.newPage()
  await poser(page, ADRESSE_SITE, { 'accueil:annee': '6e-6h', 'lecture:reglages': JSON.stringify({ theme: 'creme' }) })
  await poser(page, ANCIENNE_ADRESSE, DONNEES)
  await page.goto(`${ANCIENNE_ADRESSE}${CHAPITRE}`)
  await arriveeChapitre(page)
  const s = await stockage(page)
  verifier(s['accueil:annee'] === '6e-6h', 'accueil:annee gardée (6e-6h)')
  verifier(s['lecture:reglages'] === JSON.stringify({ theme: 'creme' }), 'lecture:reglages gardée (crème)')
  verifier(s['classe:code'] === 'ABCD-1234', 'les clés absentes arrivent quand même')
  verifier((await page.getAttribute('html', 'data-theme')) === 'creme', 'thème crème de la nouvelle adresse appliqué')
  await ctx.close()
}

// ---------- 3. Seconde visite ----------
console.log('3. Seconde visite : redirection simple')
{
  const ctx = await contexte()
  const page = await ctx.newPage()
  await poser(page, ANCIENNE_ADRESSE, DONNEES)
  await page.goto(`${ANCIENNE_ADRESSE}${CHAPITRE}`)
  await arriveeChapitre(page)
  const envoye = await (async () => { await page.goto(`${ANCIENNE_ADRESSE}/__amorce`); return page.evaluate(() => localStorage.getItem('transfert:envoye')) })()
  verifier(!!envoye && !Number.isNaN(Date.parse(envoye)), 'marqueur transfert:envoye posé sur l’ancienne adresse')
  // Dans la minute : renvoi (le premier départ a pu être interrompu) — sans danger, rien n'est écrasé.
  await page.evaluate(() => sessionStorage.clear())
  await page.goto(`${ADRESSE_SITE}/__amorce`)
  await page.evaluate(() => { sessionStorage.clear(); localStorage.setItem('classe:code', 'NOUVEAU') })
  await page.goto(`${ANCIENNE_ADRESSE}${CHAPITRE}#a`)
  await arriveeChapitre(page)
  let vues = await page.evaluate(() => JSON.parse(sessionStorage.getItem('__vues') || '[]'))
  verifier(vues[0]?.includes('#mb-transfert='), 'dans la minute : données renvoyées')
  verifier((await stockage(page))['classe:code'] === 'NOUVEAU', 'dans la minute : rien d’écrasé')
  // Plus tard : redirection simple.
  await page.goto(`${ANCIENNE_ADRESSE}/__amorce`)
  await page.evaluate(() => localStorage.setItem('transfert:envoye', new Date(Date.now() - 10 * 60 * 1000).toISOString()))
  await page.goto(`${ADRESSE_SITE}/__amorce`)
  await page.evaluate(() => sessionStorage.clear())
  await page.goto(`${ANCIENNE_ADRESSE}${CHAPITRE}?q=2#b`)
  await arriveeChapitre(page)
  vues = await page.evaluate(() => JSON.parse(sessionStorage.getItem('__vues') || '[]'))
  verifier(vues.length === 1 && vues[0] === `${CHAPITRE}?q=2#b`, `plus tard : redirection simple, chemin, recherche et #fragment gardés (${vues.join(' | ')})`)
  await ctx.close()
}

// ---------- 4. Lien piégé ----------
console.log('4. Lien piégé et données illisibles')
{
  const ctx = await contexte()
  const page = await ctx.newPage()
  const erreurs = erreursConsole(page)
  const paquet = Buffer.from(JSON.stringify({ v: 1, d: { 'classe:code': 'PIEGE', 'accueil:annee': '5e-6h' }, h: '' })).toString('base64url')
  await poser(page, ADRESSE_SITE, {})
  await page.goto(`${ADRESSE_SITE}${CHAPITRE}#mb-transfert=j.${paquet}`)
  await arriveeChapitre(page)
  let s = await stockage(page)
  verifier(!('classe:code' in s) && !('accueil:annee' in s), 'visite directe : rien importé')
  verifier(new URL(page.url()).hash === '', `fragment de transfert retiré (${page.url().slice(0, 80)})`)
  await page.goto(`${ADRESSE_SITE}/__amorce`) // sinon : même adresse au fragment près, aucun rechargement
  await page.goto(`${ADRESSE_SITE}${CHAPITRE}#mb-transfert=j.${paquet}`, { referer: 'https://math-belgium.vercel.app.piege.org/' })
  await arriveeChapitre(page)
  s = await stockage(page)
  const ref = await page.evaluate(() => document.referrer)
  verifier(ref.startsWith('https://math-belgium.vercel.app.piege.org') && !('classe:code' in s), `page précédente qui ressemble à l’ancienne adresse (${ref}) : rien importé`)
  // 4b. Données illisibles, venues de la bonne adresse.
  await page.goto(`${ANCIENNE_ADRESSE}/__amorce`)
  await page.evaluate((u) => location.replace(u), `${ADRESSE_SITE}${CHAPITRE}#mb-transfert=g.@@@pas-du-gzip`)
  await arriveeChapitre(page)
  s = await stockage(page)
  verifier(!('classe:code' in s) && new URL(page.url()).hash === '', 'données illisibles : rien importé, fragment retiré, page rechargée et fonctionnelle')
  verifier(erreurs.length === 0, `0 erreur console (${erreurs.slice(0, 3).join(' | ')})`)
  await ctx.close()
}

// ---------- 5. Gros volume ----------
console.log('5. ≈ 3 Mo de données')
{
  const ctx = await contexte()
  const page = await ctx.newPage()
  const avertissements = []
  page.on('console', (m) => { if (m.type() === 'warning') avertissements.push(m.text()) })
  await page.goto(`${ANCIENNE_ADRESSE}/__amorce`)
  await page.evaluate((d) => {
    localStorage.clear()
    for (const [k, v] of Object.entries(d)) localStorage.setItem(k, v)
    for (let i = 0; i < 30; i++) {
      const o = new Uint8Array(75000)
      for (let j = 0; j < o.length; j += 65536) crypto.getRandomValues(o.subarray(j, j + 65536))
      let b = ''
      for (const x of o) b += String.fromCharCode(x)
      localStorage.setItem(`grosse:${String(i).padStart(2, '0')}`, btoa(b)) // 100 000 caractères chacune
    }
  }, DONNEES)
  const total = await page.evaluate(() => Object.keys(localStorage).reduce((n, k) => n + k.length + localStorage.getItem(k).length, 0))
  const debut = Date.now()
  await page.goto(`${ANCIENNE_ADRESSE}${CHAPITRE}`)
  await arriveeChapitre(page)
  const duree = Date.now() - debut
  const vues = await page.evaluate(() => JSON.parse(sessionStorage.getItem('__vues') || '[]'))
  const s = await stockage(page)
  const recues = Object.keys(s).filter((k) => k.startsWith('grosse:')).length
  verifier(vues[0]?.includes('#mb-transfert=g.'), 'redirection faite avec les données')
  verifier(s['classe:code'] === 'ABCD-1234' && s['accueil:annee'] === '4e', 'petites clés transférées')
  verifier(recues > 0 && recues < 30, `plafond respecté : ${recues} grosses clés sur 30 transférées`)
  verifier(avertissements.some((a) => a.includes('trop grosse')), 'clés retirées listées en console')
  console.log(`   ${(total / 1e6).toFixed(2)} Mo sur l’ancienne adresse, arrivée en ${duree} ms`)
  await ctx.close()
}

// ---------- 6. Application installée ----------
console.log('6. Application installée (display-mode: standalone émulé)')
{
  const ctx = await contexte({ installee: true, largeur: 390, hauteur: 844 })
  const page = await ctx.newPage()
  await poser(page, ANCIENNE_ADRESSE, DONNEES)
  await page.goto(`${ANCIENNE_ADRESSE}${CHAPITRE}`)
  await page.waitForSelector('#installee:not([hidden])', { timeout: 5000 })
  verifier(new URL(page.url()).hostname === 'math-belgium.vercel.app', 'pas de départ immédiat')
  verifier(/réinstallée/.test(await page.locator('#installee').innerText()), 'message « réinstaller depuis la nouvelle adresse »')
  verifier((await page.locator('#continuer').innerText()).trim() === 'Continuer', 'bouton « Continuer »')
  const boite = await page.locator('#continuer').boundingBox()
  verifier(boite && boite.height >= 44, `bouton ≥ 44 px (${boite?.height})`)
  await page.waitForTimeout(1200)
  verifier(/dans \d\ss…/.test(await page.locator('#etat').innerText()), 'compte à rebours affiché')
  await arriveeChapitre(page)
  verifier((await stockage(page))['classe:code'] === 'ABCD-1234', 'départ automatique (≈ 5 s) avec les données')
  // Bouton « Continuer » : départ tout de suite.
  await page.goto(`${ANCIENNE_ADRESSE}/__amorce`)
  await page.evaluate(() => localStorage.removeItem('transfert:envoye'))
  await page.goto(`${ANCIENNE_ADRESSE}/`)
  await page.waitForSelector('#installee:not([hidden])')
  const t0 = Date.now()
  await page.click('#continuer')
  await page.waitForURL((u) => u.hostname === 'math-belgium.com', { timeout: 5000 })
  verifier(Date.now() - t0 < 3000, '« Continuer » part tout de suite')
  await ctx.close()
}

// ---------- 8. Repli SPA et « / » final (comme Cloudflare) ----------
console.log('8. Repli SPA')
{
  const ctx = await contexte()
  const page = await ctx.newPage()
  const rep = await page.goto(`${ADRESSE_SITE}/suivi`)
  verifier(rep.status() === 200, 'route sans fichier (/suivi) : 200')
  await page.waitForFunction(() => document.querySelector('#root')?.children.length > 0)
  // « / » final → 307 : comportement de Cloudflare lui-même (`html_handling`), pas reproductible ici (Playwright ne suit
  // pas une redirection servie par `route.fulfill` lors d'une navigation) — réglage validé par `wrangler deploy --dry-run`.
  const pre = await page.goto(`${ADRESSE_SITE}${CHAPITRE}`)
  await page.waitForFunction((t) => [...document.querySelectorAll('h1')].some((h) => h.textContent.includes(t)), TITRE)
  verifier(pre.status() === 200, 'page de chapitre servie à son adresse sans « / » final (200)')
  await ctx.close()
}

// ---------- 9. Morceau absent → HTML 200 ----------
// Serveur local (le service worker ne s'enregistre pas à travers `context.route`) qui répond comme Cloudflare : fichier
// absent, même sous /assets/ → index.html, 200, text/html (`demarrerServeur` de verif-espace fait exactement ce repli).
console.log('9. Morceau JS absent (HTML 200) : pas gardé par le service worker, rechargement unique')
{
  const serveur = await demarrerServeur(BUILD, 0)
  const base = `http://localhost:${serveur.address().port}`
  const ctx = await browser.newContext({ serviceWorkers: 'allow' })
  await ctx.route(/^https:\/\/(fonts\.googleapis\.com|fonts\.gstatic\.com|faux\.supabase\.co)\//, (r) => r.abort())
  const page = await ctx.newPage()
  await page.goto(`${base}/`)
  await page.evaluate(() => navigator.serviceWorker.ready)
  await page.reload() // page désormais servie sous le contrôle du service worker
  await page.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 10000 })
  const absent = await page.evaluate(async () => {
    const u = '/assets/vieux-morceau-ABCDEF12.js'
    const r = await fetch(u)
    await new Promise((ok) => setTimeout(ok, 800))
    const c = await caches.open('fichiers-du-site')
    return { statut: r.status, type: r.headers.get('content-type'), garde: !!(await c.match(u)) }
  })
  verifier(absent.statut === 200 && absent.type?.includes('text/html'), `fichier absent : index.html en 200 (${JSON.stringify(absent)})`)
  verifier(!absent.garde, 'réponse HTML pour /assets/ absent : jamais gardée par le service worker')
  const fichiersJs = readdirSync(join(BUILD, 'assets')).filter((n) => n.endsWith('.js')).map((n) => `/assets/${n}`)
  const vrai = await page.evaluate(async (tous) => {
    const precache = new Set()
    for (const k of await caches.keys()) for (const r of await (await caches.open(k)).keys()) precache.add(new URL(r.url).pathname)
    const u = tous.find((p) => !precache.has(p)) || tous[0]
    await fetch(u)
    await new Promise((ok) => setTimeout(ok, 800))
    return { u, garde: !!(await (await caches.open('fichiers-du-site')).match(u)) }
  }, fichiersJs)
  verifier(vrai.garde, `un vrai fichier de /assets/ reste gardé au passage (${vrai.u})`)
  // Rechargement unique sur vite:preloadError.
  await page.evaluate(() => sessionStorage.removeItem('morceau-introuvable'))
  let chargements = 0
  page.on('load', () => chargements++)
  await page.evaluate(() => window.dispatchEvent(Object.assign(new Event('vite:preloadError', { cancelable: true }), { payload: new Error('test') })))
  await page.waitForTimeout(2500)
  verifier(chargements === 1, `vite:preloadError → page rechargée une fois (${chargements})`)
  await page.waitForFunction(() => document.querySelector('#root')?.children.length > 0)
  const empeche = await page.evaluate(() => {
    const e = new Event('vite:preloadError', { cancelable: true })
    window.dispatchEvent(e)
    return e.defaultPrevented
  })
  await page.waitForTimeout(1500)
  verifier(chargements === 1 && !empeche, 'seconde panne dans les 5 min : pas de nouveau rechargement (pas de boucle)')
  await page.goto(`${base}/?projection=1`)
  await page.evaluate(() => sessionStorage.removeItem('morceau-introuvable'))
  const avantP = chargements
  await page.evaluate(() => window.dispatchEvent(new Event('vite:preloadError', { cancelable: true })))
  await page.waitForTimeout(1500)
  verifier(chargements === avantP, 'en projection : jamais de rechargement')
  await ctx.close()
  serveur.close()
}

// ---------- 7. Service worker « tueur » (vrai service worker, serveur local) ----------
console.log('7. Service worker « tueur »')
{
  let version = 'ancien'
  const ANCIEN_SW = `self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil(caches.open('workbox-precache-v2').then((c) => c.put('/x', new Response('x')))) })
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()))
self.addEventListener('fetch', () => {})`
  const serveur = createServer((req, res) => {
    const chemin = (req.url || '/').split('?')[0]
    if (chemin === '/sw.js') {
      res.writeHead(200, { 'Content-Type': 'text/javascript', 'Cache-Control': 'no-store' })
      return res.end(version === 'ancien' ? ANCIEN_SW : readFileSync(join(TRANSFERT, 'sw.js')))
    }
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' })
    res.end('<!doctype html><meta charset="utf-8"><title>ancienne application</title><script>sessionStorage.setItem("chargements", String(Number(sessionStorage.getItem("chargements") || 0) + 1))</script><p>ancienne application</p>')
  })
  await new Promise((ok) => serveur.listen(0, ok))
  const port = serveur.address().port
  const ctx = await browser.newContext({ serviceWorkers: 'allow' })
  const page = await ctx.newPage()
  const erreurs = erreursConsole(page)
  await page.goto(`http://localhost:${port}/ancienne-page`)
  await page.evaluate(async () => {
    await navigator.serviceWorker.register('/sw.js')
    await navigator.serviceWorker.ready
    await caches.open('fichiers-du-site').then((c) => c.put('/assets/a.js', new Response('a')))
  })
  await page.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 5000 }).catch(() => {})
  const avant = await page.evaluate(async () => ({ caches: (await caches.keys()).length, inscriptions: (await navigator.serviceWorker.getRegistrations()).length, controle: !!navigator.serviceWorker.controller }))
  verifier(avant.caches >= 2 && avant.inscriptions === 1, `ancien service worker en place (${JSON.stringify(avant)})`)
  version = 'tueur'
  const chargementsAvant = await page.evaluate(() => Number(sessionStorage.getItem('chargements')))
  await page.evaluate(() => navigator.serviceWorker.getRegistration().then((r) => r.update()))
  await page.waitForFunction((n) => Number(sessionStorage.getItem('chargements')) > n, chargementsAvant, { timeout: 10000 }).catch(() => {})
  await page.waitForTimeout(500)
  const apres = await page.evaluate(async () => ({ caches: (await caches.keys()).length, inscriptions: (await navigator.serviceWorker.getRegistrations()).length, chargements: Number(sessionStorage.getItem('chargements')), controle: !!navigator.serviceWorker.controller }))
  verifier(apres.caches === 0, `caches vidés (${apres.caches})`)
  verifier(apres.inscriptions === 0, `service worker désinscrit (${apres.inscriptions})`)
  verifier(apres.chargements === chargementsAvant + 1, `onglet ouvert rechargé une fois (${chargementsAvant} → ${apres.chargements})`)
  verifier(!apres.controle, 'page rechargée sans service worker')
  verifier(erreurs.length === 0, `0 erreur console (${erreurs.join(' | ')})`)
  await ctx.close()
  serveur.close()
}

// ---------- Captures de la page de transfert ----------
console.log('Captures de la page de transfert')
for (const [nom, largeur, hauteur, sombre, installee] of [
  ['transfert-1280-clair', 1280, 800, false, false],
  ['transfert-1280-sombre', 1280, 800, true, false],
  ['transfert-390-clair', 390, 844, false, false],
  ['transfert-390-sombre', 390, 844, true, false],
  ['transfert-app-390-clair', 390, 844, false, true],
  ['transfert-app-390-sombre', 390, 844, true, true],
  ['transfert-app-1280-clair', 1280, 800, false, true],
]) {
  const ctx = await contexte({ largeur, hauteur, sombre, installee })
  const page = await ctx.newPage()
  // Page figée avant le départ : la redirection est retenue (capture de ce qu'on voit pendant un instant).
  await page.route(`${ADRESSE_SITE}/**`, (r) => r.fulfill({ status: 204 })) // réponse 204 : départ annulé, la page de transfert reste affichée
  await page.goto(`${ANCIENNE_ADRESSE}/4e/calcul-vectoriel`)
  await page.waitForTimeout(installee ? 1200 : 300)
  if (!installee) await page.evaluate(() => { document.getElementById('etat').textContent = 'Ouverture de la nouvelle adresse…' })
  const largeurPage = await page.evaluate(() => document.documentElement.scrollWidth)
  verifier(largeurPage <= largeur, `${nom} : rien ne déborde (${largeurPage} px)`)
  await page.screenshot({ path: join(CAPTURES, `${nom}.png`) })
  await ctx.close()
}

await browser.close()
process.exit(bilan() ? 1 : 0)
