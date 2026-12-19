/*
 * « Même exercice » en basculant « Pas à pas ⁄ Énoncé complet » (demande du professeur du 18/12/2026) — vérification
 * Playwright de CHAQUE générateur à interrupteur (adaptateur papier). NON importé par l'application.
 * Usage :
 *   node scripts/verif-enonce-complet/verif-meme-exercice.mjs --dist <build> [--ids gen1,gen10] [--pages 3]
 *        [--sortie <fichier.json>] [--captures <dossier>]
 *
 * Pour chaque générateur (1 280 px, clair) :
 *  1. « Pas à pas » : texte P1 de l'exercice affiché (formules lues dans leur source TeX, textes des figures SVG compris ;
 *     sans la barre, l'interrupteur, le choix du type, les boutons ni les champs) ;
 *  2. → « Énoncé complet » : l'exercice des écrans est-il REPRIS ? (`data-repris="oui"` : même graine, même variante, et
 *     l'adaptateur redonne une instance de MÊME empreinte que celle des écrans — sinon « non » et nouvel exercice) ;
 *     énoncé E1 ; les nombres de P1 sont-ils dans E1 (contrôle de vraisemblance, à l'écriture près) ;
 *  3. → « Pas à pas » : texte P2 ; P2 = P1 exigé (même exercice, même rendu) ;
 *  4. « Énoncé complet » → « Nouvel exercice » : énoncé E3 ; → « Pas à pas » (P3) → « Énoncé complet » : E4 = E3 et
 *     repris = « oui » exigés (l'exercice tiré par l'énoncé complet est bien celui que les écrans ont rejoué) ;
 *  5. « Pas à pas » : « Nouvel exercice » (s'il y en a un), puis → « Énoncé complet » : repris (le tirage neuf des écrans
 *     est noté, ou oublié — jamais l'exercice d'avant).
 * Résultat : par générateur, les verdicts des sens P→E (2 et 5), E→P (3 et 4) ; liste des écarts.
 */
import { chromium } from 'playwright'
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { demarrerServeur } from '../verif-espace/serveur.mjs'

const ICI = dirname(fileURLToPath(import.meta.url))
const RACINE = resolve(ICI, '..', '..')
const arg = (n) => {
  const i = process.argv.indexOf(n)
  return i > 0 ? process.argv[i + 1] : null
}
const DIST = arg('--dist')
if (!DIST) {
  console.error('Usage : node scripts/verif-enonce-complet/verif-meme-exercice.mjs --dist <build> [--ids a,b] [--pages 3] [--sortie f.json]')
  process.exit(1)
}
const PAGES = Number(arg('--pages') ?? 3)
const SORTIE = arg('--sortie')
const CAPTURES = arg('--captures')
if (CAPTURES) mkdirSync(CAPTURES, { recursive: true })
const PORT = Number(arg("--port") ?? 5431)

// Générateurs à interrupteur (même lecture que `vite.config.ts`) et leur année (registre).
const registreSrc = readFileSync(join(RACINE, 'src/lib/evaluationAdapterRegistry.ts'), 'utf8')
const avecEc = new Set()
for (const m of registreSrc.matchAll(/^\s+'?([0-9a-z]*gen\d+)'?\s*:/gm)) avecEc.add(m[1])
for (const m of registreSrc.matchAll(/REGISTRY_[0-9A-Z]+\['([0-9a-z]*gen\d+)'\]\s*=/g)) avecEc.add(m[1])
const entrainementSrc = readFileSync(join(RACINE, 'src/entrainement/registry.ts'), 'utf8')
const constantes = new Map()
for (const m of entrainementSrc.matchAll(/const (CH_[A-Z0-9_]+): ChapitreInfo = \{ chantier: '([^']+)'/g)) constantes.set(m[1], m[2])
const annee = new Map()
for (const m of entrainementSrc.matchAll(/^\s+'?([0-9a-z]*gen\d+)'?: entree\((CH_[A-Z0-9_]+),/gm)) annee.set(m[1], constantes.get(m[2]))
let ids = [...avecEc].filter((id) => annee.has(id)).sort((a, b) => a.localeCompare(b, 'fr', { numeric: true }))
if (arg('--ids')) ids = arg('--ids').split(',')
if (arg('--ids-fichier')) ids = readFileSync(arg('--ids-fichier'), 'utf8').split(/\s+/).filter(Boolean)

/** Texte d'une zone : formules par leur TeX, textes des figures SVG, sans contrôles ni chrome. */
function lireTexte(selecteur, sansTete) {
  const z = document.querySelector(selecteur)
  if (!z) return null
  const c = z.cloneNode(true)
  if (sansTete) c.querySelectorAll('.app-header, header, .progression-puces, [class*="puces"], [class*="etape-compteur"]').forEach((n) => n.remove())
  c.querySelectorAll('.gen-bascule, .gen-bascule-ligne, .gen-barre, .selecteur-variante-bloc, button, input, textarea, select, script, style, .ge-fin-ex, .sr-only, .ec-actions, .ec-resolution, .video-generateur-lien, [data-voix-ajout]').forEach((n) => n.remove())
  c.querySelectorAll('.katex').forEach((k) => {
    const tex = k.querySelector('annotation[encoding="application/x-tex"]')?.textContent ?? k.textContent
    k.replaceWith(document.createTextNode(` ⟦${tex}⟧ `))
  })
  c.querySelectorAll('svg').forEach((s) => {
    const t = [...s.querySelectorAll('text')].map((x) => x.textContent.trim()).filter(Boolean).join(' | ')
    s.replaceWith(document.createTextNode(` ⟨svg ${t}⟩ `))
  })
  c.querySelectorAll('[id]').forEach((n) => n.removeAttribute('id'))
  return c.textContent.replace(/\s+/g, ' ').trim()
}

/** Nombres d'un texte (entiers et décimaux, virgule ou point), pour le contrôle de vraisemblance. */
function nombres(t) {
  return (t.match(/\d+(?:[.,{}]+\d+)?/g) ?? []).map((x) => x.replace(/[{}]/g, '').replace(',', '.')).filter((x) => x.length > 1 || Number(x) > 1)
}

async function stable(page, lecture, delai = 250, max = 8000) {
  let avant = null
  const fin = Date.now() + max
  while (Date.now() < fin) {
    const t = await page.evaluate(lecture)
    if (t !== null && t === avant) return t
    avant = t
    await page.waitForTimeout(delai)
  }
  return avant
}

const LIRE_P = `(${lireTexte.toString()})('.entrainement .app-shell:not(.ec-shell)') ?? (${lireTexte.toString()})('.entrainement')`
/** Énoncé et écran des « Pas à pas » sans l'en-tête (« 5e (6h) — Entraînement », titre) ni les puces d'étapes : nombres comparés à l'énoncé complet. */
const LIRE_P_DONNEES = `(${lireTexte.toString()})('.entrainement .app-shell:not(.ec-shell)', true)`
const LIRE_E = `(${lireTexte.toString()})('.ec-enonce')`

const bascule = (page, nom) => page.locator('.gen-bascule:visible button', { hasText: nom })

async function versE(page) {
  await bascule(page, 'Énoncé complet').click()
  await page.waitForSelector('.ec-shell .ec-enonce, .ec-erreur', { timeout: 30000 })
  const e = await stable(page, LIRE_E)
  const repris = await page.evaluate(() => document.querySelector('.ec-shell')?.getAttribute('data-repris') ?? null)
  return { e, repris }
}
async function versP(page) {
  await bascule(page, 'Pas à pas').click()
  await page.waitForFunction(() => !document.querySelector('.ec-shell') && document.querySelector('.entrainement .app-shell'), null, { timeout: 30000 })
  await page.waitForTimeout(150)
  return stable(page, LIRE_P)
}

async function verifierUn(page, id, erreurs) {
  const r = { id, annee: annee.get(id) }
  erreurs.length = 0
  await page.goto(`http://localhost:${PORT}/entrainement/${annee.get(id)}/${id}`, { waitUntil: 'networkidle', timeout: 60000 })
  await page.waitForSelector('.gen-bascule:visible', { timeout: 30000 })
  // L'appli (chargée à la demande) doit être là AVANT de lire l'exercice et de basculer.
  await page.waitForSelector('.entrainement .app-shell:not(.ec-shell)', { timeout: 30000 })
  const p1 = await stable(page, LIRE_P)
  const d1 = (await page.evaluate(LIRE_P_DONNEES)) ?? ''
  // 2. P → E
  const e1 = await versE(page)
  r.pe = e1.repris === 'oui' || e1.repris === 'tel-quel'
  r.peRepris = e1.repris
  const n1 = nombres(d1)
  const nE = new Set(nombres(e1.e ?? ''))
  r.nombresP = n1.length
  r.nombresAbsents = [...new Set(n1.filter((x) => !nE.has(x)))].slice(0, 8)
  if (CAPTURES && r.pe) await page.screenshot({ path: join(CAPTURES, `${id}-e.png`) })
  // 3. E → P
  const p2 = await versP(page)
  r.ep = p2 === p1
  if (!r.ep) r.diffP = [p1?.slice(0, 300), p2?.slice(0, 300)]
  // 4. E (nouvel exercice) → P → E
  await versE(page)
  const nouvel = page.locator('.ec-shell button', { hasText: /^Nouvel exercice/ }).first()
  if (await nouvel.count()) {
    await nouvel.click()
    await page.waitForTimeout(200)
  }
  const e3 = await stable(page, LIRE_E)
  const p3 = await versP(page)
  const e4 = await versE(page)
  r.epe = e4.repris === 'oui' && e4.e === e3
  r.epeRepris = e4.repris
  r.p3Vide = !p3
  // 5. P : un type d'exercice choisi en pastilles (« Nouvel exercice de ce type » : tirage neuf d'une VARIANTE) → E → P
  await versP(page)
  const declencheur = page.locator('.entrainement .app-shell .ct-declencheur:visible').first()
  if (await declencheur.count()) {
    await declencheur.click()
    const pastille = page.locator('.selecteur-variante-bloc [role="group"] button[aria-pressed]:not([disabled])', { hasNotText: /Au hasard|Les deux/ }).first()
    if (await pastille.count()) {
      r.variante = (await pastille.textContent()).trim().slice(0, 60)
      await pastille.click()
      await page.locator('.selecteur-variante-bloc .ct-appliquer').first().click()
      await page.waitForTimeout(300)
      const pv = await stable(page, LIRE_P)
      const e5 = await versE(page)
      r.pv = e5.repris === 'oui' || e5.repris === 'tel-quel'
      r.pvRepris = e5.repris
      const pv2 = await versP(page)
      r.pvRetour = pv2 === pv
      if (!r.pvRetour) r.diffPv = [pv?.slice(0, 600), pv2?.slice(0, 600)]
      // Le type reste gardé : « Revenir au hasard » (mémoire de l'appareil propre à ce générateur, remise à zéro).
      await page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith('generateur:type:')).forEach((k) => localStorage.removeItem(k)))
    }
  }
  r.erreurs = erreurs.slice(0, 3)
  return r
}

/* ---------------------------------------------------------------- extras (--extra) : ?code=, projection */
const ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'
function encoderCode(graine, varianteIndex) {
  let valeur = graine * 64 + (varianteIndex === null ? 0 : varianteIndex + 1)
  let code = ''
  for (let i = 0; i < 6; i++) {
    code = ALPHABET[valeur % 32] + code
    valeur = Math.floor(valeur / 32)
  }
  return code
}
async function extras(browser) {
  const lignes = []
  const ok = (c, quoi) => lignes.push(`${c ? '✓' : '✗'} ${quoi}`)
  for (const id of ['gen1', 'gen10', '5gen20', '56gen38', '6gen9', '64gen9']) {
    const code = encoderCode(4242 + id.length * 97, null)
    const url = `http://localhost:${PORT}/entrainement/${annee.get(id)}/${id}`
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, locale: 'fr-BE' })
    await ctx.addInitScript(`try { localStorage.setItem('accueil:visite', '1') } catch {}`)
    const page = await ctx.newPage()
    // Référence : la page ouverte par le QR code directement en « Énoncé complet » (comportement d'avant).
    await page.goto(`http://localhost:${PORT}/`, { waitUntil: 'domcontentloaded' })
    await page.evaluate(() => localStorage.setItem('generateur:mode', 'enonce-complet'))
    await page.goto(`${url}?code=${code}`, { waitUntil: 'networkidle' })
    await page.waitForSelector('.ec-enonce')
    const eRef = await stable(page, LIRE_E)
    // QR code en « Pas à pas » → bascule → même exercice que la feuille, puis retour.
    await page.evaluate(() => localStorage.setItem('generateur:mode', 'pas-a-pas'))
    await page.goto(`${url}?code=${code}`, { waitUntil: 'networkidle' })
    await page.waitForSelector('.gen-bascule:visible')
    const pCode = await stable(page, LIRE_P)
    const e = await versE(page)
    ok(e.repris === 'oui' && e.e === eRef, `${id} ?code=${code} : « Énoncé complet » = l'exercice de la feuille (${e.repris})`)
    const p2 = await versP(page)
    ok(p2 === pCode, `${id} ?code= : retour « Pas à pas » identique`)
    // Le `?code=` reste rejoué tel quel à la RECHARGE (règle d'or) : même énoncé qu'avant.
    await page.reload({ waitUntil: 'networkidle' })
    await page.waitForSelector('.gen-bascule:visible')
    ok((await stable(page, LIRE_P)) === pCode, `${id} ?code= : rechargé, même exercice`)
    // Projection.
    await page.goto(`${url}?projection=1`, { waitUntil: 'networkidle' })
    await page.waitForSelector('.gen-bascule:visible')
    const pp = await stable(page, LIRE_P)
    const ep = await versE(page)
    ok(ep.repris === 'oui' || ep.repris === 'tel-quel', `${id} projection : « Énoncé complet » repris (${ep.repris})`)
    ok((await versP(page)) === pp, `${id} projection : retour identique`)
    await ctx.close()
  }
  console.log(lignes.join('\n'))
  console.log(`Extras : ${lignes.filter((l) => l.startsWith('✓')).length} / ${lignes.length}`)
}

const serveur = await demarrerServeur(resolve(DIST), PORT)
async function navigateur() {
  try {
    return await chromium.launch()
  } catch {
    const { default: c } = await import('@sparticuz/chromium')
    return chromium.launch({ executablePath: await c.executablePath(), args: c.args.filter((a) => a !== '--single-process'), headless: true })
  }
}
const browser = await navigateur()
if (process.argv.includes('--extra')) {
  await extras(browser)
  ids = []
}
const resultats = []
let suivant = 0
async function travailleur() {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, locale: 'fr-BE', timezoneId: 'Europe/Brussels' })
  await ctx.addInitScript(`try { localStorage.setItem('accueil:visite', '1'); if (!sessionStorage.getItem('mb-init')) { sessionStorage.setItem('mb-init', '1'); localStorage.setItem('generateur:mode', 'pas-a-pas') } } catch {}`)
  let page = await ctx.newPage()
  const erreurs = []
  const brancher = (p) => {
    p.on('console', (m) => {
      if (m.type() === 'error' && !/favicon|Failed to load resource|ERR_INVALID_URL/.test(m.text())) erreurs.push(m.text().slice(0, 200))
    })
    p.on('pageerror', (e) => erreurs.push(String(e).slice(0, 200)))
  }
  brancher(page)
  while (suivant < ids.length) {
    const id = ids[suivant++]
    let r
    try {
      await page.evaluate(() => localStorage.setItem('generateur:mode', 'pas-a-pas')).catch(() => {})
      r = await verifierUn(page, id, erreurs)
    } catch (e) {
      r = { id, annee: annee.get(id), echec: String(e).split('\n')[0].slice(0, 200), erreurs: erreurs.slice(0, 3) }
      await page.close().catch(() => {})
      page = await ctx.newPage()
      brancher(page)
    }
    resultats.push(r)
    if (SORTIE) writeFileSync(SORTIE, JSON.stringify(resultats, null, 1))
    const marque = (v) => (v === undefined ? '·' : v ? '✓' : '✗')
    console.log(`${id.padEnd(8)} P→E ${marque(r.pe)}${r.peRepris ? '' : '?'} P→E→P ${marque(r.ep)} E→P→E ${marque(r.epe)} type P→E ${marque(r.pv)} P→E→P ${marque(r.pvRetour)}${r.echec ? ' ÉCHEC ' + r.echec : ''}${r.erreurs?.length ? ' console: ' + r.erreurs[0] : ''}`)
  }
  await ctx.close()
}
await Promise.all(Array.from({ length: PAGES }, travailleur))
await browser.close()
serveur.close()

resultats.sort((a, b) => a.id.localeCompare(b.id, 'fr', { numeric: true }))
const compte = (f) => resultats.filter(f).length
const n = resultats.length
console.log(`\n${n} générateurs`)
console.log(`P→E (premier exercice) : ${compte((r) => r.pe)} / ${n} (dont ${compte((r) => r.peRepris === 'tel-quel')} montrés tels quels)`)
console.log(`P→E→P (P2 = P1)        : ${compte((r) => r.ep)} / ${n}`)
console.log(`E→P (nouvel exercice de l'énoncé complet, repris par les écrans puis rendu à l'identique) : ${compte((r) => r.epe)} / ${n}`)
console.log(`Type choisi : P→E ${compte((r) => r.pv)} / ${compte((r) => r.variante)}, retour identique ${compte((r) => r.pvRetour)} / ${compte((r) => r.variante)}`)
console.log(`Échecs techniques : ${compte((r) => r.echec)} ; erreurs console : ${compte((r) => r.erreurs?.length)}`)
if (SORTIE) writeFileSync(SORTIE, JSON.stringify(resultats, null, 1))
