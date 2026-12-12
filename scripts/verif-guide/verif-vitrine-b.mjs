/*
 * Vérifications Playwright de la vitrine du guide, lot B (12/12/2026) — NON importé par l'application.
 * Pages : `/guide/professeur/domaine/{classes,page-classe,documents,reglages}` et les sept parties élève
 * `/guide/eleve/domaine/{cours,reviser,entrainer,interro,classe,lire,reperer}`, sur le build de PRODUCTION (pré-rendu compris).
 *
 * Usage : node scripts/verif-guide/verif-vitrine-b.mjs --dist <dossier du build> [--captures <dossier>]   (PORT_VERIF, défaut 5637)
 *
 * Vérifie, sur iPhone 13 et à 1 280 × 800 (et une fois en thème sombre) : pré-rendu (h1, une carte par possibilité), une
 * carte par possibilité dans le même ordre (ancre `#p-<domaine>-<rang>`), chaque image chargée, nette (≥ 1,5 pixel d'image
 * par pixel affiché sur téléphone) et qui remplit son cadre sans bande vide, `loading="lazy"`, poids ≤ 60 Ko, aucune page
 * plus large que l'écran, 0 erreur console ; catalogues : le lien « Voir en images » / « Voir … en détail » de chaque domaine
 * visible, dans l'écran, ≥ 44 px de haut et qui mène à la page ; textes des cartes élève ≤ 20 mots par phrase.
 * `--captures` : captures pour le professeur (dsf 2, pages telles qu'un visiteur les voit).
 */
import { readFileSync, existsSync, statSync, mkdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium, devices } from 'playwright'
import { createServer } from 'vite'
import { demarrerServeur } from '../verif-espace/serveur.mjs'

const ICI = dirname(fileURLToPath(import.meta.url))
const RACINE = join(ICI, '..', '..')
const args = process.argv.slice(2)
const option = (n) => (args.includes(n) ? args[args.indexOf(n) + 1] : null)
const DIST = option('--dist') ?? join(RACINE, 'dist')
const CAPTURES = option('--captures')
const PORT = Number(process.env.PORT_VERIF) || 5637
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

const LOT = [
  ['professeur', 'classes'],
  ['professeur', 'page-classe'],
  ['professeur', 'documents'],
  ['professeur', 'reglages'],
  ...['cours', 'reviser', 'entrainer', 'interro', 'classe', 'lire', 'reperer'].map((d) => ['eleve', d]),
]
const domaine = (pub, id) => (pub === 'professeur' ? g.DOMAINES_PROFESSEUR : g.DOMAINES_ELEVE).find((d) => d.id === id)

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
  return { ctx, page: await ctx.newPage(), erreurs }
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
  await page.evaluate(() => Promise.all([...document.images].filter((i) => !i.complete).map((i) => new Promise((r) => (i.onload = i.onerror = r)))))
  await page.evaluate(() => window.scrollTo(0, 0))
}

/** Mots d'une phrase (comme `scripts/lisibilite/mesure.mjs`, sans la mini-syntaxe). */
const phrases = (t) =>
  t
    .replace(/\*\*/g, '')
    .split(/(?<=[.!?…])\s+(?=[A-ZÀ-Ý«0-9])/)
    .map((p) => p.split(/\s+/).filter((m) => /[\p{L}\p{N}]/u.test(m)).length)

const serveur = await demarrerServeur(DIST, PORT)
const b = await navigateur()
try {
  /* 1. Données et pré-rendu. */
  console.log('\n# Données et pré-rendu')
  let poidsTotal = 0
  const vues = new Set()
  for (const [pub, id] of LOT) {
    const dep = g.depliageDe(pub, id)
    const d = domaine(pub, id)
    verifier(!!dep && dep.cartes.length === d.possibilites.length, `${pub}/${id} : une carte par possibilité (${dep?.cartes.length} / ${d.possibilites.length})`)
    for (const c of dep?.cartes ?? []) {
      const cap = g.CAPTURES[c.capture]
      const f = join(RACINE, 'public', 'guide', cap?.fichier ?? '-')
      const poids = existsSync(f) ? statSync(f).size : 0
      if (!vues.has(c.capture)) poidsTotal += poids
      vues.add(c.capture)
      verifier(poids > 0 && poids <= 60 * 1024, `${pub}/${id} carte ${c.rang + 1} : image ${c.capture} présente, ≤ 60 Ko (${Math.round(poids / 1024)} Ko)`)
      // Le cadre de la carte a le format de l'image (aucune bande vide) quand l'image n'est pas recadrée.
      if (!c.cadre && cap) verifier(Math.abs(cap.hauteur / cap.largeur - (c.rapport ?? 0.5625)) < 0.01, `${pub}/${id} carte ${c.rang + 1} : format de l'image = format de la carte`)
      if (pub === 'eleve') {
        const longues = phrases(c.texte).filter((n) => n > 20)
        verifier(longues.length === 0, `${pub}/${id} carte ${c.rang + 1} : phrases ≤ 20 mots (${phrases(c.texte).join(', ')})`)
      }
    }
    const r = `/guide/${pub}/domaine/${id}`
    const f = join(DIST, r, 'index.html')
    const html = existsSync(f) ? readFileSync(f, 'utf8') : ''
    verifier(/<h1[^>]*>/.test(html) && (html.match(/class="gt-carte"/g) ?? []).length === d.possibilites.length, `${r} : pré-rendu (h1, ${d.possibilites.length} cartes)`)
  }
  console.log(`  ${vues.size} images du lot, ${(poidsTotal / 1024).toFixed(0)} Ko`)

  /* 2. Pages, téléphone et ordinateur ; sombre une fois. */
  for (const [mobile, sombre] of [
    [true, false],
    [false, false],
    [true, true],
  ]) {
    console.log(`\n# Pages (${mobile ? 'iPhone 13' : '1 280 × 800'}${sombre ? ', sombre' : ''})`)
    const { ctx, page, erreurs } = await contexte(b, { mobile, sombre })
    for (const [pub, id] of sombre ? LOT.filter((x, i) => i % 3 === 0) : LOT) {
      const r = `/guide/${pub}/domaine/${id}`
      const avant = erreurs.length
      await ouvrir(page, r)
      await toutCharger(page)
      const d = domaine(pub, id)
      const etat = await page.evaluate(() => ({
        large: document.documentElement.scrollWidth,
        ecran: window.innerWidth,
        cartes: [...document.querySelectorAll('.gt-carte')].map((c) => {
          const img = c.querySelector('img')
          const cadre = c.querySelector('.gd-cadre')?.getBoundingClientRect()
          const ib = img?.getBoundingClientRect()
          return {
            id: c.id,
            titre: c.querySelector('.gt-t')?.textContent ?? '',
            ok: !!img && img.complete && img.naturalWidth > 0,
            lazy: img?.getAttribute('loading') === 'lazy',
            nette: img && cadre ? img.naturalWidth / cadre.width : 0,
            remplit: !!(ib && cadre && ib.left <= cadre.left + 1 && ib.right >= cadre.right - 1 && ib.top <= cadre.top + 1 && ib.bottom >= cadre.bottom - 1),
          }
        }),
      }))
      verifier(etat.large <= etat.ecran, `${r} : pas plus large que l'écran (${etat.large} / ${etat.ecran})`)
      verifier(etat.cartes.length === d.possibilites.length, `${r} : ${d.possibilites.length} cartes affichées (${etat.cartes.length})`)
      etat.cartes.forEach((c, i) => {
        const p = d.possibilites[i]
        verifier(c.id === `p-${id}-${i + 1}` && c.titre.replace(/\s/g, ' ') === p.titre.replace(/\s/g, ' '), `${r} carte ${i + 1} : même rang que le catalogue (${c.id}, « ${c.titre} »)`)
        verifier(c.ok && c.lazy, `${r} carte ${i + 1} : image chargée, à la demande`)
        verifier(c.remplit, `${r} carte ${i + 1} : l'image remplit son cadre`)
        verifier(c.nette >= (mobile ? 1.5 : 1), `${r} carte ${i + 1} : image nette (${c.nette.toFixed(2)} px d'image par px affiché)`)
      })
      verifier(erreurs.length === avant, `${r} : 0 erreur console ${erreurs.slice(avant).join(' | ').slice(0, 200)}`)
      if (CAPTURES && !sombre) await page.screenshot({ path: join(CAPTURES, `${pub}-${id}-${mobile ? 'telephone' : 'ordinateur'}.png`), fullPage: true }).catch(() => {})
    }
    await ctx.close()
  }
  // Captures nettes (dsf 2) pour le professeur : le haut de chaque page, téléphone et ordinateur.
  if (CAPTURES) {
    for (const mobile of [true, false]) {
      const { ctx, page } = await contexte(b, { mobile, dsf: 2 })
      for (const [pub, id] of LOT) {
        await ouvrir(page, `/guide/${pub}/domaine/${id}`)
        await toutCharger(page)
        await page.screenshot({ path: join(CAPTURES, `${pub}-${id}-${mobile ? 'telephone' : 'ordinateur'}-haut.png`) })
      }
      await ctx.close()
    }
  }

  /* 3. Catalogues : le lien vers chaque domaine en images. */
  for (const mobile of [true, false]) {
    console.log(`\n# Catalogues (${mobile ? 'iPhone 13' : '1 280 × 800'})`)
    const { ctx, page, erreurs } = await contexte(b, { mobile, dsf: mobile ? 2 : 1 })
    for (const pub of ['eleve', 'professeur']) {
      await ouvrir(page, `/guide/${pub}`)
      for (const [p2, id] of LOT.filter((x) => x[0] === pub)) {
        const lien = page.locator(`section#${id} a.gc-detail`)
        verifier((await lien.count()) === 1, `/guide/${pub} #${id} : lien vers le domaine en images`)
        if (!(await lien.count())) continue
        await lien.scrollIntoViewIfNeeded()
        const bb = await lien.boundingBox()
        const ecran = page.viewportSize().width
        verifier(bb && bb.height >= 44 && bb.x >= 0 && bb.x + bb.width <= ecran, `/guide/${pub} #${id} : lien visible, dans l'écran, ≥ 44 px (${bb && Math.round(bb.height)} px)`)
        verifier((await lien.getAttribute('href')) === `/guide/${p2}/domaine/${id}`, `/guide/${pub} #${id} : le lien mène à la page`)
        if (mobile && pub === 'eleve' && CAPTURES && id === 'cours') {
          const tete = page.locator('section#cours .gc-tete')
          await tete.screenshot({ path: join(CAPTURES, 'catalogue-eleve-lien-telephone.png') })
        }
      }
      verifier((await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)), `/guide/${pub} : pas plus large que l'écran`)
    }
    // Le lien mène bien à la page.
    await ouvrir(page, '/guide/eleve')
    await page.locator('section#lire a.gc-detail').click()
    await page.waitForURL(/\/guide\/eleve\/domaine\/lire$/)
    await page.waitForSelector('.gt-carte')
    verifier(true, 'catalogue élève → « Voir en images » → page de la partie')
    verifier(erreurs.length === 0, `catalogues : 0 erreur console ${erreurs.join(' | ').slice(0, 200)}`)
    await ctx.close()
  }
} finally {
  await b.close()
  serveur.close()
}
console.log(`\n${ok} vérifications réussies, ${echecs.length} échec(s).`)
process.exit(echecs.length ? 1 : 0)
