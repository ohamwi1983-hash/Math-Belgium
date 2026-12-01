/**
 * Vérification du « ‹ » à deux choix des générateurs (01/12/2026, `lib/retourGenerateur.ts`).
 * Usage : node scripts/verif-espace/verif-retour-generateur.mjs <dossier du build> [dossier des captures]
 * iPhone 13 et 1 280 px (dsf 3), clair et sombre : depuis l'onglet « Exercices · corrigés », `/entrainer` et la fin d'un
 * point → menu (focus, Échap, clic à côté, cibles ≥ 44 px), rechargement, choix « liste » (carte ramenée à l'écran et
 * entourée) et « point du cours » ; lien direct → lien d'avant ; 0 erreur console ; scrollWidth = largeur.
 * (NON importé par l'application.)
 */
import { chromium, devices } from 'playwright'
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { demarrerServeur } from './serveur.mjs'

const BUILD = process.argv[2] || 'dist'
const CAPTURES = process.argv[3] || null
const PORT = 5433
const BASE = `http://localhost:${PORT}`
const CHAPITRE = '/4e/fonction-second-degre'
if (CAPTURES) mkdirSync(CAPTURES, { recursive: true })

let echecs = 0
let total = 0
function verifier(ok, quoi) {
  total++
  if (!ok) {
    echecs++
    console.log(`  ✗ ${quoi}`)
  }
}

async function navigateur() {
  try {
    return await chromium.launch()
  } catch {
    const { default: c } = await import('@sparticuz/chromium')
    return chromium.launch({ executablePath: await c.executablePath(), args: c.args.filter((a) => a !== '--single-process'), headless: true })
  }
}

async function attendreGenerateur(page) {
  await page.waitForSelector('.gen-barre .gen-barre-retour')
  await page.waitForTimeout(400)
}

/** La carte `[data-exercice=id]` visible est dans l'écran (hors barres) et entourée. */
async function carteRamenee(page, id) {
  await page.waitForTimeout(250)
  return page.evaluate((id) => {
    const cartes = [...document.querySelectorAll(`[data-exercice="${id}"]`)].filter((c) => c.getClientRects().length > 0)
    const c = cartes[0]
    if (!c) return { trouvee: false }
    const r = c.getBoundingClientRect()
    return { trouvee: true, dansEcran: r.top >= 0 && r.bottom <= window.innerHeight + 1, repere: c.hasAttribute('data-exercice-repere'), focus: c.contains(document.activeElement) }
  }, id)
}

async function largeurOk(page) {
  return page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)
}

/** Ouvre le menu du « ‹ » et vérifie : 2 choix, focus sur le premier, cibles ≥ 44 px, dans l'écran. Rend les libellés. */
async function ouvrirMenu(page, nom, capture) {
  await page.click('.gen-barre button.gen-barre-retour')
  const menu = page.locator('.gen-retour-menu')
  await menu.waitFor()
  const infos = await page.evaluate(() => {
    const m = document.querySelector('.gen-retour-menu')
    const liens = [...m.querySelectorAll('a')]
    const r = m.getBoundingClientRect()
    return {
      libelles: liens.map((a) => a.querySelector('.gen-retour-libelle')?.textContent ?? ''),
      hrefs: liens.map((a) => a.getAttribute('href')),
      hauteurs: liens.map((a) => a.getBoundingClientRect().height),
      focusPremier: document.activeElement === liens[0],
      dansEcran: r.left >= 0 && r.right <= window.innerWidth + 1 && r.top >= 0 && r.bottom <= window.innerHeight + 1,
      expanded: document.querySelector('.gen-barre-retour')?.getAttribute('aria-expanded'),
    }
  })
  verifier(infos.libelles.length === 2, `${nom} : deux choix (${infos.libelles.length})`)
  verifier(infos.focusPremier, `${nom} : focus sur le premier choix`)
  verifier(infos.hauteurs.every((h) => h >= 44), `${nom} : choix ≥ 44 px (${infos.hauteurs.join(', ')})`)
  verifier(infos.dansEcran, `${nom} : menu dans l'écran`)
  verifier(infos.expanded === 'true', `${nom} : aria-expanded`)
  verifier(infos.libelles.every((l) => !/étape/i.test(l)), `${nom} : jamais « étape »`)
  if (capture) await page.screenshot({ path: capture })
  return infos
}

async function scenario(browser, { mobile, sombre }) {
  const nomCtx = `${mobile ? 'iPhone 13' : '1280'} ${sombre ? 'sombre' : 'clair'}`
  console.log(`— ${nomCtx}`)
  const ctx = await browser.newContext({
    ...(mobile ? { ...devices['iPhone 13'], defaultBrowserType: undefined } : { viewport: { width: 1280, height: 900 } }),
    deviceScaleFactor: 3,
    colorScheme: sombre ? 'dark' : 'light',
    locale: 'fr-BE',
    timezoneId: 'Europe/Brussels',
    serviceWorkers: 'block',
  })
  await ctx.addInitScript(`try { localStorage.setItem('accueil:visite', '1') } catch {}`)
  const page = await ctx.newPage()
  const erreurs = []
  page.on('console', (m) => m.type() === 'error' && erreurs.push(m.text()))
  page.on('pageerror', (e) => erreurs.push(String(e)))
  const cap = (n) => (CAPTURES ? join(CAPTURES, `${mobile ? 'iphone' : '1280'}-${sombre ? 'sombre' : 'clair'}-${n}.png`) : null)

  // 1. Onglet « Exercices · corrigés » : générateur au milieu de la liste.
  await page.goto(`${BASE}${CHAPITRE}#entrainer`)
  await page.waitForSelector('#panneau-entrainer .carte-atoi a.btn-atoi')
  const cartes = await page.$$eval('#panneau-entrainer .carte-atoi[data-exercice]', (cs) =>
    cs.filter((c) => c.querySelector('a.btn-atoi')?.getAttribute('href')?.startsWith('/entrainement/')).map((c) => ({ id: c.dataset.exercice, ancre: c.id })),
  )
  const choisie = cartes[Math.floor(cartes.length / 2)]
  const id = choisie.id
  verifier(choisie.ancre === `exercice-${id}`, `ancre id="exercice-${id}"`)
  await page.locator(`#panneau-entrainer .carte-atoi[data-exercice="${id}"] a.btn-atoi`).first().click()
  await attendreGenerateur(page)
  verifier(page.url().includes(`/entrainement/4e/${id}?depuis=exercices`), `adresse du générateur avec depuis=exercices (${page.url()})`)
  verifier(await largeurOk(page), 'générateur : scrollWidth = largeur')
  let m = await ouvrirMenu(page, 'depuis exercices', cap('1-menu-exercices'))
  verifier(m.libelles[0] === 'Retour à la liste des exercices', `premier choix liste (${m.libelles[0]})`)
  verifier(/^Aller au point \d+ du cours$/.test(m.libelles[1]), `second choix point (${m.libelles[1]})`)
  const hrefPoint = m.hrefs[1]
  // Échap : fermé, focus rendu.
  await page.keyboard.press('Escape')
  verifier((await page.locator('.gen-retour-menu').count()) === 0, 'Échap ferme le menu')
  verifier(await page.evaluate(() => document.activeElement?.classList.contains('gen-barre-retour')), 'Échap : focus rendu au « ‹ »')
  // Tab tourne dans le menu.
  await page.click('.gen-barre button.gen-barre-retour')
  await page.keyboard.press('Tab')
  await page.keyboard.press('Tab')
  verifier(await page.evaluate(() => document.activeElement === document.querySelector('.gen-retour-menu a')), 'Tab tourne entre les deux choix')
  // Clic à côté.
  await page.mouse.click(mobile ? 195 : 900, mobile ? 200 : 600)
  verifier((await page.locator('.gen-retour-menu').count()) === 0, 'clic à côté ferme le menu')
  // Rechargement : le choix reste juste.
  await page.reload()
  await attendreGenerateur(page)
  m = await ouvrirMenu(page, 'après rechargement', null)
  verifier(m.libelles[0] === 'Retour à la liste des exercices', 'après rechargement : liste en premier')
  // (a) liste.
  await page.locator('.gen-retour-menu a').first().click()
  await page.waitForURL((u) => u.hash === '#entrainer')
  let r = await carteRamenee(page, id)
  verifier(r.trouvee && r.dansEcran, `(a) carte ${id} à l'écran dans la liste`)
  verifier(r.repere, '(a) carte entourée')
  verifier(r.focus, '(a) focus sur le lien de la carte')
  verifier(await largeurOk(page), 'liste : scrollWidth = largeur')
  if (CAPTURES) await page.screenshot({ path: cap('2-liste-ramenee') })
  // (b) point du cours.
  await page.locator(`#panneau-entrainer .carte-atoi[data-exercice="${id}"] a.btn-atoi`).first().click()
  await attendreGenerateur(page)
  await ouvrirMenu(page, 'depuis exercices (2)', null)
  await page.locator('.gen-retour-menu a').nth(1).click()
  await page.waitForURL((u) => `${u.pathname}${u.hash}` === hrefPoint)
  r = await carteRamenee(page, id)
  verifier(r.trouvee && r.dansEcran, `(b) carte ${id} à l'écran dans le point (${hrefPoint})`)
  if (CAPTURES) await page.screenshot({ path: cap('3-point-ramene') })

  // 2. Fin du point (`FinEtape`).
  const lienFin = page.locator(`.ge-fin-etape a[href^="/entrainement/4e/${id}"]`).first()
  verifier((await lienFin.getAttribute('href'))?.endsWith('?depuis=point'), 'lien de la fin du point avec depuis=point')
  await lienFin.click()
  await attendreGenerateur(page)
  m = await ouvrirMenu(page, 'depuis la fin du point', cap('4-menu-point'))
  verifier(/^Retour au point \d+ du cours$/.test(m.libelles[0]), `fin du point : retour au point d'abord (${m.libelles[0]})`)
  verifier(m.libelles[1] === 'Voir la liste des exercices', `fin du point : liste ensuite (${m.libelles[1]})`)
  await page.locator('.gen-retour-menu a').first().click()
  await page.waitForURL((u) => `${u.pathname}${u.hash}` === hrefPoint)
  r = await carteRamenee(page, id)
  verifier(r.trouvee && r.dansEcran, 'fin du point → point : carte à l\'écran')
  await page.locator(`.ge-fin-etape a[href^="/entrainement/4e/${id}"]`).first().click()
  await attendreGenerateur(page)
  await ouvrirMenu(page, 'depuis la fin du point (2)', null)
  await page.locator('.gen-retour-menu a').nth(1).click()
  await page.waitForURL((u) => u.hash === '#entrainer')
  r = await carteRamenee(page, id)
  verifier(r.trouvee && r.dansEcran && r.repere, 'fin du point → liste : carte à l\'écran et entourée')

  // 3. `/entrainer` : dernier exercice de la liste dépliée.
  await page.goto(`${BASE}/entrainer?niveau=4e&chapitre=fonction-second-degre`)
  await page.waitForSelector('.ge-ent-liste li[data-exercice]')
  const plus = page.locator('.ge-ent-plus')
  if (await plus.count()) await plus.click()
  const lignes = await page.$$eval('.ge-ent-liste li[data-exercice]', (ls) => ls.filter((l) => l.querySelector('a')?.getAttribute('href')?.startsWith('/entrainement/')).map((l) => l.dataset.exercice))
  const idE = lignes[lignes.length - 1]
  await page.locator(`.ge-ent-liste li[data-exercice="${idE}"] a`).click()
  await attendreGenerateur(page)
  verifier(page.url().includes('depuis=entrainer'), 'adresse avec depuis=entrainer')
  m = await ouvrirMenu(page, 'depuis /entrainer', cap('5-menu-entrainer'))
  verifier(m.libelles[0] === 'Retour à la liste des exercices' && m.hrefs[0].startsWith('/entrainer?'), `/entrainer : liste d'abord (${m.hrefs[0]})`)
  await page.reload()
  await attendreGenerateur(page)
  await ouvrirMenu(page, '/entrainer après rechargement', null)
  await page.locator('.gen-retour-menu a').first().click()
  await page.waitForURL((u) => u.pathname === '/entrainer')
  r = await carteRamenee(page, idE)
  verifier(r.trouvee && r.dansEcran && r.repere, `/entrainer : ligne ${idE} à l'écran et entourée (liste dépliée)`)
  if (CAPTURES) await page.screenshot({ path: cap('6-entrainer-ramene') })
  await page.locator(`.ge-ent-liste li[data-exercice="${idE}"] a`).click()
  await attendreGenerateur(page)
  const m2 = await ouvrirMenu(page, '/entrainer (2)', null)
  await page.locator('.gen-retour-menu a').nth(1).click()
  await page.waitForURL((u) => u.pathname.startsWith(CHAPITRE) && `${u.pathname}${u.hash}` === m2.hrefs[1])
  r = await carteRamenee(page, idE)
  verifier(r.trouvee && r.dansEcran, `/entrainer → point : carte ${idE} à l'écran`)

  // 4. Lien direct : lien d'avant.
  await page.goto(`${BASE}/entrainement/4e/${id}`)
  await attendreGenerateur(page)
  const direct = await page.evaluate(() => {
    const el = document.querySelector('.gen-barre-retour')
    return { tag: el?.tagName, href: el?.getAttribute('href') }
  })
  verifier(direct.tag === 'A' && direct.href === hrefPoint, `lien direct : lien d'avant vers le point (${direct.tag} ${direct.href})`)
  await page.click('.gen-barre-retour')
  await page.waitForURL((u) => `${u.pathname}${u.hash}` === hrefPoint)
  verifier(true, 'lien direct : retour au point')

  verifier(erreurs.length === 0, `0 erreur console (${erreurs.slice(0, 3).join(' | ')})`)
  await ctx.close()
}

const serveur = await demarrerServeur(BUILD, PORT)
const browser = await navigateur()
try {
  for (const mobile of [true, false]) for (const sombre of [false, true]) await scenario(browser, { mobile, sombre })
} finally {
  await browser.close()
  serveur.close()
}
console.log(`${total - echecs} / ${total} vérifications réussies${echecs ? ` — ${echecs} échec(s)` : ''}`)
process.exit(echecs ? 1 : 0)
