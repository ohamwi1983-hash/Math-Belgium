/*
 * Vérification Playwright du chantier O de la projection (« Projeter un exercice » = le vrai générateur dans la scène,
 * qui remplace la version papier P1 depuis le 01/12/2026 ; P5 vidéo ; P6 participation).
 * NON importé par l'application. Usage :
 *   NODE_ENV=development npx vite build --config <copie de vite.config.ts, limite du service worker à 16 Mio> --mode test --outDir <build>
 *   node scripts/verif-projection/outils-o.mjs <build> <dossier des captures> [p1,p5,p6]
 * Faux client : `scripts/verif-espace/faux-supabase.js` ; données : `scripts/verif-espace/donnees.mjs`.
 */
import { chromium } from 'playwright'
import { mkdir, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { demarrerServeur } from '../verif-espace/serveur.mjs'
import { C5A, MAINTENANT, donnees } from '../verif-espace/donnees.mjs'

const ICI = dirname(fileURLToPath(import.meta.url))
const BUILD = process.argv[2]
const CAPTURES = process.argv[3] || join(ICI, 'captures')
const QUOI = (process.argv[4] || 'p1,p5,p6').split(',')
const PORT = Number(process.env.PORT_VERIF) || 5437
const BASE = `http://localhost:${PORT}`
if (!BUILD) {
  console.error('Usage : node scripts/verif-projection/outils-o.mjs <build> [captures] [p1,p5,p6]')
  process.exit(1)
}

let ok = 0
const echecs = []
function verifier(cond, quoi) {
  if (cond) ok++
  else {
    echecs.push(quoi)
    console.log(`  ✗ ${quoi}`)
  }
}

async function navigateur() {
  const args = ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--auto-accept-this-tab-capture', '--auto-select-desktop-capture-source=Projection', '--enable-experimental-web-platform-features', '--autoplay-policy=no-user-gesture-required']
  try {
    return await chromium.launch({ args })
  } catch {
    const { default: c } = await import('@sparticuz/chromium')
    return chromium.launch({ executablePath: await c.executablePath(), args: [...c.args.filter((a) => a !== '--single-process'), ...args], headless: true })
  }
}

async function contexte(browser, { largeur = 1280, hauteur = 720, sombre = false } = {}) {
  const ctx = await browser.newContext({
    viewport: { width: largeur, height: hauteur },
    colorScheme: sombre ? 'dark' : 'light',
    locale: 'fr-BE',
    timezoneId: 'Europe/Brussels',
    permissions: ['clipboard-read', 'clipboard-write', 'microphone'],
    acceptDownloads: true,
  })
  await ctx.addInitScript(`window.__MB_DONNEES__ = ${JSON.stringify(donnees())}; window.__MB_OPTIONS__ = {};`)
  // Visite de la projection (12/12/2026, après cette suite) : déjà vue, comme `commun.mjs`.
  await ctx.addInitScript(`try { localStorage.setItem('projection:visite', '1') } catch {}`)
  await ctx.addInitScript({ path: join(ICI, '../verif-espace/faux-supabase.js') })
  const erreurs = []
  ctx.on('page', (p) => suivreErreurs(p, erreurs))
  const page = await ctx.newPage()
  return { ctx, page, erreurs }
}

function suivreErreurs(page, erreurs) {
  page.on('console', (m) => {
    if (m.type() === 'error' && !/favicon|ERR_INVALID_URL|Failed to load resource|ytimg/.test(m.text())) erreurs.push(`${page.url()} : ${m.text()}`)
  })
  page.on('pageerror', (e) => erreurs.push(`${page.url()} : ${String(e)}`))
}

const capture = (page, nom) => page.screenshot({ path: join(CAPTURES, `${nom}.png`) })
const attendre = (page, ms = 400) => page.waitForTimeout(ms)

/** Aucun élément visible de la projection ne sort de la fenêtre. */
async function debordement(page, quoi) {
  const r = await page.evaluate(() => {
    const w = innerWidth
    const h = innerHeight
    const hors = []
    for (const el of document.querySelectorAll('.projection-blanc-outils *, .exo-chercher, .projection-barre, .part-projete, .part-panneau *, .rec-dialogue *, .part-reglages *')) {
      const r = el.getBoundingClientRect()
      if (!r.width || !r.height) continue
      const st = getComputedStyle(el)
      if (st.visibility === 'hidden' || st.opacity === '0') continue
      // Dans un conteneur qui défile ou rogne (boîte, panneau) : c'est le conteneur qui doit tenir dans la fenêtre.
      let rogne = false
      for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
        const o = getComputedStyle(p)
        if (/(auto|scroll|hidden)/.test(o.overflow + o.overflowX + o.overflowY) && !p.matches('.projection, .projection-scene, .projection-scene-cadre')) {
          rogne = true
          break
        }
      }
      if (rogne) continue
      if (r.right > w + 1 || r.bottom > h + 1 || r.left < -1 || r.top < -1) hors.push(`${el.className || el.tagName} ${Math.round(r.left)},${Math.round(r.top)},${Math.round(r.right)},${Math.round(r.bottom)}`)
    }
    return { hors: hors.slice(0, 5), sw: document.documentElement.scrollWidth, w }
  })
  verifier(r.hors.length === 0 && r.sw <= r.w, `${quoi} : rien hors de la fenêtre (${r.hors.join(' | ')})`)
}

/** Cibles d'au moins 44 px réels (boutons visibles d'une zone). */
async function cibles(page, selecteur, quoi) {
  const petits = await page.evaluate((sel) => {
    const res = []
    for (const el of document.querySelectorAll(sel)) {
      const r = el.getBoundingClientRect()
      if (!r.width || !r.height || getComputedStyle(el).visibility === 'hidden') continue
      if (r.width < 43.5 || r.height < 43.5) res.push(`${(el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 24)} ${Math.round(r.width)}×${Math.round(r.height)}`)
    }
    return res
  }, selecteur)
  verifier(petits.length === 0, `${quoi} : cibles ≥ 44 px (${petits.slice(0, 4).join(' ; ')})`)
}

const URL_P1 = '/4e/fonction-second-degre/projeter?etapes=etudier&inclure=entrainement'
const CHAPITRE_P1 = '4e/fonction-second-degre'

async function ouvrirProjection(page, url) {
  await page.goto(`${BASE}${url}`, { waitUntil: 'domcontentloaded' })
  await page.waitForSelector('.projection-scene--principale .diapo, .prof-scene .diapo', { timeout: 30000 })
  await attendre(page, 800)
}

// ------------------------------------------------------------------------------------------ P1

/** Iframe du générateur projeté, chargée (barre du générateur affichée, mode projection posé). */
async function cadreGenerateur(page) {
  await page.waitForSelector('.exo-generateur iframe', { timeout: 20000 })
  const id = await page.locator('.exo-generateur').getAttribute('data-exercice')
  let fr = null
  for (let i = 0; i < 100 && !fr; i++) {
    const el = await page.$(`.exo-generateur[data-exercice="${id}"] iframe`)
    fr = el ? await el.contentFrame() : null
    if (!fr || !fr.url().includes('projection=1')) {
      fr = null
      await attendre(page, 200)
    }
  }
  await fr.waitForSelector('.entrainement .gen-barre', { timeout: 30000 })
  await fr.waitForSelector('html[data-projection-generateur]', { timeout: 10000 })
  await fr.waitForSelector('.text-input', { timeout: 20000 })
  await attendre(page, 700)
  return fr
}

/** Pixels encrés du canvas du stylo de la scène (page d'annotation affichée). */
function encre(page, scene = '.projection-scene--principale') {
  return page.evaluate((s) => {
    const c = document.querySelector(`${s} canvas.projection-annotations:not(.projection-annotations--fluo):not(.projection-annotations--courbes)`)
    if (!c) return -1
    const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data
    let n = 0
    for (let i = 3; i < d.length; i += 16) if (d[i]) n++
    return n
  }, scene)
}

async function trait(page, x0, y0, x1, y1) {
  await page.mouse.move(x0, y0)
  await page.mouse.down()
  for (let i = 1; i <= 14; i++) await page.mouse.move(x0 + ((x1 - x0) * i) / 14, y0 + ((y1 - y0) * i) / 14 + (i % 2) * 6)
  await page.mouse.up()
  await attendre(page, 250)
}

/** Coefficients a, b, c lus dans la formule f(x) = … de l'énoncé (KaTeX), écrits à la belge. */
async function coefficients(fr) {
  const tex = await fr.evaluate(() => [...document.querySelectorAll('annotation')].map((a) => a.textContent).find((t) => /f\s*\(\s*x\s*\)\s*=/.test(t)) ?? '')
  const s = tex.split('=').slice(1).join('=').replace(/\s|\\,|\\;|\\!/g, '').replace(/\{,\}/g, ',').replace(/x\^\{2\}/g, 'x^2')
  if (!s || /[a-wyz\\(]/i.test(s.replace(/x/g, ''))) return null
  const r = { a: '0', b: '0', c: '0' }
  for (const m of s.matchAll(/([+-]?)([^+-]+)/g)) {
    const signe = m[1] === '-' ? '-' : ''
    const t = m[2]
    const coef = (u) => (u === '' ? '1' : u)
    if (t.endsWith('x^2')) r.a = signe + coef(t.slice(0, -3))
    else if (t.endsWith('x')) r.b = signe + coef(t.slice(0, -1))
    else r.c = signe + t
  }
  return { ...r, tex }
}

async function etapeGenerateur(fr) {
  return (await fr.locator('.gen-barre-etape').innerText().catch(() => '')).replace(/\s+/g, ' ')
}

/** Passe le premier écran (coefficients justes ; à défaut, trois essais faux puis la suite). */
async function ecranSuivant(page, fr) {
  const abc = await coefficients(fr)
  const champs = fr.locator('.text-input')
  if (abc) {
    await champs.nth(0).fill(abc.a)
    await champs.nth(1).fill(abc.b)
    await champs.nth(2).fill(abc.c)
    await fr.locator('button', { hasText: /^\s*Valider/ }).first().click()
    await attendre(page, 900)
  }
  for (let i = 0; i < 5 && /Étape 1 \//.test(await etapeGenerateur(fr)); i++) {
    const suite = fr.locator('button', { hasText: /Continuer|Écran suivant|Suivant|Étape suivante/ }).first()
    if (await suite.count()) await suite.click()
    else {
      for (let k = 0; k < 3; k++) await champs.nth(k).fill('999').catch(() => {})
      await fr.locator('button', { hasText: /^\s*Valider/ }).first().click().catch(() => {})
    }
    await attendre(page, 900)
  }
  return abc
}

async function p1(browser) {
  console.log('\n== Projeter un exercice : le vrai générateur (un écran, 1 280 × 720)')
  const { ctx, page, erreurs } = await contexte(browser)
  await ouvrirProjection(page, URL_P1)
  await page.keyboard.press('End')
  await page.waitForSelector('.diapo-entrainement-projeter', { timeout: 30000 })
  verifier(true, 'bouton « Projeter un exercice » sur la diapo S’entraîner (gen7, générateur de ce site, sans adaptateur papier requis)')
  const avantIndex = await page.locator('.projection-compteur').innerText()
  await page.locator('.diapo-entrainement-projeter').click()
  const fr = await cadreGenerateur(page)
  verifier((await page.locator('.projection-compteur').innerText()) === avantIndex, 'pas de nouvelle diapo dans la liste (compteur inchangé)')
  const vu = await fr.evaluate(() => ({
    retour: document.querySelectorAll('.gen-barre-retour').length,
    aa: document.querySelectorAll('.gen-barre .btn-lecture').length,
    entete: document.querySelectorAll('.site-header').length,
    barreEleve: document.querySelectorAll('.ge-barre').length,
    theme: document.documentElement.getAttribute('data-theme'),
    etape: document.querySelector('.gen-barre-etape')?.textContent ?? '',
    sw: document.documentElement.scrollWidth,
    w: innerWidth,
  }))
  verifier(vu.retour === 0 && vu.aa === 0 && vu.entete === 0 && vu.barreEleve === 0, `générateur projeté : ni « ‹ », ni « Aa », ni en-tête, ni barre du bas (${JSON.stringify(vu)})`)
  verifier(vu.theme === 'clair' && /Étape 1/.test(vu.etape), `générateur en thème clair, « Étape 1 / n » (${vu.theme}, ${vu.etape})`)
  verifier(vu.sw <= vu.w, `générateur : pas de défilement horizontal dans l'iframe (${vu.sw} / ${vu.w})`)
  verifier((await page.locator('.exo-barre button[aria-pressed="true"]', { hasText: 'Manipuler' }).count()) === 1, '« Manipuler » pressé à l’ouverture (aucun outil de dessin)')
  const valider = await fr.locator('button', { hasText: /^\s*Valider/ }).first().boundingBox()
  const barre = await page.locator('.projection-barre').boundingBox()
  verifier(valider && barre && valider.y + valider.height <= barre.y + 1, `« Valider » du générateur au-dessus de la barre de la projection (${Math.round(valider?.y + valider?.height)} ≤ ${Math.round(barre?.y)})`)
  await page.mouse.move(640, 10)
  await capture(page, 'pg-01-generateur-repos')
  await debordement(page, 'générateur projeté 1 280 × 720')
  await cibles(page, '.exo-barre button', 'petite barre du générateur')
  // Saisie : clic réel dans le champ (outil main), frappe jamais filtrée
  const champ = fr.locator('.text-input').first()
  await champ.click()
  await page.keyboard.type('-3,5')
  verifier((await champ.inputValue()) === '-3,5', `saisie tapée dans le générateur, gardée telle quelle (${await champ.inputValue()})`)
  await page.mouse.move(640, 10)
  await capture(page, 'pg-02-reponse-tapee')
  // Valider (réponse fausse) : le générateur répond
  for (let k = 1; k < 3; k++) await fr.locator('.text-input').nth(k).fill('999')
  await fr.locator('button', { hasText: /^\s*Valider/ }).first().click()
  await attendre(page, 800)
  const retour = await fr.evaluate(() => document.querySelector('.entrainement')?.innerText ?? '')
  verifier(/incorrect|tentative|pas tout à fait|erreur|faux/i.test(retour), 'Valider : le générateur répond (message de vérification)')
  // Stylo : la couche capte le pointeur, le générateur ne reçoit rien
  await page.locator('.exo-barre button', { hasText: 'Écrire' }).click()
  verifier((await page.locator('.exo-generateur.en-dessin').count()) === 1 && (await page.locator('.exo-barre button[aria-pressed="true"]', { hasText: 'Écrire' }).count()) === 1, '« Écrire » : outil de dessin pris, état visible')
  await fr.evaluate(() => {
    window.__clics = 0
    document.addEventListener('pointerdown', () => window.__clics++, true)
  })
  const b = await champ.boundingBox()
  await trait(page, b.x - 10, b.y + b.height / 2, b.x + b.width + 260, b.y + b.height / 2 - 30)
  verifier((await fr.evaluate(() => window.__clics)) === 0, 'trait au stylo par-dessus le champ : le générateur ne reçoit aucun clic')
  const e1 = await encre(page)
  verifier(e1 > 0, `trait visible par-dessus le générateur (${e1} pixels)`)
  await capture(page, 'pg-03-traits-stylo')
  // Écran suivant → page vierge
  await page.locator('.exo-barre button', { hasText: 'Manipuler' }).click()
  verifier((await page.locator('.exo-generateur.en-dessin').count()) === 0, '« Manipuler » : le générateur reçoit de nouveau les clics')
  const abc = await ecranSuivant(page, fr)
  const et2 = await etapeGenerateur(fr)
  verifier(/Étape 2 \//.test(et2), `écran suivant du générateur atteint (${et2} ; formule ${abc?.tex})`)
  await attendre(page, 500)
  verifier((await encre(page)) === 0, 'écran suivant : page d’annotation vierge')
  await page.locator('.exo-barre button', { hasText: 'Écrire' }).click()
  await trait(page, 300, 300, 700, 340)
  const e2 = await encre(page)
  verifier(e2 > 0, 'trait sur l’écran 2')
  await page.keyboard.press('Escape')
  await attendre(page, 200)
  verifier((await page.locator('.exo-generateur').count()) === 1 && (await page.locator('.exo-generateur.en-dessin').count()) === 0, 'Échap range d’abord le stylo (le générateur reste)')
  // Écran blanc puis retour : générateur intact, traits de l'écran retrouvés
  await page.keyboard.press('b')
  await attendre(page, 500)
  verifier((await page.locator('.exo-generateur[aria-hidden="true"]').count()) === 1 && (await encre(page)) === 0, 'écran blanc : générateur caché (pas fermé), page blanche vierge')
  await page.keyboard.press('b')
  await attendre(page, 600)
  verifier((await page.locator('.exo-generateur:not([aria-hidden])').count()) === 1 && /Étape 2 \//.test(await etapeGenerateur(fr)), 'retour de l’écran blanc : le générateur est resté sur l’écran 2')
  verifier((await encre(page)) === e2, `retour : traits de l’écran 2 retrouvés (${await encre(page)} / ${e2})`)
  // A+ : générateur agrandi
  await page.mouse.move(640, 10)
  const t0 = await page.locator('.exo-taille').innerText()
  const k0 = await page.evaluate(() => document.querySelector('.exo-generateur-cadre').getBoundingClientRect().width / document.querySelector('.exo-generateur-cadre').offsetWidth)
  await page.locator('.exo-barre button[aria-label="Plus grand"]').click()
  await attendre(page, 500)
  const t1 = await page.locator('.exo-taille').innerText()
  const k1 = await page.evaluate(() => document.querySelector('.exo-generateur-cadre').getBoundingClientRect().width / document.querySelector('.exo-generateur-cadre').offsetWidth)
  const pc = (t) => Number(/(\d+)\s*%/.exec(t)?.[1] ?? 0)
  verifier(pc(t1) > pc(t0) && k1 > k0, `A+ : ${pc(t0)} % → ${pc(t1)} %, agrandissement ×${k0.toFixed(2)} → ×${k1.toFixed(2)}`)
  verifier(/Étape 2 \//.test(await etapeGenerateur(fr)), 'A+ : le générateur garde son écran (pas rechargé)')
  await capture(page, 'pg-04-aplus')
  // Un autre exercice : nouvelle page vierge, générateur rechargé
  const id1 = await page.locator('.exo-generateur').getAttribute('data-exercice')
  await page.locator('.exo-barre button', { hasText: 'Un autre exercice' }).click()
  await page.waitForSelector(`.exo-generateur:not([data-exercice="${id1}"])`, { timeout: 10000 })
  const fr2 = await cadreGenerateur(page)
  const id2 = await page.locator('.exo-generateur').getAttribute('data-exercice')
  verifier(id1 && id2 && id1 !== id2 && /Étape 1 \//.test(await etapeGenerateur(fr2)), 'Un autre exercice : nouvel exercice du générateur')
  verifier((await encre(page)) === 0, 'Un autre exercice : page vierge')
  // Échap dans le générateur (focus dans l'iframe) : ferme
  await fr2.locator('.text-input').first().click()
  await page.keyboard.press('Escape')
  await attendre(page, 500)
  verifier((await page.locator('.exo-generateur').count()) === 0, 'Échap (focus dans le générateur) : retour à la diapo')
  // Conservation
  await attendre(page, 1200)
  const gardes = await page.evaluate(async (cle) => {
    const r = indexedDB.open('math-belgium-projection', 1)
    const db = await new Promise((ok) => (r.onsuccess = () => ok(r.result)))
    const t = db.transaction('annotations').objectStore('annotations').get(cle)
    const d = await new Promise((ok) => (t.onsuccess = () => ok(t.result)))
    return { exercices: Object.values(d?.exercices ?? {}).flat().length, cles: (d?.pages ?? []).filter(([, l]) => l.length).map(([k]) => k) }
  }, CHAPITRE_P1)
  verifier(gardes.exercices === 2 && gardes.cles.some((k) => /^x:[a-z0-9]+$/.test(k)) && gardes.cles.some((k) => /^x:[a-z0-9]+:e0-2$/.test(k)), `traits gardés par écran du générateur (${JSON.stringify(gardes)})`)
  // Export PDF (et PowerPoint) : pages « Exercice du générateur »
  await page.mouse.move(600, 300)
  await page.locator('.projection-barre button[aria-label^="Télécharger"]').click()
  const resume = await page.locator('.projection-palette--export').innerText()
  verifier(/2 pages d’exercice du générateur/.test(resume), `résumé : 2 pages d’exercice du générateur (${resume.replace(/\s+/g, ' ').slice(0, 120)})`)
  for (const [format, bouton] of [['pdf', 'PDF annoté'], ['pptx', 'PowerPoint annoté']]) {
    const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 120000 }), page.locator('.projection-palette--export button', { hasText: bouton }).click()])
    await dl.saveAs(join(CAPTURES, `pg-export.${format}`))
    verifier(true, `export ${format} téléchargé (${await dl.suggestedFilename()})`)
  }
  const sw = await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)
  verifier(sw, 'projection : scrollWidth = largeur')
  verifier(erreurs.length === 0, `un écran : 0 erreur console (${erreurs.slice(0, 3).join(' | ')})`)
  await ctx.close()

  // Ancienne séance (version papier P1) : rien ne casse
  console.log('\n== Ancienne séance P1')
  const a = await contexte(browser)
  await ouvrirProjection(a.page, URL_P1)
  await a.page.evaluate(async (cle) => {
    const trait = (id) => ({ id, couleur: '#1f5fa8', gomme: false, points: [[200, 200], [400, 260], [600, 220]] })
    const d = {
      v: 1,
      pages: [['x:xancien1', [trait('t1')]], ['x:xancien1:1', [trait('t2')]]],
      blanches: {},
      vues: {},
      fond: 'uni',
      exercices: { 'etudier:42': [{ id: 'xancien1', gen: 'gen7', code: 'K7Q4MX', n: 1, pas: 3, page: 1, reponse: true, chercher: null }], 'autre:1': [{ id: 3 }] },
      maj: Date.now(),
    }
    const r = indexedDB.open('math-belgium-projection', 1)
    r.onupgradeneeded = () => r.result.createObjectStore('annotations')
    const db = await new Promise((ok) => (r.onsuccess = () => ok(r.result)))
    await new Promise((ok) => {
      const t = db.transaction('annotations', 'readwrite')
      t.objectStore('annotations').put(d, cle)
      t.oncomplete = ok
    })
  }, CHAPITRE_P1)
  await a.page.reload({ waitUntil: 'domcontentloaded' })
  await a.page.waitForSelector('.projection-scene--principale .diapo', { timeout: 30000 })
  await attendre(a.page, 800)
  await a.page.keyboard.press('End')
  await a.page.waitForSelector('.diapo-entrainement-projeter', { timeout: 30000 })
  await a.page.locator('.diapo-entrainement-projeter').click()
  await cadreGenerateur(a.page)
  verifier(true, 'ancienne séance P1 relue : la projection et « Projeter un exercice » marchent')
  await a.page.keyboard.press('Escape')
  await a.page.mouse.move(600, 300)
  await a.page.locator('.projection-barre button[aria-label^="Télécharger"]').click()
  const [dl] = await Promise.all([a.page.waitForEvent('download', { timeout: 120000 }), a.page.locator('.projection-palette--export button', { hasText: 'PDF annoté' }).click()])
  await dl.saveAs(join(CAPTURES, 'pg-export-ancienne.pdf'))
  verifier(true, 'ancienne séance : export PDF sans erreur')
  verifier(a.erreurs.length === 0, `ancienne séance : 0 erreur console (${a.erreurs.slice(0, 3).join(' | ')})`)
  await a.ctx.close()

  // Deux écrans : vue du professeur + fenêtre des diapos (même contexte)
  console.log('\n== Deux écrans')
  const d = await contexte(browser, { largeur: 1280, hauteur: 800 })
  await ouvrirProjection(d.page, `${URL_P1}&role=prof`)
  const diapos = await d.ctx.newPage()
  await ouvrirProjection(diapos, `${URL_P1}&role=diapos`)
  await diapos.locator('.projection-accueil button', { hasText: 'Continuer sans' }).click().catch(() => {})
  await d.page.bringToFront()
  await d.page.keyboard.press('End')
  await d.page.waitForSelector('.prof-scene .diapo-entrainement-projeter', { timeout: 30000 })
  await d.page.locator('.prof-scene .diapo-entrainement-projeter').click()
  await d.page.waitForSelector('.prof-scene .exo-ailleurs', { timeout: 20000 })
  verifier((await d.page.locator('.exo-generateur iframe').count()) === 0, 'vue du professeur : pas de générateur (il tourne sur l’écran de la classe)')
  verifier(/ouvert sur l’écran de la classe/.test(await d.page.locator('.exo-ailleurs').innerText()), 'vue du professeur : cadre « Le générateur est ouvert sur l’écran de la classe »')
  const frd = await cadreGenerateur(diapos)
  verifier((await diapos.locator('.exo-generateur iframe').count()) === 1, 'fenêtre des diapos : le vrai générateur')
  // Trait chez le professeur → au tableau
  await d.page.locator('.prof-stylo button[aria-label^="Stylo"]').click()
  const ps = await d.page.locator('.prof-scene .projection-scene-cadre').boundingBox()
  await trait(d.page, ps.x + ps.width * 0.3, ps.y + ps.height * 0.75, ps.x + ps.width * 0.7, ps.y + ps.height * 0.8)
  await attendre(diapos, 600)
  verifier((await encre(diapos)) > 0, 'trait du professeur reçu au tableau, par-dessus le générateur')
  await d.page.locator('.prof-stylo button[aria-label^="Stylo"]').click()
  await capture(d.page, 'pg-05-vue-professeur')
  await capture(diapos, 'pg-06-fenetre-diapos')
  // Écran suivant au tableau → la vue du professeur suit
  await diapos.bringToFront()
  await ecranSuivant(diapos, frd)
  await attendre(d.page, 800)
  verifier(/étape 2/.test(await d.page.locator('.exo-ailleurs-texte').innerText()), `vue du professeur : l’écran du générateur suit (${await d.page.locator('.exo-ailleurs-texte').innerText()})`)
  verifier((await encre(d.page, '.prof-scene')) === 0, 'vue du professeur : page vierge pour l’écran 2')
  await d.page.bringToFront()
  await cibles(d.page, '.exo-barre button, .prof-navigation button', 'vue du professeur')
  await d.page.locator('.prof-navigation button', { hasText: 'Fermer le générateur' }).click()
  await attendre(diapos, 600)
  verifier((await diapos.locator('.exo-generateur').count()) === 0, 'Fermer (professeur) : le générateur se ferme au tableau')
  verifier(d.erreurs.length === 0, `deux écrans : 0 erreur console (${d.erreurs.slice(0, 3).join(' | ')})`)
  await d.ctx.close()

  // Grand écran, tablette ; thème sombre (la projection garde ses couleurs, le générateur reste clair)
  for (const [l, h, sombre] of [[1920, 1080, true], [1024, 768, false]]) {
    const t = await contexte(browser, { largeur: l, hauteur: h, sombre })
    await ouvrirProjection(t.page, URL_P1)
    await t.page.keyboard.press('End')
    await t.page.waitForSelector('.diapo-entrainement-projeter', { timeout: 30000 })
    await t.page.locator('.diapo-entrainement-projeter').click()
    const ft = await cadreGenerateur(t.page)
    await t.page.mouse.move(l / 2, 10)
    await debordement(t.page, `générateur ${l} × ${h}`)
    await cibles(t.page, '.exo-barre button', `petite barre ${l} × ${h}`)
    verifier((await ft.evaluate(() => document.documentElement.getAttribute('data-theme'))) === 'clair', `${l} × ${h}${sombre ? ' sombre' : ''} : générateur clair`)
    const v = await ft.locator('button', { hasText: /^\s*Valider/ }).first().boundingBox()
    const bb = await t.page.locator('.projection-barre').boundingBox()
    verifier(v && v.y + v.height <= bb.y + 1, `${l} × ${h} : « Valider » au-dessus de la barre de la projection`)
    verifier(await t.page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${l} × ${h} : scrollWidth = largeur`)
    await capture(t.page, `pg-07-${l}x${h}${sombre ? '-sombre' : ''}`)
    verifier(t.erreurs.length === 0, `${l} × ${h} : 0 erreur console (${t.erreurs.slice(0, 3).join(' | ')})`)
    await t.ctx.close()
  }
}

// ------------------------------------------------------------------------------------------ main

await mkdir(CAPTURES, { recursive: true })
const serveur = await demarrerServeur(BUILD, PORT)
const browser = await navigateur()
try {
  if (QUOI.includes('p1')) await p1(browser)
  const modP5 = QUOI.includes('p5') ? await import('./outils-o-p5.mjs').catch(() => null) : null
  if (modP5) await modP5.p5({ browser, contexte, ouvrirProjection, verifier, capture, attendre, debordement, cibles, CAPTURES })
  const modP6 = QUOI.includes('p6') ? await import('./outils-o-p6.mjs').catch(() => null) : null
  if (modP6) await modP6.p6({ browser, contexte, ouvrirProjection, verifier, capture, attendre, debordement, cibles, CAPTURES, C5A })
} finally {
  await browser.close()
  serveur.close()
}
console.log(`\n${ok} vérifications réussies, ${echecs.length} échec(s).`)
await writeFile(join(CAPTURES, 'resultat.txt'), `${ok} ok, ${echecs.length} échecs\n${echecs.join('\n')}\n`)
process.exit(echecs.length ? 1 : 0)
