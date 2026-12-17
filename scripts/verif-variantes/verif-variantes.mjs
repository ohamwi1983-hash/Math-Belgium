/*
 * Vérifications Playwright du « Type d'exercice » des générateurs (`ChoixTypeExercice`, 17/12/2026) — NON importé par
 * l'application.
 *
 * Usage : node --experimental-strip-types scripts/verif-variantes/verif-variantes.mjs --dist <build> --libelles <relevé.json>
 *           [--avant <build d'avant>] [--captures <dossier>]   (PORT_VERIF, défaut 5681 ; l'ancien build sur PORT_VERIF + 1)
 *
 * Générateurs choisis d'après le relevé (`extraire-libelles.mjs` sur le même build) : gen57 (maquette) puis, par année, le
 * premier à deux rangées ; plus un à une rangée et un en repli. Pour chacun, ordinateur 1 280 et téléphone 390, clair et
 * sombre : pastille « Au hasard », ouverture (panneau ⁄ feuille du bas), combinaison grisée, choix, « Nouvel exercice de ce
 * type » (variante tirée parmi les compatibles), type gardé au « Nouvel exercice » du générateur (bouton réel atteint en
 * finissant l'exercice puis « Un autre exercice » de la fin d'exercice, sinon le bouton du générateur cliqué tel quel) et
 * après rechargement, « Revenir au hasard » (plus intercepté), clavier (Entrée, Échap, focus rendu), contrastes, 0 erreur
 * console, aucun débordement. Un générateur en projection. `--avant` : captures de l'ancien sélecteur.
 */
import { readFileSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { chromium, devices } from 'playwright'
import { demarrerServeur } from '../verif-espace/serveur.mjs'
import { facettesDe, idsCompatibles } from '../../src/entrainement/components/facettesVariantes.ts'

const args = process.argv.slice(2)
const option = (n) => (args.includes(n) ? args[args.indexOf(n) + 1] : null)
const DIST = option('--dist')
const AVANT = option('--avant')
const CAPTURES = option('--captures')
const releve = JSON.parse(readFileSync(option('--libelles'), 'utf8'))
const PORT = Number(process.env.PORT_VERIF) || 5681
const BASE = `http://localhost:${PORT}`
const BASE_AVANT = `http://localhost:${PORT + 1}`
if (CAPTURES) mkdirSync(CAPTURES, { recursive: true })

let ok = 0
const echecs = []
/** Générateurs où le type gardé a été vérifié sur le VRAI bouton « Nouvel exercice » du générateur. */
const reels = []
const verifier = (c, quoi) => {
  if (c) ok++
  else {
    echecs.push(quoi)
    console.log(`  ✗ ${quoi}`)
  }
}

/* Choix des générateurs. */
const avec = releve.filter((r) => r.options.length > 0).map((r) => ({ ...r, f: facettesDe(r.options) }))
const choisis = []
const prendre = (r, pourquoi) => r && !choisis.some((c) => c.id === r.id) && choisis.push({ ...r, pourquoi })
prendre(avec.find((r) => r.id === 'gen57'), 'maquette (4e)')
for (const annee of ['5e-4h', '5e-6h', '6e-4h', '6e-6h']) prendre(avec.find((r) => r.chantier === annee && !r.f.repli && r.f.axes.length === 2), `deux rangées (${annee})`)
prendre(avec.find((r) => !r.f.repli && r.f.axes.length === 1 && r.f.variantes.length >= 3), 'une rangée')
prendre(avec.find((r) => r.f.repli), 'repli')
// Applis qui remontent le sélecteur à chaque variante forcée (le type gardé ne doit pas boucler).
prendre(avec.find((r) => r.id === '56gen12'), 'AppMixte56')
prendre(avec.find((r) => r.id === '64gen6'), 'AppDeuxCopies64')
console.log('Générateurs :', choisis.map((c) => `${c.id} (${c.pourquoi})`).join(', '))

const serveur = await demarrerServeur(DIST, PORT)
const serveurAvant = AVANT ? await demarrerServeur(AVANT, PORT + 1) : null
let b
try {
  b = await chromium.launch()
} catch {
  const { default: c } = await import('@sparticuz/chromium')
  b = await chromium.launch({ executablePath: await c.executablePath(), args: c.args.filter((a) => a !== '--single-process'), headless: true })
}

async function contexte({ mobile = false, sombre = false, dsf = 1 } = {}) {
  const ctx = await b.newContext({
    ...(mobile ? devices['iPhone 13'] : { viewport: { width: 1280, height: 800 } }),
    deviceScaleFactor: dsf,
    colorScheme: sombre ? 'dark' : 'light',
    serviceWorkers: 'block',
  })
  await ctx.addInitScript(() => {
    try {
      localStorage.setItem('accueil:visite', '1')
    } catch {}
  })
  return ctx
}
function suivreErreurs(page, nom) {
  const erreurs = []
  page.on('pageerror', (e) => erreurs.push(String(e)))
  page.on('console', (m) => {
    if (m.type() === 'error' && !/favicon|Failed to load resource/.test(m.text())) erreurs.push(m.text())
  })
  return () => verifier(erreurs.length === 0, `${nom} : 0 erreur console${erreurs.length ? ` (${erreurs.slice(0, 2).join(' | ')})` : ''}`)
}
const pause = (p, ms) => p.waitForTimeout(ms)
async function deborde(p) {
  return p.evaluate(() => {
    const largeur = document.documentElement.clientWidth
    const page = document.documentElement.scrollWidth > largeur + 1
    const elements = [...document.querySelectorAll('.choix-type, .choix-type *, .ct-feuille[open], .ct-feuille[open] *')].filter((e) => {
      const r = e.getBoundingClientRect()
      return r.width > 0 && (r.right > largeur + 1 || r.left < -1)
    })
    return page || elements.length > 0
  })
}
function lum(c) {
  // « rgb(…) » en 0–255, « color(srgb …) » (color-mix) en 0–1.
  const unite = /^color\(srgb/.test(c) ? 1 : 255
  const m = c.replace(/^color\(srgb/, '').match(/[\d.]+/g).map(Number)
  const [r, g, bl] = m.slice(0, 3).map((v) => {
    v /= unite
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * bl
}
const contraste = (a, c) => {
  const [x, y] = [lum(a), lum(c)].sort((m, n) => n - m)
  return (x + 0.05) / (y + 0.05)
}
async function fondDe(p, sel) {
  return p.evaluate((s) => {
    let e = document.querySelector(s)
    const couleur = e ? getComputedStyle(e).color : null
    while (e) {
      const bg = getComputedStyle(e).backgroundColor
      if (bg && !/rgba\(0, 0, 0, 0\)|transparent/.test(bg)) return { couleur, fond: bg }
      e = e.parentElement
    }
    return { couleur, fond: 'rgb(255, 255, 255)' }
  }, sel)
}

/** Termine l'exercice (réponses fausses — trois écritures essayées —, « Écran suivant ») jusqu'à la carte de fin ; vrai si
 * atteinte. Borné dans le temps. */
async function finirExercice(p, delai = 90000) {
  const fin = Date.now() + delai
  const essais = ['999', 'x=999', '999x+1']
  for (let k = 0; k < 60 && Date.now() < fin; k++) {
    if (await p.locator('.ge-fin-ex-carte').count()) return true
    const suivant = p.locator('.validation-suivant:visible')
    if (await suivant.count()) {
      await suivant.first().click().catch(() => {})
      await pause(p, 600)
      continue
    }
    const champs = p.locator('.entrainement main input[type="text"]:visible:enabled, .entrainement main input:not([type]):visible:enabled')
    const n = await champs.count()
    for (let i = 0; i < n; i++) await champs.nth(i).fill(essais[k % essais.length]).catch(() => {})
    if (n === 0) {
      const choix = p.locator('.entrainement main .options-grid button:visible:enabled, .entrainement main [role="radio"]:visible')
      if (await choix.count()) await choix.first().click().catch(() => {})
      else {
        // Autre écran à boutons (signes, choix en ligne…) : le premier bouton qui n'est ni une aide ni un outil.
        const autres = p.locator('.entrainement main button:visible:enabled').filter({ hasNotText: /Aide|Écouter|Type|Je bloque|Lire|Revoir|Valider|Vérifier|Fermer/ })
        if (await autres.count()) await autres.nth(k % Math.max(1, Math.min(3, await autres.count()))).click().catch(() => {})
      }
    }
    const valider = p.locator(
      '[data-barre="principal"]:visible:enabled, .entrainement main button.btn-primary:visible:enabled, .entrainement main button:visible:enabled:text-is("Valider"), .entrainement main button:visible:enabled:text-is("Vérifier")',
    )
    if (await valider.count()) await valider.first().click().catch(() => {})
    await pause(p, 400)
  }
  return (await p.locator('.ge-fin-ex-carte').count()) > 0
}

const etat = (p) =>
  p.evaluate(() => {
    const z = document.querySelector('.entrainement')
    const r = document.querySelector('.choix-type')
    return { id: z?.getAttribute('data-dernier-id') ?? null, n: Number(z?.getAttribute('data-generations') ?? 0), pastille: r?.querySelector('.ct-declencheur-valeur')?.textContent ?? '' }
  })

async function choisir(p, gen, mobile) {
  // Première rangée : la 2e valeur (après « Au hasard ») ; seconde rangée : la première valeur possible.
  const zone = mobile ? '.ct-feuille[open]' : '.ct-panneau'
  const axes = p.locator(`${zone} .ct-axe`)
  const nAxes = await axes.count()
  const choix = []
  for (let i = 0; i < nAxes; i++) {
    const pastilles = axes.nth(i).locator('.ct-pastille')
    const total = await pastilles.count()
    let pris = null
    for (let j = i === 0 ? Math.min(2, total - 1) : 1; j < total; j++) {
      if (await pastilles.nth(j).isEnabled()) {
        pris = j
        break
      }
    }
    if (pris === null) pris = 0
    await pastilles.nth(pris).click()
    choix.push(pris === 0 ? null : gen.f.axes[i].valeurs[pris - 1].cle)
    verifier((await pastilles.nth(pris).getAttribute('aria-pressed')) === 'true', `${gen.id} : pastille choisie aria-pressed`)
  }
  return choix
}

async function parcours(gen, { mobile, sombre }) {
  const nom = `${gen.id} ${mobile ? 'téléphone' : 'ordinateur'} ${sombre ? 'sombre' : 'clair'}`
  const ctx = await contexte({ mobile, sombre, dsf: mobile ? 2 : 1 })
  const p = await ctx.newPage()
  p.setDefaultTimeout(4000)
  p.setDefaultNavigationTimeout(30000)
  const finErreurs = suivreErreurs(p, nom)
  const url = `${BASE}/entrainement/${gen.chantier}/${gen.id}`
  await p.goto(url, { waitUntil: 'load' })
  await p.waitForSelector('.choix-type .ct-declencheur', { timeout: 20000 })
  await pause(p, 500)
  const declencheur = p.locator('.choix-type .ct-declencheur').first()
  verifier((await declencheur.textContent()).includes('Au hasard'), `${nom} : « Au hasard » d'office`)
  const boite = await declencheur.boundingBox()
  verifier(boite && boite.height >= 44, `${nom} : pastille ≥ 44 px`)
  verifier(!(await deborde(p)), `${nom} : rien ne déborde (replié)`)
  verifier((await p.locator('select#selecteur-variante-select').count()) === 0, `${nom} : plus de liste déroulante`)

  // Clavier : Entrée ouvre.
  await declencheur.focus()
  await p.keyboard.press('Enter')
  await pause(p, 300)
  const zone = mobile ? '.ct-feuille[open]' : '.ct-panneau'
  verifier((await p.locator(zone).count()) === 1, `${nom} : ${mobile ? 'feuille du bas' : 'panneau'} ouvert(e)`)
  verifier((await declencheur.getAttribute('aria-expanded')) === 'true', `${nom} : aria-expanded`)
  if (mobile) {
    const r = await p.locator(zone).boundingBox()
    const vh = p.viewportSize().height
    verifier(r && Math.abs(r.y + r.height - vh) <= 2, `${nom} : feuille collée au bas de l'écran`)
    const petites = await p.$$eval(`${zone} button`, (bs) => bs.filter((x) => x.getBoundingClientRect().height < 44).length)
    verifier(petites === 0, `${nom} : cibles ≥ 44 px dans la feuille`)
  }
  verifier((await p.locator(`${zone} [role="group"]`).count()) === gen.f.axes.length, `${nom} : ${gen.f.axes.length} groupe(s) nommé(s)`)
  const choix = await choisir(p, gen, mobile)
  const compatibles = idsCompatibles(gen.f, choix)
  // Combinaison grisée (deux rangées) : au moins une pastille désactivée si la grille n'est pas pleine.
  const grisees = await p.locator(`${zone} .ct-pastille:disabled`).count()
  const pleine = gen.f.axes.length < 2 || gen.f.variantes.length === gen.f.axes[0].valeurs.length * gen.f.axes[1].valeurs.length
  verifier(pleine || grisees > 0 || choix.every((c) => c === null), `${nom} : combinaison absente grisée (${grisees})`)
  verifier(!(await deborde(p)), `${nom} : rien ne déborde (ouvert)`)
  if (sombre || true) {
    const sel = `${zone} .ct-pastille[aria-pressed="true"]`
    const { couleur, fond } = await fondDe(p, sel)
    verifier(contraste(couleur, fond) >= 4.5, `${nom} : contraste de la pastille choisie ${contraste(couleur, fond).toFixed(2)}`)
    const t = await fondDe(p, `${zone} .ct-pastille:not([aria-pressed="true"]):not(:disabled)`)
    if (t.couleur) verifier(contraste(t.couleur, t.fond) >= 4.5, `${nom} : contraste d'une pastille ${contraste(t.couleur, t.fond).toFixed(2)}`)
  }
  if (CAPTURES && !mobile) await p.screenshot({ path: join(CAPTURES, `apres-${gen.id}-ordi-${sombre ? 'sombre' : 'clair'}-ouvert.png`) })
  if (CAPTURES && mobile) await p.screenshot({ path: join(CAPTURES, `apres-${gen.id}-tel-${sombre ? 'sombre' : 'clair'}-ouvert.png`) })

  const avantN = (await etat(p)).n
  await p.locator(`${zone} .ct-appliquer`).click()
  await pause(p, 600)
  let e = await etat(p)
  verifier(e.n === avantN + 1 && compatibles.includes(e.id), `${nom} : « Nouvel exercice de ce type » tire une variante compatible (${e.id})`)
  verifier((await p.locator('.choix-type .ct-declencheur').count()) === 1 && (await p.locator('.entrainement main').count()) > 0, `${nom} : l'appli est toujours là après le tirage`)
  verifier((await p.locator(zone).count()) === 0, `${nom} : refermé après le choix`)
  const cle = await p.evaluate(() => Object.keys(localStorage).find((k) => k.startsWith('generateur:type:')) ?? null)
  verifier(!!cle, `${nom} : choix gardé sur l'appareil (${cle})`)
  verifier(e.pastille !== 'Au hasard' || choix.every((c) => c === null), `${nom} : la pastille dit le type (« ${e.pastille} »)`)
  verifier(!(await deborde(p)), `${nom} : rien ne déborde (type choisi)`)
  if (CAPTURES && !mobile && !sombre) await p.screenshot({ path: join(CAPTURES, `apres-${gen.id}-ordi-type-choisi.png`) })

  // « Nouvel exercice » du générateur : son bouton réel s'il est déjà dans la page, sinon par la fin d'exercice (« Un autre
  // exercice » clique ce bouton) — essai borné à 90 s.
  if (!mobile && !sombre) {
    const n00 = (await etat(p)).n
    const direct = await p.evaluate(() => {
      const re = /^\s*(nouvel exercice|exercice suivant|un autre exercice|nouveau tirage|nouvelle série|nouvelle question)/i
      const bouton = [...document.querySelectorAll('.entrainement button')].find((x) => !x.closest('.choix-type, .ge-fin-ex') && !x.disabled && re.test(x.textContent ?? ''))
      if (!bouton) return null
      bouton.click()
      return bouton.textContent
    })
    if (direct) {
      await pause(p, 600)
      e = await etat(p)
      verifier(e.n === n00 + 1 && compatibles.includes(e.id), `${nom} : « ${direct.trim()} » du générateur → même type (${e.id})`)
      reels.push(gen.id)
    }
    const fini = direct ? false : await finirExercice(p)
    const n0 = (await etat(p)).n
    if (direct) {
      // déjà vérifié
    } else if (fini) {
      await p.locator('.ge-fin-ex .ge-bouton-plein', { hasText: 'Un autre exercice' }).click()
      await pause(p, 700)
      e = await etat(p)
      verifier(e.n === n0 + 1 && compatibles.includes(e.id), `${nom} : fin d'exercice, « Un autre exercice » (bouton réel du générateur) → même type (${e.id})`)
      reels.push(gen.id)
      verifier((await p.locator('.ge-fin-ex').count()) === 0, `${nom} : carte de fin refermée`)
    } else {
      const ok2 = await p.evaluate(() => {
        const re = /^\s*(nouvel exercice|exercice suivant|un autre exercice|nouveau tirage|nouvelle série|nouvelle question)/i
        const bouton = [...document.querySelectorAll('.entrainement button')].find((x) => !x.closest('.choix-type, .ge-fin-ex') && re.test(x.textContent ?? ''))
        if (!bouton) return false
        bouton.click()
        return true
      })
      if (ok2) {
        await pause(p, 600)
        e = await etat(p)
        verifier(e.n === n0 + 1 && compatibles.includes(e.id), `${nom} : « Nouvel exercice » du générateur → même type (${e.id})`)
      } else {
        const boutons = await p.$$eval('.entrainement main button', (bs) => bs.filter((x) => x.getClientRects().length).map((x) => (x.textContent ?? '').trim().slice(0, 25)).join(' | '))
        console.log(`  (${nom} : fin d'exercice non atteinte et aucun bouton « Nouvel exercice » : vérifié par rechargement seulement ; boutons : ${boutons})`)
      }
    }
  }

  // Rechargement : type réappliqué.
  await p.reload({ waitUntil: 'load' })
  await p.waitForSelector('.choix-type .ct-declencheur', { timeout: 20000 })
  await pause(p, 600)
  e = await etat(p)
  verifier(e.n === 1 && compatibles.includes(e.id), `${nom} : après rechargement, exercice du type gardé (${e.id})`)
  verifier(e.pastille !== 'Au hasard' || choix.every((c) => c === null), `${nom} : après rechargement, pastille « ${e.pastille} »`)

  // Revenir au hasard.
  await p.locator('.choix-type .ct-declencheur').first().click()
  await pause(p, 300)
  await p.locator(`${zone} .ct-lien`, { hasText: 'Revenir au hasard' }).click()
  await pause(p, 400)
  e = await etat(p)
  verifier(e.pastille === 'Au hasard', `${nom} : « Revenir au hasard » → pastille « Au hasard »`)
  const reste = await p.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith('generateur:type:')).length)
  verifier(reste === 0, `${nom} : choix oublié sur l'appareil`)
  const n1 = e.n
  await p.evaluate(() => {
    const b = document.createElement('button')
    b.type = 'button'
    b.textContent = 'Nouvel exercice'
    b.id = 'essai-relance'
    document.querySelector('.entrainement')?.appendChild(b)
    b.click()
    b.remove()
  })
  verifier((await etat(p)).n === n1, `${nom} : au hasard, « Nouvel exercice » n'est plus intercepté`)

  // Échap (ordinateur : panneau ; téléphone : dialogue) et focus rendu.
  await p.locator('.choix-type .ct-declencheur').first().click()
  await pause(p, 300)
  await p.keyboard.press('Tab')
  await p.keyboard.press('Escape')
  await pause(p, 300)
  verifier((await p.locator(zone).count()) === 0, `${nom} : Échap referme`)
  verifier(await p.evaluate(() => document.activeElement?.classList.contains('ct-declencheur')), `${nom} : focus rendu à la pastille`)
  finErreurs()
  await ctx.close()
}

for (const gen of choisis) {
  for (const mobile of [false, true]) for (const sombre of [false, true]) await parcours(gen, { mobile, sombre })
}

/* Projection : panneau ouvert, rien ne déborde. */
{
  const gen = choisis[0]
  const ctx = await contexte()
  const p = await ctx.newPage()
  const fin = suivreErreurs(p, `${gen.id} projection`)
  await p.goto(`${BASE}/entrainement/${gen.chantier}/${gen.id}?projection=1`, { waitUntil: 'load' })
  await p.waitForSelector('.choix-type .ct-declencheur', { timeout: 20000 })
  await p.locator('.choix-type .ct-declencheur').click()
  await pause(p, 300)
  verifier((await p.locator('.ct-panneau').count()) === 1, `${gen.id} projection : panneau ouvert`)
  verifier(!(await deborde(p)), `${gen.id} projection : rien ne déborde`)
  if (CAPTURES) await p.screenshot({ path: join(CAPTURES, `apres-${gen.id}-projection.png`) })
  fin()
  await ctx.close()
}

/* Grand texte (170 %) sur téléphone : rien ne déborde. */
{
  const gen = choisis[0]
  const ctx = await contexte({ mobile: true })
  await ctx.addInitScript(() => {
    try {
      localStorage.setItem('lecture:reglages', JSON.stringify({ taille: '5' }))
    } catch {}
  })
  const p = await ctx.newPage()
  await p.goto(`${BASE}/entrainement/${gen.chantier}/${gen.id}`, { waitUntil: 'load' })
  await p.waitForSelector('.choix-type .ct-declencheur', { timeout: 20000 })
  verifier(!(await deborde(p)), `${gen.id} 170 % : rien ne déborde (replié)`)
  await p.locator('.choix-type .ct-declencheur').click()
  await pause(p, 300)
  verifier(!(await deborde(p)), `${gen.id} 170 % : rien ne déborde (feuille)`)
  await ctx.close()
}

/* Captures de l'ancien sélecteur. */
if (AVANT && CAPTURES) {
  for (const gen of choisis.slice(0, 3)) {
    for (const mobile of [false, true]) {
      const ctx = await contexte({ mobile, dsf: mobile ? 2 : 1 })
      const p = await ctx.newPage()
      await p.goto(`${BASE_AVANT}/entrainement/${gen.chantier}/${gen.id}`, { waitUntil: 'load' })
      await p.waitForSelector('.selecteur-variante-toggle', { timeout: 20000 }).catch(() => {})
      await p.locator('.selecteur-variante-toggle').first().click().catch(() => {})
      await pause(p, 500)
      await p.screenshot({ path: join(CAPTURES, `avant-${gen.id}-${mobile ? 'tel' : 'ordi'}.png`) })
      await ctx.close()
    }
  }
}

await b.close()
serveur.close()
serveurAvant?.close()
console.log(`Type gardé vérifié sur le vrai bouton du générateur : ${reels.join(', ') || 'aucun'}`)
verifier(reels.length >= 3, `au moins trois générateurs vérifiés sur leur vrai bouton « Nouvel exercice » (${reels.length})`)
console.log(`\n${ok} vérifications réussies, ${echecs.length} échec(s).`)
if (echecs.length) process.exit(1)
