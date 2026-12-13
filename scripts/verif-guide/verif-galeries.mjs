/*
 * Vérifications Playwright des GALERIES du guide (`/guide/<public>/galerie/<id>`, 12/12/2026, lot V3) sur le build de
 * PRODUCTION, pré-rendu compris — NON importé par l'application.
 *
 * Usage : node scripts/verif-guide/verif-galeries.mjs --dist <dossier du build> [--captures <dossier>]
 *   PORT_VERIF=<port> (défaut 5641).
 *
 * Vérifie : pré-rendu de chaque galerie (h1, une carte par variante, noms, canonique, sitemap) ; chaque galerie sur
 * iPhone 13 et à 1 280 × 800 (une carte par variante, nom et texte non vides, chaque image chargée et entière dans son
 * cadre, aucune page plus large que l'écran, 0 erreur console) ; filtres (compte par filtre, « Tout ») ; liens
 * « Voir les n … › » du catalogue et des domaines en images (texte = nombre de cartes, adresse) ; thème sombre ; images
 * des galeries hors du précache ; poids des images. `--captures` : pages des galeries telles qu'un visiteur les voit (dsf 2).
 */
import { readFileSync, existsSync, statSync, mkdirSync } from 'node:fs'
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
const PORT = Number(process.env.PORT_VERIF) || 5641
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

const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true, entries: [] } })
const g = await vite.ssrLoadModule('/src/content/guide/index.ts')
await vite.close()
const galeries = g.GALERIES
const lien = (x) => g.lienGalerie(x)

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

async function toutCharger(page) {
  await page.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += 400) {
      window.scrollTo(0, y)
      await new Promise((r) => setTimeout(r, 50))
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
  console.log(`${galeries.length} galeries : ${galeries.map((x) => `${x.public}/${x.id} (${x.cartes.length})`).join(', ')}`)

  /* 1. Pré-rendu, sitemap, précache, poids. */
  console.log('\n# Pré-rendu, sitemap, précache, poids')
  const sitemap = existsSync(join(DIST, 'sitemap.xml')) ? readFileSync(join(DIST, 'sitemap.xml'), 'utf8') : ''
  for (const x of galeries) {
    const r = lien(x)
    const f = join(DIST, r, 'index.html')
    if (!existsSync(f)) {
      verifier(false, `${r} : pas de page pré-rendue`)
      continue
    }
    const html = readFileSync(f, 'utf8')
    verifier((html.match(/class="gg-carte"/g) ?? []).length === x.cartes.length, `${r} : pré-rendu, ${x.cartes.length} cartes`)
    const sansBalises = html.replace(/<[^>]+>/g, '').replace(/&#x27;|&#39;/g, "'").replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&nbsp;/g, '\u00a0')
    const manquants = x.cartes.filter((c) => !sansBalises.includes(c.nom.replace(/ ([:;?!»])/g, ' $1').replace(/« /g, '« ')) && !sansBalises.includes(c.nom))
    verifier(manquants.length === 0, `${r} : noms des variantes dans le HTML pré-rendu (${manquants.map((c) => c.nom).join(', ')})`)
    verifier(html.includes(`<link rel="canonical" href="${ADRESSE_SITE}${r}"`), `${r} : canonique`)
    verifier(sitemap.includes(`${ADRESSE_SITE}${r}<`), `${r} : dans le sitemap`)
  }
  const sw = existsSync(join(DIST, 'sw.js')) ? readFileSync(join(DIST, 'sw.js'), 'utf8') : ''
  verifier(sw.length > 0 && !/guide\/ga-[a-z0-9-]+\.webp/i.test(sw), 'images des galeries absentes du précache du service worker')
  const fichiers = [...new Set(galeries.flatMap((x) => x.cartes.map((c) => g.CAPTURES[c.capture]?.fichier).filter(Boolean)))]
  const poids = fichiers.map((f) => ({ f, o: existsSync(join(DIST, 'guide', f)) ? statSync(join(DIST, 'guide', f)).size : -1 }))
  verifier(poids.every((p) => p.o > 0), `images des galeries présentes dans le build (${poids.filter((p) => p.o <= 0).map((p) => p.f).join(', ')})`)
  const lourdes = poids.filter((p) => p.o > 62 * 1024)
  verifier(lourdes.length === 0, `aucune image de galerie au-delà de 62 Ko (${lourdes.map((p) => `${p.f} ${Math.round(p.o / 1024)} Ko`).join(', ')})`)
  const total = poids.reduce((t, p) => t + Math.max(0, p.o), 0)
  // Budget propre aux galeries (verif-guide.mjs garde « < 3 Mo » pour le reste du guide) : jamais précachées, chargées à la demande.
  verifier(total < 3.5 * 1024 * 1024, `images des galeries < 3,5 Mo (${(total / 1024 / 1024).toFixed(2)} Mo)`)
  console.log(`  ${fichiers.length} images, ${(total / 1024).toFixed(0)} Ko au total, ${(total / 1024 / fichiers.length).toFixed(1)} Ko en moyenne, plus lourde ${Math.round(Math.max(...poids.map((p) => p.o)) / 1024)} Ko`)

  /* 2. Chaque galerie, téléphone et ordinateur (et une passe en sombre). */
  for (const [mobile, sombre] of [
    [true, false],
    [false, false],
    [false, true],
  ]) {
    console.log(`\n# Galeries (${mobile ? 'iPhone 13' : '1 280 × 800'}${sombre ? ', sombre' : ''})`)
    const { ctx, page, erreurs } = await contexte(b, { mobile, sombre })
    for (const x of sombre ? galeries.slice(0, 2) : galeries) {
      const r = lien(x)
      const avant = erreurs.length
      await ouvrir(page, r)
      await toutCharger(page)
      const etat = await page.evaluate(() => ({
        titre: document.title,
        desc: document.querySelector('meta[name="description"]')?.getAttribute('content') ?? '',
        h1: document.querySelectorAll('main h1').length,
        large: document.documentElement.scrollWidth,
        ecran: window.innerWidth,
        cartes: [...document.querySelectorAll('.gg-carte')].map((c) => ({ nom: c.querySelector('.gg-nom')?.textContent?.trim() ?? '', texte: c.querySelector('.gg-texte')?.textContent?.trim() ?? '' })),
        images: [...document.querySelectorAll('.gg-carte img')].map((i) => {
          const cadre = i.closest('.gd-cadre').getBoundingClientRect()
          const im = i.getBoundingClientRect()
          return { src: i.getAttribute('src'), ok: i.complete && i.naturalWidth > 0, dedans: im.width <= cadre.width + 1 && cadre.height > 40 }
        }),
        fond: getComputedStyle(document.body).backgroundColor,
      }))
      verifier(etat.titre.includes(x.titre.slice(0, 12)) && etat.desc.length > 40, `${r} : titre et description`)
      verifier(etat.h1 === 1, `${r} : un seul h1`)
      verifier(etat.cartes.length === x.cartes.length, `${r} : ${x.cartes.length} cartes (${etat.cartes.length})`)
      verifier(etat.cartes.every((c) => c.nom && c.texte), `${r} : chaque carte a un nom et un texte`)
      verifier(etat.images.length === x.cartes.length && etat.images.every((i) => i.ok), `${r} : une image chargée par carte (${etat.images.filter((i) => !i.ok).map((i) => i.src).join(', ')})`)
      verifier(etat.images.every((i) => i.dedans), `${r} : chaque image tient dans son cadre`)
      verifier(etat.large <= etat.ecran, `${r} : pas plus large que l'écran (${etat.large} / ${etat.ecran})`)
      verifier(erreurs.length === avant, `${r} : 0 erreur console ${erreurs.slice(avant).join(' | ').slice(0, 200)}`)
      if (sombre) verifier(etat.fond !== 'rgb(255, 255, 255)', `${r} : thème sombre appliqué (${etat.fond})`)
      if (CAPTURES && !sombre) {
        const nom = `${x.public}-${x.id}-${mobile ? 'telephone' : 'ordinateur'}`
        const { ctx: c2, page: p2 } = await contexte(b, { mobile, dsf: 2 })
        await ouvrir(p2, r)
        await toutCharger(p2)
        await p2.screenshot({ path: join(CAPTURES, `${nom}.png`), fullPage: !mobile })
        await p2.evaluate(() => document.querySelector('.gg-grille')?.scrollIntoView())
        await p2.waitForTimeout(300)
        if (mobile) await p2.screenshot({ path: join(CAPTURES, `${nom}-cartes.png`) })
        await c2.close()
      }
    }
    await ctx.close()
  }

  /* 3. Filtres, liens du catalogue et des domaines en images. */
  console.log('\n# Filtres et liens')
  {
    const { ctx, page, erreurs } = await contexte(b)
    for (const x of galeries.filter((y) => y.filtres?.length)) {
      const r = lien(x)
      await ouvrir(page, r)
      for (const f of x.filtres) {
        await page.locator('.gt-onglets button', { hasText: new RegExp(`^${f.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')} `) }).first().click()
        await page.waitForTimeout(100)
        const n = await page.locator('.gg-carte').count()
        verifier(n === x.cartes.filter((c) => c.filtre === f).length, `${r} : filtre « ${f} » → ${n} cartes`)
      }
      await page.locator('.gt-onglets button', { hasText: /^Tout/ }).click()
      verifier((await page.locator('.gg-carte').count()) === x.cartes.length, `${r} : « Tout » → ${x.cartes.length} cartes`)
    }
    for (const pub of ['professeur', 'eleve']) {
      const domaines = pub === 'professeur' ? g.DOMAINES_PROFESSEUR : g.DOMAINES_ELEVE
      const attendus = domaines.flatMap((d) => d.possibilites.filter((c) => c.galerie).map((c) => g.galerieDe(pub, c.galerie)))
      await ouvrir(page, `/guide/${pub}`)
      const liens = await page.locator('.gc-carte .gg-lien').evaluateAll((l) => l.map((a) => ({ href: a.getAttribute('href'), texte: a.textContent })))
      verifier(liens.length === attendus.length, `catalogue ${pub} : ${attendus.length} liens vers une galerie (${liens.length})`)
      verifier(liens.every((l, i) => l.href === lien(attendus[i]) && l.texte.includes(`Voir les ${attendus[i].cartes.length} `)), `catalogue ${pub} : textes « Voir les n … › » et adresses justes`)
      if (liens.length) {
        await page.locator('.gc-carte .gg-lien').first().click()
        await page.waitForSelector('.gg-grille', { timeout: 20000 })
        verifier(page.url().endsWith(liens[0].href), `catalogue ${pub} : le lien ouvre la galerie (${page.url()})`)
      }
      for (const dep of g.DEPLIES.filter((d) => d.public === pub)) {
        const d = domaines.find((y) => y.id === dep.domaine)
        const n = dep.cartes.filter((c) => d?.possibilites[c.rang]?.galerie).length
        if (!n) continue
        await ouvrir(page, g.lienDepliage(dep))
        verifier((await page.locator('.gt-carte .gg-lien').count()) === n, `domaine en images ${pub}/${dep.domaine} : ${n} lien(s) vers une galerie`)
      }
    }
    verifier(erreurs.length === 0, `filtres et liens : 0 erreur console ${erreurs.join(' | ').slice(0, 200)}`)
    await ctx.close()
  }
} finally {
  await b.close()
  serveur.close()
}

console.log(`\n${ok} vérifications réussies, ${echecs.length} échec(s).`)
for (const e of echecs) console.log(`  - ${e}`)
process.exit(echecs.length ? 1 : 0)
