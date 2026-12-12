/*
 * Vérifications Playwright des pages « domaine en images » du lot V1 de la vitrine du guide (12/12/2026) — projeter,
 * traceur 3D, exercices, évaluations, impression — sur le build de PRODUCTION. NON importé par l'application.
 *
 * Usage : node scripts/verif-guide/verif-vitrine-a.mjs --dist <dossier du build, pré-rendu compris> [--captures <dossier>]
 *   PORT_VERIF=<port> (défaut 5621).
 *
 * Vérifie, pour chaque page, sur iPhone 13 et à 1 280 × 800 (et une fois en thème sombre) : pré-rendu (h1, une carte par
 * possibilité), une carte par possibilité au même rang (titre du catalogue), une image par carte chargée, non vide (pixels
 * variés) et légère (≤ 50 Ko), texte de carte sans mini-syntaxe restée brute, filtres (compte de chaque onglet = cartes
 * montrées), ancres `#p-<domaine>-<rang>` (la carte visée est à l'écran), lien « Comment faire › » vers une fiche qui
 * existe, lien depuis le catalogue, 0 erreur console, aucune page plus large que l'écran. `--captures` : captures pour le
 * professeur (dsf 2) de chaque page, téléphone et ordinateur, plus une en sombre.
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
const PORT = Number(process.env.PORT_VERIF) || 5621
const BASE = `http://localhost:${PORT}`
const DOMAINES = ['projeter', 'traceur-3d', 'exercices', 'evaluations', 'imprimer']
if (CAPTURES) mkdirSync(CAPTURES, { recursive: true })

let ok = 0
const echecs = []
/** Espaces (insécables comprises) ramenées à une espace simple. */
const esp = (t) => String(t).replace(/[\s\u00a0\u202f]+/g, ' ').trim()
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

const serveur = await demarrerServeur(DIST, PORT)
const b = await navigateur()
try {
  /* 1. Pré-rendu. */
  console.log('\n# Pré-rendu')
  for (const id of DOMAINES) {
    const d = g.DOMAINES_PROFESSEUR.find((x) => x.id === id)
    const dep = g.depliageDe('professeur', id)
    verifier(!!d && !!dep && dep.cartes.length === d.possibilites.length, `${id} : une carte par possibilité (${dep?.cartes.length} / ${d?.possibilites.length})`)
    const f = join(DIST, 'guide/professeur/domaine', id, 'index.html')
    if (!existsSync(f)) {
      verifier(false, `${id} : page pré-rendue absente`)
      continue
    }
    const html = readFileSync(f, 'utf8')
    verifier(/<h1[^>]*>/.test(html) && (html.match(/class="gt-carte"/g) ?? []).length === d.possibilites.length, `${id} : pré-rendu avec ses ${d.possibilites.length} cartes`)
    for (const c of dep.cartes) {
      const cap = g.CAPTURES[c.capture]
      const fichier = join(DIST, 'guide', cap?.fichier ?? '_')
      verifier(!!cap && existsSync(fichier), `${id} carte ${c.rang + 1} : image ${c.capture} dans le build`)
      if (cap && existsSync(fichier)) verifier(statSync(fichier).size <= 50 * 1024, `${id} carte ${c.rang + 1} : image ${c.capture} ≤ 50 Ko (${Math.round(statSync(fichier).size / 1024)} Ko)`)
    }
  }
  const catalogue = readFileSync(join(DIST, 'guide/professeur/index.html'), 'utf8')
  for (const id of DOMAINES) verifier(catalogue.includes(`href="/guide/professeur/domaine/${id}"`), `catalogue : lien vers le domaine ${id} en images`)

  /* 2. Chaque page, téléphone et ordinateur. */
  for (const mobile of [true, false]) {
    console.log(`\n# Pages (${mobile ? 'iPhone 13' : '1 280 × 800'})`)
    const { ctx, page, erreurs } = await contexte(b, { mobile })
    for (const id of DOMAINES) {
      const d = g.DOMAINES_PROFESSEUR.find((x) => x.id === id)
      const dep = g.depliageDe('professeur', id)
      const chemin = `/guide/professeur/domaine/${id}`
      const avant = erreurs.length
      await page.goto(BASE + chemin, { waitUntil: 'networkidle' })
      await page.waitForSelector('main.gd h1', { timeout: 30000 })
      await toutCharger(page)
      const info = await page.evaluate(() => {
        const cartes = [...document.querySelectorAll('.gt-carte')]
        return {
          h1: document.querySelector('h1')?.textContent ?? '',
          large: document.documentElement.scrollWidth,
          ecran: window.innerWidth,
          cartes: cartes.map((c) => {
            const img = c.querySelector('img')
            let varie = false
            if (img && img.naturalWidth > 0) {
              const cv = document.createElement('canvas')
              cv.width = 64
              cv.height = 36
              const cx = cv.getContext('2d')
              cx.drawImage(img, 0, 0, 64, 36)
              const px = cx.getImageData(0, 0, 64, 36).data
              const valeurs = new Set()
              for (let i = 0; i < px.length; i += 4) valeurs.add(((px[i] >> 4) << 8) | ((px[i + 1] >> 4) << 4) | (px[i + 2] >> 4))
              varie = valeurs.size >= 6
            }
            const r = img?.getBoundingClientRect()
            return {
              id: c.id,
              titre: c.querySelector('.gt-t')?.textContent ?? '',
              texte: c.querySelector('.gt-p')?.textContent ?? '',
              chargee: !!img && img.complete && img.naturalWidth > 0,
              varie,
              hauteur: r ? r.height : 0,
              largeurCarte: c.getBoundingClientRect().width,
              alt: img?.getAttribute('loading'),
              fiche: c.querySelector('a.gc-comment')?.getAttribute('href') ?? null,
            }
          }),
        }
      })
      verifier(esp(info.h1) === esp(d.titre), `${id} : titre « ${info.h1.trim()} »`)
      verifier(info.large <= info.ecran, `${id} : pas plus large que l'écran (${info.large} / ${info.ecran})`)
      verifier(info.cartes.length === d.possibilites.length, `${id} : ${info.cartes.length} cartes affichées`)
      info.cartes.forEach((c, i) => {
        const rang = dep.cartes[i]?.rang ?? i
        verifier(c.id === `p-${id}-${rang + 1}`, `${id} carte ${i + 1} : ancre p-${id}-${rang + 1} (${c.id})`)
        verifier(esp(c.titre) === esp(d.possibilites[rang].titre), `${id} carte ${i + 1} : titre du catalogue (${c.titre})`)
        verifier(c.chargee && c.varie, `${id} carte ${i + 1} : image chargée et non vide`)
        verifier(c.hauteur > 80 && c.hauteur <= c.largeurCarte, `${id} carte ${i + 1} : image au format de la carte (${Math.round(c.hauteur)} px)`)
        verifier(c.alt === 'lazy', `${id} carte ${i + 1} : image chargée à la demande`)
        verifier(c.texte.length > 30 && !/\*\*|\[\[|\]\]|`/.test(c.texte), `${id} carte ${i + 1} : texte rendu sans mini-syntaxe brute`)
        if (c.fiche) verifier(!!g.trouverFiche('professeur', c.fiche.split('/').pop()), `${id} carte ${i + 1} : « Comment faire › » vers une fiche existante (${c.fiche})`)
      })
      // Filtres.
      if (dep.onglets?.length) {
        for (const o of dep.onglets) {
          const attendu = dep.cartes.filter((c) => c.onglet === o).length
          const bouton = page.locator('.gt-onglets button', { hasText: o }).first()
          await bouton.click()
          await page.waitForTimeout(150)
          const n = await page.locator('.gt-carte').count()
          verifier(n === attendu && (await bouton.getAttribute('aria-pressed')) === 'true', `${id} : filtre « ${o} » → ${n} cartes (attendu ${attendu})`)
        }
        await page.locator('.gt-onglets button', { hasText: 'Tout' }).first().click()
        await page.waitForTimeout(150)
        verifier((await page.locator('.gt-carte').count()) === dep.cartes.length, `${id} : « Tout » remet toutes les cartes`)
      }
      // Ancre : la dernière carte.
      const derniere = dep.cartes[dep.cartes.length - 1]
      await page.goto(`${BASE}${chemin}#p-${id}-${derniere.rang + 1}`, { waitUntil: 'networkidle' })
      await page.waitForTimeout(900)
      const vue = await page.evaluate((a) => {
        const el = document.getElementById(a)
        if (!el) return null
        const r = el.getBoundingClientRect()
        return r.top < window.innerHeight && r.bottom > 0
      }, `p-${id}-${derniere.rang + 1}`)
      verifier(vue === true, `${id} : ancre #p-${id}-${derniere.rang + 1} amenée à l'écran`)
      verifier(erreurs.length === avant, `${id} : 0 erreur console (${erreurs.slice(avant).join(' | ').slice(0, 200)})`)
      if (CAPTURES) {
        const { ctx: c2, page: p2 } = await contexte(b, { mobile, dsf: 2 })
        await p2.goto(BASE + chemin, { waitUntil: 'networkidle' })
        await toutCharger(p2)
        await p2.screenshot({ path: join(CAPTURES, `${id}-${mobile ? 'iphone' : 'ordinateur'}.png`), fullPage: !mobile })
        if (mobile) {
          await p2.evaluate(() => {
            const c = document.querySelector('.gt-carte')
            window.scrollTo(0, c.getBoundingClientRect().top + window.scrollY - 70)
          })
          await p2.waitForTimeout(400)
          await p2.screenshot({ path: join(CAPTURES, `${id}-iphone-cartes.png`) })
        }
        await c2.close()
      }
    }
    // Lien depuis le catalogue (JavaScript compris).
    await page.goto(`${BASE}/guide/professeur`, { waitUntil: 'networkidle' })
    for (const id of DOMAINES) verifier((await page.locator(`a[href="/guide/professeur/domaine/${id}"]`).count()) >= 1, `catalogue (${mobile ? 'téléphone' : 'ordinateur'}) : lien vers ${id}`)
    await ctx.close()
  }

  /* 3. Thème sombre. */
  console.log('\n# Sombre')
  {
    const { ctx, page, erreurs } = await contexte(b, { mobile: true, sombre: true, dsf: CAPTURES ? 2 : 1 })
    for (const id of DOMAINES) {
      await page.goto(`${BASE}/guide/professeur/domaine/${id}`, { waitUntil: 'networkidle' })
      await toutCharger(page)
      const r = await page.evaluate(() => {
        const fond = getComputedStyle(document.body).backgroundColor
        const carte = getComputedStyle(document.querySelector('.gt-carte')).backgroundColor
        const texte = getComputedStyle(document.querySelector('.gt-t')).color
        const lum = (c) => {
          const [r, g, b] = c.match(/\d+/g).map(Number)
          return 0.2126 * r + 0.7152 * g + 0.0722 * b
        }
        return { fond: lum(fond), carte: lum(carte), texte: lum(texte), large: document.documentElement.scrollWidth, ecran: window.innerWidth }
      })
      verifier(r.fond < 80 && r.carte < 90 && r.texte > 150, `${id} (sombre) : fond et cartes sombres, texte clair`)
      verifier(r.large <= r.ecran, `${id} (sombre) : pas plus large que l'écran`)
      if (CAPTURES && id === 'projeter') await page.screenshot({ path: join(CAPTURES, `${id}-iphone-sombre.png`) })
    }
    verifier(erreurs.length === 0, `sombre : 0 erreur console (${erreurs.join(' | ').slice(0, 200)})`)
    await ctx.close()
  }
} finally {
  await b.close()
  serveur.close()
}

console.log(`\n${ok} vérifications réussies, ${echecs.length} échec(s).`)
if (echecs.length) process.exit(1)
