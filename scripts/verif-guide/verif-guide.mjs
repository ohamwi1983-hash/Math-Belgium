/*
 * Vérifications Playwright du guide (`/guide/...`, 12/12/2026) sur le build de PRODUCTION — NON importé par l'application.
 *
 * Usage : node scripts/verif-guide/verif-guide.mjs --dist <dossier du build, pré-rendu compris> [--captures <dossier>]
 *   PORT_VERIF=<port> (défaut 5591).
 *
 * Vérifie : chaque page du guide (accueil, deux catalogues, domaine déplié, 30 fiches) sur iPhone 13 et à 1 280 × 800 —
 * titre, description, canonique, h1, 0 erreur console, aucune page plus large que l'écran, images de chaque fiche chargées
 * et pastilles posées (autant que dans les données) ; pages pré-rendues (contenu sans JavaScript) ; recherche ; bascule
 * élève / professeur mémorisée ; filtre du domaine déplié ; ancre d'une carte ; thème sombre ; images du guide absentes
 * du précache du service worker. `--captures` : captures pour le professeur (dsf 2).
 */
import { readFileSync, existsSync, readdirSync, statSync, mkdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium, devices } from 'playwright'
import { createServer } from 'vite'
import { demarrerServeur } from '../verif-espace/serveur.mjs'
import { ADRESSE_SITE } from '../adresse-site.mjs'

const ICI = dirname(fileURLToPath(import.meta.url))
const RACINE = join(ICI, '..', '..')
const args = process.argv.slice(2)
const option = (n) => (args.includes(n) ? args[args.indexOf(n) + 1] : null)
const DIST = option('--dist') ?? join(RACINE, 'dist')
const CAPTURES = option('--captures')
const PORT = Number(process.env.PORT_VERIF) || 5591
const BASE = `http://localhost:${PORT}`
if (CAPTURES) mkdirSync(CAPTURES, { recursive: true })

let ok = 0
const echecs = []
const verifier = (c, quoi) => {
  if (c) ok++
  else {
    echecs.push(quoi)
    console.log(`  ✗ ${quoi}`)
  }
}

// Données du guide (mêmes sources que le site).
const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true, entries: [] } })
const g = await vite.ssrLoadModule('/src/content/guide/index.ts')
await vite.close()
const routes = g.routesGuide()
const fiches = [...g.FICHES_PROFESSEUR, ...g.FICHES_ELEVE]

async function navigateur() {
  try {
    return await chromium.launch()
  } catch {
    const { default: c } = await import('@sparticuz/chromium')
    return chromium.launch({ executablePath: await c.executablePath(), args: c.args.filter((a) => a !== '--single-process'), headless: true })
  }
}

async function contexte(b, { mobile = false, sombre = false, dsf = 1 } = {}) {
  const ctx = await b.newContext(
    mobile
      ? { ...devices['iPhone 13'], deviceScaleFactor: dsf, colorScheme: sombre ? 'dark' : 'light', locale: 'fr-BE' }
      : { viewport: { width: 1280, height: 800 }, deviceScaleFactor: dsf, colorScheme: sombre ? 'dark' : 'light', locale: 'fr-BE' },
  )
  const erreurs = []
  ctx.on('page', (p) => {
    p.on('console', (m) => {
      if (m.type() === 'error' && !/favicon|Failed to load resource|ERR_TUNNEL|fonts\.g/.test(m.text())) erreurs.push(m.text())
    })
    p.on('pageerror', (e) => erreurs.push(String(e)))
  })
  const page = await ctx.newPage()
  return { ctx, page, erreurs }
}

async function ouvrir(page, chemin) {
  await page.goto(BASE + chemin, { waitUntil: 'networkidle' })
  await page.waitForSelector('main.gd h1', { timeout: 30000 })
  await page.waitForTimeout(300)
}

/** Fait défiler jusqu'en bas (images à la demande), puis revient en haut. */
async function toutCharger(page) {
  await page.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += 500) {
      window.scrollTo(0, y)
      await new Promise((r) => setTimeout(r, 40))
    }
  })
  await page.waitForTimeout(400)
  // Une image « lazy » restée hors de l'écran ne se charge jamais (machine chargée : défilement plus rapide que
  // l'observateur) : on la passe en « eager », et l'attente est bornée (sinon la vérification restait bloquée).
  await page.evaluate(() =>
    Promise.race([
      Promise.all(
        [...document.images]
          .filter((i) => !i.complete)
          .map((i) => {
            i.loading = 'eager'
            return new Promise((r) => (i.onload = i.onerror = r))
          }),
      ),
      new Promise((r) => setTimeout(r, 15000)),
    ]),
  )
  await page.evaluate(() => window.scrollTo(0, 0))
}

const serveur = await demarrerServeur(DIST, PORT)
const b = await navigateur()
try {
  /* 1. Pages pré-rendues : contenu présent SANS JavaScript. */
  console.log('\n# Pré-rendu')
  for (const r of routes) {
    const f = join(DIST, r, 'index.html')
    if (!existsSync(f)) {
      verifier(false, `${r} : pas de page pré-rendue (${f})`)
      continue
    }
    const html = readFileSync(f, 'utf8')
    verifier(/<main class="gd[^"]*">/.test(html) && /<h1[^>]*>/.test(html), `${r} : pré-rendu avec son contenu (main.gd + h1)`)
    verifier(/<meta name="description" content="[^"]{40,}/.test(html), `${r} : meta description pré-rendue`)
    verifier(html.includes(`<link rel="canonical" href="${ADRESSE_SITE}${r}"`), `${r} : canonique ${r}`)
  }
  const prof = readFileSync(join(DIST, 'guide/professeur/index.html'), 'utf8')
  verifier((prof.match(/class="gc-carte"/g) ?? []).length === g.DOMAINES_PROFESSEUR.reduce((t, d) => t + d.possibilites.length, 0), 'catalogue professeur pré-rendu : toutes les cartes')
  const sw = existsSync(join(DIST, 'sw.js')) ? readFileSync(join(DIST, 'sw.js'), 'utf8') : ''
  verifier(sw.length > 0 && !/guide\/[a-z0-9-]+\.webp/.test(sw), 'images du guide absentes du précache du service worker')
  const sitemap = existsSync(join(DIST, 'sitemap.xml')) ? readFileSync(join(DIST, 'sitemap.xml'), 'utf8') : ''
  verifier(routes.every((r) => sitemap.includes(`${ADRESSE_SITE}${r}<`)), 'toutes les adresses du guide dans le sitemap')

  /* 2. Chaque page, téléphone et ordinateur. */
  for (const mobile of [true, false]) {
    console.log(`\n# Pages (${mobile ? 'iPhone 13' : '1 280 × 800'})`)
    const { ctx, page, erreurs } = await contexte(b, { mobile })
    for (const r of routes) {
      const avant = erreurs.length
      await ouvrir(page, r)
      await toutCharger(page)
      const etat = await page.evaluate(() => ({
        titre: document.title,
        desc: document.querySelector('meta[name="description"]')?.getAttribute('content') ?? '',
        large: document.documentElement.scrollWidth,
        ecran: window.innerWidth,
        h1: document.querySelectorAll('main h1').length,
        images: [...document.querySelectorAll('main img')].map((i) => ({ src: i.getAttribute('src'), ok: i.complete && i.naturalWidth > 0 })),
        pastilles: document.querySelectorAll('main .gd-pastille').length,
        debordants: [...document.querySelectorAll('main *')].filter((e) => { const x = e.getBoundingClientRect(); return x.width > 0 && x.right > window.innerWidth + 1 && !e.closest('.gd-cadre') }).map((e) => e.className).slice(0, 3),
      }))
      verifier(etat.titre.length > 10 && etat.desc.length > 40, `${r} : titre et description (${etat.titre})`)
      verifier(etat.h1 === 1, `${r} : un seul h1`)
      verifier(etat.large <= etat.ecran, `${r} : pas plus large que l'écran (${etat.large} / ${etat.ecran}) ${etat.debordants.join(' ')}`)
      verifier(etat.images.every((i) => i.ok), `${r} : images chargées (${etat.images.filter((i) => !i.ok).map((i) => i.src).join(', ')})`)
      const f = fiches.find((x) => r === `/guide/${x.public}/${x.slug}`)
      if (f) {
        const attendues = f.captures.reduce((t, c) => t + (c.pastilles ?? []).filter((p) => g.CAPTURES[c.capture]?.reperes[p.repere]).length, 0)
        verifier(etat.pastilles === attendues && etat.images.length >= f.captures.length, `${r} : ${attendues} pastille(s) posée(s), ${f.captures.length} capture(s) (${etat.pastilles}, ${etat.images.length})`)
      }
      verifier(erreurs.length === avant, `${r} : 0 erreur console ${erreurs.slice(avant).join(' | ').slice(0, 200)}`)
    }
    await ctx.close()
  }

  /* 3. Recherche, bascule, filtre, ancre. */
  console.log('\n# Interactions')
  {
    const { ctx, page, erreurs } = await contexte(b)
    await ouvrir(page, '/guide/professeur')
    await page.locator('.gd-recherche input').fill('séries')
    await page.waitForTimeout(200)
    let liens = await page.locator('.gd-resultat').evaluateAll((l) => l.map((a) => a.getAttribute('href')))
    verifier(liens.includes('/guide/professeur/evaluation-series'), `recherche « séries » → fiche evaluation-series (${liens.slice(0, 4).join(', ')})`)
    await page.locator('.gd-recherche input').fill('ctrl+y')
    await page.waitForTimeout(200)
    liens = await page.locator('.gd-resultat').evaluateAll((l) => l.map((a) => a.getAttribute('href')))
    verifier(liens.some((h) => h.includes('instruments') || h.includes('#p-projeter')), `recherche « ctrl+y » → Rétablir (${liens.slice(0, 3).join(', ')})`)
    await page.locator('.gd-recherche input').fill('zzzzqq')
    await page.waitForTimeout(200)
    verifier((await page.locator('.gd-resultats-nb').textContent()).includes('Rien trouvé'), 'recherche sans résultat : « Rien trouvé »')
    await page.locator('.gd-recherche input').fill('code de classe')
    await page.waitForTimeout(200)
    await page.locator('.gd-resultat').first().click()
    await page.waitForTimeout(500)
    verifier(/\/guide\//.test(page.url()), `résultat cliqué → ${page.url()}`)

    // Bascule de l'accueil, mémorisée.
    await ouvrir(page, '/guide')
    await page.getByRole('button', { name: /Je suis professeur|Professeur/ }).click()
    await page.waitForTimeout(200)
    verifier((await page.evaluate(() => localStorage.getItem('guide:public'))) === 'professeur', 'bascule : « professeur » mémorisé')
    await page.reload({ waitUntil: 'networkidle' })
    await page.waitForTimeout(400)
    verifier((await page.locator('.gd-section-tete h2').textContent()).includes('professeur'), 'après rechargement : « Pour vous, professeur »')
    verifier((await page.locator('.gd-grille .gd-carte').count()) === g.FICHES_PROFESSEUR.length + 2, 'accueil professeur : 22 fiches + le catalogue + « Tout le contenu »')
    await page.getByRole('button', { name: /Je suis élève|Élève/ }).click()
    await page.waitForTimeout(200)
    verifier((await page.locator('.gd-grille .gd-carte').count()) === g.FICHES_ELEVE.length + 2, 'accueil élève : fiches + le catalogue + « Tout le contenu »')

    // Domaine déplié : filtre par onglet.
    await ouvrir(page, '/guide/professeur/domaine/traceur-2d')
    verifier((await page.locator('.gt-carte').count()) === 22, 'traceur 2D : 22 cartes')
    await page.locator('.gt-onglets button', { hasText: 'Aire' }).click()
    verifier((await page.locator('.gt-carte').count()) === 4, 'filtre « Aire » : 4 cartes')
    await page.locator('.gt-onglets button', { hasText: 'Tout' }).click()
    verifier((await page.locator('.gt-carte').count()) === 22, 'filtre « Tout » : 22 cartes')

    // Ancre d'une carte du catalogue (lien de la recherche).
    await page.goto(BASE + '/guide/professeur#p-traceur-2d-11', { waitUntil: 'networkidle' })
    await page.waitForTimeout(900)
    const vue = await page.locator('#p-traceur-2d-11').boundingBox()
    verifier(vue && vue.y >= -5 && vue.y < 800, `ancre #p-traceur-2d-11 : la carte est à l'écran (y = ${vue && Math.round(vue.y)})`)
    // Lien « Comment faire › » d'une carte.
    await page.locator('#p-traceur-2d-11 .gc-comment').click()
    await page.waitForTimeout(600)
    verifier(page.url().endsWith('/guide/professeur/aire-integrale-volume'), `« Comment faire › » → ${page.url()}`)
    verifier(erreurs.length === 0, `interactions : 0 erreur console ${erreurs.join(' | ').slice(0, 200)}`)
    await ctx.close()
  }

  /* 4. Thème sombre (une fois). */
  console.log('\n# Thème sombre')
  for (const mobile of [false, true]) {
    const { ctx, page, erreurs } = await contexte(b, { mobile, sombre: true, dsf: 2 })
    for (const r of ['/guide/professeur', '/guide/professeur/traceur', '/guide/eleve/je-bloque']) {
      await ouvrir(page, r)
      await toutCharger(page)
      const fond = await page.evaluate(() => getComputedStyle(document.body).backgroundColor)
      verifier(fond !== 'rgb(255, 255, 255)' && fond !== 'rgba(0, 0, 0, 0)', `${r} sombre : fond sombre (${fond})`)
      if (CAPTURES) await page.screenshot({ path: join(CAPTURES, `sombre-${mobile ? 'telephone' : 'ordi'}${r.replace(/\//g, '-')}.png`), fullPage: !mobile })
    }
    verifier(erreurs.length === 0, `sombre ${mobile ? 'téléphone' : 'ordinateur'} : 0 erreur console`)
    await ctx.close()
  }

  /* 5. Captures pour le professeur. */
  if (CAPTURES) {
    console.log('\n# Captures')
    const vues = [
      ['01-accueil-ordi', '/guide', false, true],
      ['02-catalogue-professeur-ordi', '/guide/professeur', false, true],
      ['03-catalogue-eleve-telephone', '/guide/eleve', true, true],
      ['04-domaine-traceur-ordi', '/guide/professeur/domaine/traceur-2d', false, true],
      ['05-fiche-traceur-ordi', '/guide/professeur/traceur', false, true],
      ['06-fiche-je-bloque-telephone', '/guide/eleve/je-bloque', true, true],
      ['07-fiche-noter-seance-ordi', '/guide/professeur/noter-seance', false, true],
      ['08-fiche-rejoindre-classe-telephone', '/guide/eleve/rejoindre-classe', true, true],
      ['09-fiche-tableau-de-bord-telephone', '/guide/professeur/tableau-de-bord', true, true],
      ['10-catalogue-professeur-telephone', '/guide/professeur', true, false],
    ]
    for (const [nom, r, mobile, pleine] of vues) {
      const { ctx, page } = await contexte(b, { mobile, dsf: 2 })
      await ouvrir(page, r)
      await toutCharger(page)
      await page.screenshot({ path: join(CAPTURES, `${nom}.png`), fullPage: pleine })
      await ctx.close()
    }
    {
      const { ctx, page } = await contexte(b, { dsf: 2 })
      await ouvrir(page, '/guide/professeur')
      await page.locator('.gd-recherche input').fill('aire')
      await page.waitForTimeout(300)
      await page.screenshot({ path: join(CAPTURES, '11-recherche-ordi.png') })
      await ctx.close()
    }
  }

  /* 6. Poids des images du guide. */
  const dossier = join(RACINE, 'public', 'guide')
  const poids = readdirSync(dossier).filter((f) => f.endsWith('.webp')).reduce((t, f) => t + statSync(join(dossier, f)).size, 0)
  console.log(`\nImages du guide : ${(poids / 1024 / 1024).toFixed(2)} Mo`)
  // Vitrine du 12/12/2026 : une vraie capture par possibilité (≈ 300 images). Chacune est chargée à la demande et jamais
  // précachée : on borne CHAQUE image (≤ 80 Ko) et le total reste raisonnable (< 15 Mo).
  const lourdes = readdirSync(dossier).filter((f) => f.endsWith('.webp') && statSync(join(dossier, f)).size > 80 * 1024)
  verifier(lourdes.length === 0, `images du guide ≤ 80 Ko chacune (${lourdes.join(', ') || 'toutes'})`)
  verifier(poids < 15 * 1024 * 1024, `images du guide < 15 Mo (${(poids / 1024 / 1024).toFixed(2)} Mo)`)
} finally {
  await b.close()
  serveur.close()
}
console.log(`\n${ok} vérifications réussies, ${echecs.length} échec(s).`)
for (const e of echecs) console.log(`  - ${e}`)
process.exit(echecs.length ? 1 : 0)
