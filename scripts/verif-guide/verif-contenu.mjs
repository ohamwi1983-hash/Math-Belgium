/*
 * Vérifications Playwright de « Tout le contenu du site » (`/guide/contenu`, 12/12/2026, chantier V4) sur le build de
 * PRODUCTION (pré-rendu compris) — NON importé par l'application.
 *
 * Usage : node scripts/verif-guide/verif-contenu.mjs --dist <dossier du build> [--captures <dossier>]   (PORT_VERIF, défaut 5651)
 *
 * Vérifie : l'inventaire est à jour (mêmes données que `scripts/guide/inventaire-contenu.mjs`) ; pré-rendu de chaque page
 * (liste complète sans JavaScript) ; sur iPhone 13 et à 1 280 × 800, l'index et les 31 pages de chapitre — chiffres et
 * nombres affichés = données, une ligne par exercice et par atelier, chaque lien « Essayer » valide (générateur du
 * registre, `#section` du chapitre), liens du chapitre, 0 erreur console, aucune page plus large que l'écran, cibles
 * ≥ 44 px ; un échantillon de liens « Essayer » OUVERTS (générateurs et ateliers, chaque année) ; entrées depuis
 * `/guide` et les deux catalogues ; thème sombre. `--captures` : captures pour le professeur (dsf 2).
 */
import { readFileSync, existsSync, mkdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { execFileSync } from 'node:child_process'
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
const PORT = Number(process.env.PORT_VERIF) || 5651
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

/* 0. Inventaire à jour + données (mêmes sources que le site). */
console.log('# Inventaire')
try {
  execFileSync('node', [join(RACINE, 'scripts', 'guide', 'inventaire-contenu.mjs'), '--verifier'], { cwd: RACINE, stdio: 'pipe' })
  verifier(true, 'inventaire à jour')
} catch (e) {
  verifier(false, `inventaire périmé : ${String(e.stderr ?? e).slice(0, 200)}`)
}
const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true, entries: [] } })
const g = await vite.ssrLoadModule('/src/content/guide/index.ts')
const { DETAIL_CONTENU } = await vite.ssrLoadModule('/src/content/guide/contenuDetail.ts')
const { LEVELS } = await vite.ssrLoadModule('/src/content/chaptersIndex.ts')
const { ENTRAINEMENT_REGISTRY } = await vite.ssrLoadModule('/src/entrainement/registry.ts')
await vite.close()
const C = g.CONTENU
const fr = (n) => n.toLocaleString('fr-BE')
const chapitres = C.annees.flatMap((a) => a.chapitres.map((c) => ({ a, c, d: DETAIL_CONTENU[`${a.slug}/${c.slug}`], route: g.lienContenuChapitre(a.slug, c.slug) })))
verifier(chapitres.length === LEVELS.reduce((t, l) => t + l.chapters.length, 0), `${chapitres.length} chapitres dans l'inventaire = chaptersIndex`)
verifier(C.chiffres.points === LEVELS.reduce((t, l) => t + l.chapters.reduce((u, c) => u + c.sections.length, 0), 0), `points du cours (${C.chiffres.points}) = sections des chapitres`)
const codes = new Set()
for (const l of LEVELS)
  for (const c of l.chapters) {
    const tous = (bs) => bs.flatMap((b) => (b.kind === 'exempleLibre' ? [b, ...tous(b.blocks)] : [b]))
    for (const s of c.sections) for (const b of tous(s.blocks)) if (b.kind === 'entrainement') codes.add(b.generatorId)
    if (c.recap.entrainement) codes.add(c.recap.entrainement.generatorId)
  }
verifier(C.chiffres.exercices === codes.size, `exercices (${C.chiffres.exercices}) = générateurs différents des chapitres (${codes.size})`)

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
  await ctx.addInitScript(`try { localStorage.setItem('accueil:visite', '1') } catch {}`)
  const erreurs = []
  ctx.on('page', (p) => {
    p.on('console', (m) => {
      if (m.type() === 'error' && !/favicon|Failed to load resource|ERR_TUNNEL|fonts\.g/.test(m.text())) erreurs.push(m.text())
    })
    p.on('pageerror', (e) => erreurs.push(String(e)))
  })
  return { ctx, page: await ctx.newPage(), erreurs }
}
async function ouvrir(page, chemin, attendre = 'main.gd h1') {
  await page.goto(BASE + chemin, { waitUntil: 'networkidle' })
  await page.waitForSelector(attendre, { timeout: 30000 })
  await page.waitForTimeout(250)
}

/** Lien « Essayer » valide : générateur du registre (même lien que la carte), ou `#section` du chapitre. */
function lienValide(href, niveau, slug) {
  const m = /^\/entrainement\/([^/]+)\/([^/#?]+)$/.exec(href)
  if (m) return ENTRAINEMENT_REGISTRY[m[2]]?.chantier === m[1]
  const ch = LEVELS.find((l) => l.slug === niveau)?.chapters.find((c) => c.slug === slug)
  const [chemin, id] = href.split('#')
  if (chemin !== `/${niveau}/${slug}` || !ch) return false
  return id === undefined || ch.sections.some((s) => s.id === decodeURIComponent(id))
}

const serveur = await demarrerServeur(DIST, PORT)
const b = await navigateur()
try {
  /* 1. Pré-rendu : la liste complète est dans le HTML. */
  console.log('\n# Pré-rendu')
  {
    const f = join(DIST, 'guide/contenu/index.html')
    const html = existsSync(f) ? readFileSync(f, 'utf8') : ''
    verifier(html.includes('ct-chiffres') && (html.match(/class="ct-chapitre"/g) ?? []).length === chapitres.length, `/guide/contenu pré-rendue avec ses ${chapitres.length} chapitres`)
    let complets = 0
    for (const { route, d } of chapitres) {
      const h = existsSync(join(DIST, route, 'index.html')) ? readFileSync(join(DIST, route, 'index.html'), 'utf8') : ''
      const attendu = d.points.reduce((t, p) => t + p.exercices.length + p.ateliers.length, 0) + d.quiz.length + (d.avant?.length ?? 0)
      if ((h.match(/class="ct-ligne"/g) ?? []).length === attendu) complets++
      else verifier(false, `${route} : pré-rendu incomplet`)
    }
    verifier(complets === chapitres.length, `${complets} / ${chapitres.length} pages de chapitre pré-rendues avec toute leur liste`)
    const sitemap = existsSync(join(DIST, 'sitemap.xml')) ? readFileSync(join(DIST, 'sitemap.xml'), 'utf8') : ''
    verifier(['/guide/contenu', ...chapitres.map((x) => x.route)].every((r) => sitemap.includes(`${ADRESSE_SITE}${r}<`)), 'toutes les adresses dans le sitemap')
  }

  /* 2. Chaque page, téléphone et ordinateur. */
  for (const mobile of [true, false]) {
    const quoi = mobile ? 'iPhone 13' : '1 280 × 800'
    console.log(`\n# Pages (${quoi})`)
    const { ctx, page, erreurs } = await contexte(b, { mobile })
    const mesure = () =>
      page.evaluate(() => ({
        large: document.documentElement.scrollWidth,
        ecran: window.innerWidth,
        h1: document.querySelectorAll('main h1').length,
        petits: [...document.querySelectorAll('main .ct-essayer, main .ct-lire, main .ct-liens a')].filter((e) => e.getBoundingClientRect().height < 44).length,
        images: [...document.querySelectorAll('main img')].map((i) => i.complete && i.naturalWidth > 0),
      }))
    // Index.
    {
      const avant = erreurs.length
      await ouvrir(page, '/guide/contenu')
      await page.evaluate(async () => {
        for (let y = 0; y < document.documentElement.scrollHeight; y += 500) {
          window.scrollTo(0, y)
          await new Promise((r) => setTimeout(r, 30))
        }
      })
      await page.waitForTimeout(500)
      const e = await mesure()
      verifier(e.h1 === 1 && e.large <= e.ecran, `index (${quoi}) : un h1, pas plus large que l'écran (${e.large} / ${e.ecran})`)
      verifier(e.images.length === 2 && e.images.every(Boolean), `index (${quoi}) : deux images chargées (${e.images.join(', ')})`)
      const tuiles = await page.locator('.ct-chiffres li b').allTextContents()
      const ch = C.chiffres
      const attendus = [ch.annees, ch.chapitres, ch.points, ch.exercices, ch.ateliers, ch.exemples, ch.demonstrations, ch.figures, ch.cartes, ch.mots].map(fr)
      verifier(JSON.stringify(tuiles) === JSON.stringify(attendus), `index (${quoi}) : chiffres = données (${tuiles.join(' ; ')})`)
      const cartes = await page.locator('.ct-chapitre').count()
      verifier(cartes === chapitres.length, `index (${quoi}) : ${cartes} chapitres listés`)
      const texte = await page.locator('.ct-chapitre-nombres').allTextContents()
      const bons = chapitres.every(({ c }, i) => texte[i]?.startsWith(`${fr(c.points)} point`) && (!c.exercices || texte[i].includes(`${fr(c.exercices)} exercice`)) && (!c.ateliers || texte[i].includes(`${fr(c.ateliers)} atelier`)))
      verifier(bons, `index (${quoi}) : nombres de chaque chapitre = données`)
      // Ancre d'une année.
      await page.locator('.ct-annees a', { hasText: '6e (6h)' }).click()
      await page.waitForTimeout(400)
      const y = (await page.locator('[id="6e-6h"]').boundingBox())?.y ?? -1
      verifier(y >= -5 && y < 200, `index (${quoi}) : « 6e (6h) » amène à son année (y = ${Math.round(y)})`)
      verifier(erreurs.length === avant, `index (${quoi}) : 0 erreur console ${erreurs.slice(avant).join(' | ').slice(0, 200)}`)
    }
    // Pages de chapitre.
    let liensOk = 0
    let liensTotal = 0
    for (const { a, c, d, route } of chapitres) {
      const avant = erreurs.length
      await ouvrir(page, route, '.ct-point')
      const e = await mesure()
      verifier(e.h1 === 1 && e.large <= e.ecran && e.petits === 0, `${route} (${quoi}) : un h1, largeur ${e.large} / ${e.ecran}, cibles < 44 px : ${e.petits}`)
      const lignes = await page.locator('.ct-ligne').evaluateAll((ls) => ls.map((l) => ({ code: l.getAttribute('data-code'), atelier: l.getAttribute('data-atelier'), href: l.querySelector('.ct-essayer')?.getAttribute('href') ?? '' })))
      const nbEx = d.points.reduce((t, p) => t + p.exercices.length, 0) + d.quiz.length
      const nbAt = d.points.reduce((t, p) => t + p.ateliers.length, 0) + (d.avant?.length ?? 0)
      verifier(lignes.filter((l) => l.code).length === nbEx && lignes.filter((l) => l.atelier).length === nbAt, `${route} (${quoi}) : ${nbEx} exercices et ${nbAt} ateliers affichés`)
      verifier((await page.locator('.ct-point').count()) === d.points.length + (d.quiz.length ? 1 : 0) + (d.avant?.length ? 1 : 0), `${route} (${quoi}) : un bloc par point`)
      const distincts = new Set(lignes.filter((l) => l.code).map((l) => l.code)).size
      verifier(distincts === c.exercices, `${route} (${quoi}) : exercices différents = nombre annoncé (${distincts} / ${c.exercices})`)
      for (const l of lignes) {
        liensTotal++
        if (lienValide(l.href, a.slug, c.slug)) liensOk++
        else verifier(false, `${route} : lien « Essayer » invalide ${l.href}`)
      }
      const liens = await page.locator('.ct-liens a').evaluateAll((ls) => ls.map((x) => x.getAttribute('href')))
      verifier(JSON.stringify(liens) === JSON.stringify([`/${a.slug}/${c.slug}`, `/${a.slug}/${c.slug}/exercices`, `/${a.slug}/${c.slug}#projeter`]), `${route} (${quoi}) : liens chapitre / feuille / projection`)
      verifier(erreurs.length === avant, `${route} (${quoi}) : 0 erreur console ${erreurs.slice(avant).join(' | ').slice(0, 200)}`)
    }
    verifier(liensOk === liensTotal, `${quoi} : ${liensOk} / ${liensTotal} liens « Essayer » valides`)
    await ctx.close()
  }

  /* 3. Échantillon de liens « Essayer » ouverts (navigation réelle, un générateur et un atelier par année). */
  console.log('\n# Liens « Essayer » ouverts')
  {
    const { ctx, page, erreurs } = await contexte(b)
    for (const an of C.annees) {
      const x = chapitres.find((y) => y.a.slug === an.slug && y.d.points.some((p) => p.exercices.length) && y.d.points.some((p) => p.ateliers.length))
      if (!x) continue
      const pEx = x.d.points.find((p) => p.exercices.length)
      const ex = pEx.exercices[pEx.exercices.length - 1]
      await ouvrir(page, x.route, '.ct-point')
      await page.locator(`.ct-ligne[data-code="${ex.code}"] .ct-essayer`).first().click()
      await page.waitForURL((u) => u.pathname === ex.href, { timeout: 15000 }).catch(() => {})
      const okGen = await page.waitForSelector('.entrainement', { timeout: 30000 }).then(() => true).catch(() => false)
      verifier(okGen && new URL(page.url()).pathname === ex.href, `${x.route} : « Essayer » ${ex.code} ouvre ${ex.href}`)
      const pAt = x.d.points.find((p) => p.ateliers.length)
      const at = pAt.ateliers[0]
      await ouvrir(page, x.route, '.ct-point')
      await page.locator(`.ct-ligne[data-atelier="${at.tag}"] .ct-essayer`).first().click()
      await page.waitForTimeout(1500)
      const u = new URL(page.url())
      const visible = await page.locator('.carte-manipuler', { hasText: at.nom.slice(0, 20) }).first().isVisible().catch(() => false)
      verifier(u.pathname === `/${x.a.slug}/${x.c.slug}` && decodeURIComponent(u.hash) === `#${pAt.id}` && visible, `${x.route} : « Essayer » de l'atelier « ${at.nom} » ouvre le point ${pAt.n}, carte visible`)
    }
    // « ‹ Tous les chapitres de 5e (6h) » : retour à l'année, à l'écran.
    {
      const x = chapitres.find((y) => y.a.slug === '5e-6h')
      await ouvrir(page, x.route, '.ct-point')
      await page.locator('.gd-retour a').first().click()
      await page.waitForSelector('.ct-chiffres')
      await page.waitForTimeout(500)
      const y = (await page.locator('[id="5e-6h"]').boundingBox())?.y ?? -1
      verifier(new URL(page.url()).hash === '#5e-6h' && y >= -5 && y < 200, `« ‹ Tous les chapitres de 5e (6h) » ramène à l'année (y = ${Math.round(y)})`)
    }
    // Entrées : accueil du guide et les deux catalogues.
    await ouvrir(page, '/guide')
    verifier((await page.locator('.gd-grille a[href="/guide/contenu"]').count()) === 1, 'accueil du guide : carte « Tout le contenu »')
    const t = (await page.locator('.gd-grille a[href="/guide/contenu"]').textContent()) ?? ''
    verifier(t.includes(`${C.chiffres.chapitres} chapitres, ${C.chiffres.exercices} exercices, ${C.chiffres.ateliers} ateliers`), `carte de l'accueil : « ${t} »`)
    for (const pub of ['professeur', 'eleve']) {
      await ouvrir(page, `/guide/${pub}`)
      verifier((await page.locator('.gc-sommaire a[href="/guide/contenu"]').count()) === 1, `catalogue ${pub} : lien « Tout le contenu du site » en tête`)
    }
    await page.locator('.gc-sommaire a[href="/guide/contenu"]').click()
    await page.waitForSelector('.ct-chiffres')
    verifier(new URL(page.url()).pathname === '/guide/contenu', 'le lien du catalogue ouvre /guide/contenu')
    await ouvrir(page, '/guide/contenu/4e/chapitre-qui-n-existe-pas')
    verifier((await page.locator('h1').textContent()).includes('introuvable'), 'chapitre inconnu : « Page introuvable »')
    verifier(erreurs.length === 0, `liens ouverts : 0 erreur console ${erreurs.join(' | ').slice(0, 300)}`)
    await ctx.close()
  }

  /* 4. Thème sombre. */
  console.log('\n# Thème sombre')
  for (const mobile of [false, true]) {
    const { ctx, page, erreurs } = await contexte(b, { mobile, sombre: true, dsf: 2 })
    for (const r of ['/guide/contenu', chapitres[0].route]) {
      await ouvrir(page, r)
      const etat = await page.evaluate(() => ({ fond: getComputedStyle(document.body).backgroundColor, carte: getComputedStyle(document.querySelector('.ct-chiffres li, .ct-essayer')).backgroundColor }))
      verifier(etat.fond !== 'rgb(255, 255, 255)' && etat.carte !== 'rgb(255, 255, 255)', `${r} sombre ${mobile ? 'téléphone' : 'ordinateur'} : fond ${etat.fond}, cartes ${etat.carte}`)
      if (CAPTURES) await page.screenshot({ path: join(CAPTURES, `sombre-${mobile ? 'telephone' : 'ordi'}${r.replace(/\//g, '-')}.png`), fullPage: !mobile })
    }
    verifier(erreurs.length === 0, `sombre ${mobile ? 'téléphone' : 'ordinateur'} : 0 erreur console`)
    await ctx.close()
  }

  /* 5. Captures pour le professeur. */
  if (CAPTURES) {
    console.log('\n# Captures')
    const vues = [
      ['01-contenu-ordi', '/guide/contenu', false, true],
      ['02-contenu-telephone', '/guide/contenu', true, false],
      ['03-chapitre-statistique-ordi', '/guide/contenu/4e/statistique-descriptive', false, true],
      ['04-chapitre-coniques-telephone', '/guide/contenu/6e-6h/coniques', true, false],
      ['05-accueil-guide-ordi', '/guide', false, false],
      ['06-catalogue-professeur-ordi', '/guide/professeur', false, false],
    ]
    for (const [nom, r, mobile, pleine] of vues) {
      const { ctx, page } = await contexte(b, { mobile, dsf: 2 })
      await ouvrir(page, r)
      await page.evaluate(async () => {
        for (let y = 0; y < document.documentElement.scrollHeight; y += 500) {
          window.scrollTo(0, y)
          await new Promise((res) => setTimeout(res, 30))
        }
        window.scrollTo(0, 0)
      })
      await page.waitForTimeout(500)
      await page.screenshot({ path: join(CAPTURES, `${nom}.png`), fullPage: pleine })
      await ctx.close()
    }
  }
} finally {
  await b.close()
  serveur.close()
}
console.log(`\n${ok} vérifications réussies, ${echecs.length} échec(s).`)
for (const e of echecs) console.log(`  - ${e}`)
process.exit(echecs.length ? 1 : 0)
