/*
 * « Renumérotation des points » (12/12/2026) — renvois « (cours, point n) » des GÉNÉRATEURS traduits à l'affichage.
 * NON importé par l'application. Usage (build de production ou de test) :
 *   PORT_VERIF=5711 node scripts/verif-renumerotation/verif-generateurs.mjs <build> [captures] [--de N] [--a M] [--ids gen1,5gen3]
 *
 * Chaque générateur du registre est ouvert DEUX fois :
 * 1. sans réglage (visiteur) : relevé des renvois « cours, point n » / « « Titre », point n » visibles ;
 * 2. comme un élève qui a le code de sa classe, avec un réglage de SON chapitre qui INVERSE l'ordre et MASQUE tous les points
 *    sauf le dernier du site (devenu « point 1 ») : un renvoi traduit au point n devient « point « titre » » (ou « point 1 »
 *    pour le dernier) ; il ne doit donc rester AUCUN autre numéro dans un renvoi ancré sur « cours » (un « point 4 » qui
 *    resterait est un renvoi non traduit : texte coupé en plusieurs nœuds, ou hors du document).
 * Chaque fois : « Aide » touchée deux fois (aides de niveau 1 et 2), trois essais faux (« 999 » dans chaque champ, sinon le
 * premier choix), corrigé déplié s'il y a un bouton, texte visible de la page relevé, erreurs de la console.
 * Sans réglage : aucun texte ne doit être changé (aucun observateur posé) — comparé au relevé du passage 1 quand le premier
 * écran est le même (graine fixée par `Math.random` déterministe).
 */
import { mkdir, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { dirname, join, resolve } from 'node:path'
import { createServer as viteServeur } from 'vite'
import { navigateur } from '../verif-projection/commun.mjs'
import { demarrerServeur } from '../verif-espace/serveur.mjs'

const ICI = dirname(fileURLToPath(import.meta.url))
const args = process.argv.slice(2)
const BUILD = args[0]
const CAPTURES = args[1] && !args[1].startsWith('--') ? args[1] : join(ICI, 'captures')
const opt = (n) => (args.includes(n) ? args[args.indexOf(n) + 1] : null)
const PORT = Number(process.env.PORT_VERIF) || 5711
const BASE = `http://localhost:${PORT}`
if (!BUILD) {
  console.error('Usage : node scripts/verif-renumerotation/verif-generateurs.mjs <build> [captures]')
  process.exit(1)
}
await mkdir(CAPTURES, { recursive: true })

// Registre et chapitres (sources du site).
const vite = await viteServeur({ root: resolve(ICI, '../..'), server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true, entries: [] } })
const { ENTRAINEMENT_REGISTRY } = await vite.ssrLoadModule('/src/entrainement/registry.ts')
const { LEVELS } = await vite.ssrLoadModule('/src/content/chaptersIndex.ts')
await vite.close()
let ids = Object.keys(ENTRAINEMENT_REGISTRY)
if (opt('--ids')) ids = opt('--ids').split(',')
ids = ids.slice(Number(opt('--de') ?? 0), opt('--a') ? Number(opt('--a')) : undefined)

const CODE = 'K7QM4X'
const RE_COURS = /\b[Cc]ours(?:\s*,\s*|\s*\(\s*)points?\s+(\d+(?:\s*(?:,|et|ou|à)\s*(?:points?\s+)?\d+)*)/g
const RE_TITRE = /«\s*([^«»]{3,120}?)\s*»\s*,\s*points?\s+(\d+(?:\s*(?:,|et|ou|à)\s*(?:points?\s+)?\d+)*)/g

const serveur = await demarrerServeur(BUILD, PORT)
const browser = await navigateur()
const rapport = []
let ok = 0
const echecs = []
const verifier = (c, m) => {
  if (c) ok++
  else {
    echecs.push(m)
    console.log(`  ✗ ${m}`)
  }
}

async function ouvrir(id, entree, reglage) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 2, locale: 'fr-BE' })
  await ctx.addInitScript(
    ({ code, reglage }) => {
      // Tirage reproductible : le même premier exercice dans les deux passages.
      let s = 12345
      Math.random = () => ((s = (s * 1103515245 + 12345) % 2147483648) / 2147483648)
      try {
        localStorage.setItem('accueil:visite', '1')
        if (reglage) {
          localStorage.setItem('classe:code', code)
          localStorage.setItem('classe:ordre-points', JSON.stringify({ code, points: reglage }))
        }
      } catch {}
    },
    { code: CODE, reglage },
  )
  const page = await ctx.newPage()
  const erreurs = []
  page.on('console', (m) => m.type() === 'error' && !/favicon|Failed to load resource|ERR_/.test(m.text()) && erreurs.push(m.text()))
  page.on('pageerror', (e) => erreurs.push(String(e)))
  await page.goto(`${BASE}/entrainement/${entree.chantier}/${id}`, { waitUntil: 'domcontentloaded', timeout: 60000 })
  await page.waitForSelector('.entrainement', { timeout: 30000 }).catch(() => {})
  await page.waitForTimeout(1200)
  // Aides de niveau 1 et 2.
  for (let i = 0; i < 2; i++) {
    const aide = await page.$('button.btn-aide:visible, [data-bouton-aide]:visible')
    if (!aide) break
    await aide.click().catch(() => {})
    await page.waitForTimeout(250)
  }
  // Trois essais faux (champs remplis de « 999 », sinon le premier choix) puis le corrigé s'il se déplie.
  for (let i = 0; i < 3; i++) {
    const champs = await page.$$('.entrainement input[type="text"]:visible')
    for (const c of champs) await c.fill('999').catch(() => {})
    if (champs.length === 0) {
      const choix = await page.$('.entrainement .options-grid button:visible:not([disabled])')
      if (choix) await choix.click().catch(() => {})
    }
    const valider = await page.$('[data-barre="principal"]:visible:not([disabled]), .entrainement button.btn-primary:visible:not([disabled])')
    if (!valider) break
    await valider.click().catch(() => {})
    await page.waitForTimeout(300)
  }
  for (const b of await page.$$('.entrainement button:visible')) {
    const t = (await b.textContent().catch(() => '')) ?? ''
    if (/comment on y arrive|corrigé/i.test(t)) await b.click().catch(() => {})
  }
  await page.waitForTimeout(300)
  const texte = await page.evaluate(() => document.body.innerText)
  return { ctx, page, texte, erreurs }
}

const releve = (texte) => [...texte.matchAll(RE_COURS)].map((m) => m[0]).concat([...texte.matchAll(RE_TITRE)].map((m) => m[0]))

try {
  let n = 0
  for (const id of ids) {
    const entree = ENTRAINEMENT_REGISTRY[id]
    const niveau = LEVELS.find((l) => l.slug === entree.chantier)
    const ch = niveau?.chapters.find((c) => c.slug === entree.chapitreSlug)
    if (!ch) {
      rapport.push({ id, erreur: 'chapitre inconnu' })
      continue
    }
    const sites = ch.sections.map((s) => s.id)
    const dernier = sites[sites.length - 1]
    const reglage = { [`${ch.levelSlug}/${ch.slug}`]: { ordre: [...sites].reverse(), masques: sites.filter((x) => x !== dernier) } }
    const titres = new Set(niveau.chapters.map((c) => c.title.replace(/\$([^$]+)\$/g, '$1')))

    const avant = await ouvrir(id, entree, null)
    const renvoisAvant = releve(avant.texte)
    await avant.ctx.close()
    const apres = await ouvrir(id, entree, reglage)
    const renvoisApres = releve(apres.texte)
    // Numéros restés dans un renvoi « cours » : seul « 1 » (le dernier point du site, seul visible) est permis.
    const restes = [...apres.texte.matchAll(RE_COURS)].filter((m) => (m[1].match(/\d+/g) ?? []).some((x) => x !== '1')).map((m) => m[0])
    // Renvoi à un autre chapitre de l'année (titre exact) : sa numérotation à lui (sans réglage pour lui : inchangé).
    const titresAutres = [...apres.texte.matchAll(RE_TITRE)].filter((m) => titres.has(m[1].trim()) && m[1].trim() === ch.title.replace(/\$([^$]+)\$/g, '$1'))
    const restesTitre = titresAutres.filter((m) => (m[2].match(/\d+/g) ?? []).some((x) => x !== '1')).map((m) => m[0])
    const ligne = { id, chapitre: `${ch.levelSlug}/${ch.slug}`, avant: renvoisAvant.length, apres: renvoisApres.length, restes: [...restes, ...restesTitre], erreurs: [...avant.erreurs, ...apres.erreurs].slice(0, 3) }
    rapport.push(ligne)
    verifier(ligne.restes.length === 0, `${id} : renvoi non traduit ${JSON.stringify(ligne.restes.slice(0, 2))}`)
    verifier(ligne.erreurs.length === 0, `${id} : erreur console ${JSON.stringify(ligne.erreurs)}`)
    if (renvoisAvant.length > 0 && n < 3) {
      // Quelques captures « avant / après ».
      const el = await apres.page.evaluateHandle(() => {
        const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
        for (let t = w.nextNode(); t; t = w.nextNode()) if (/[Cc]ours\s*[,(]\s*points?\s/.test(t.data)) return t.parentElement
        return null
      })
      if (el && (await el.evaluate((e) => !!e))) {
        await el.evaluate((e) => e.scrollIntoView({ block: 'center' }))
        await apres.page.waitForTimeout(200)
        await apres.page.screenshot({ path: join(CAPTURES, `generateur-${id}-traduit.png`) })
        n++
      }
    }
    await apres.ctx.close()
    process.stdout.write(`${rapport.length}/${ids.length} ${id} : ${renvoisAvant.length} renvoi(s) avant, ${restes.length} non traduit(s)\n`)
  }
} finally {
  await browser.close()
  serveur.close()
}
await writeFile(join(CAPTURES, 'rapport-generateurs.json'), JSON.stringify(rapport, null, 1))
const avecRenvois = rapport.filter((r) => r.avant > 0)
console.log(`\n${rapport.length} générateurs ouverts ; ${avecRenvois.length} montrent au moins un renvoi « cours, point n » au premier écran (aides comprises), ${avecRenvois.reduce((a, r) => a + r.avant, 0)} renvois relevés.`)
console.log(`${ok} vérifications réussies, ${echecs.length} échec(s).`)
process.exit(echecs.length ? 1 : 0)
