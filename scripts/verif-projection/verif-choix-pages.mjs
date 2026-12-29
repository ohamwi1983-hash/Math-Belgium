/*
 * Vérification Playwright : « Choisir les pages à partager » de la projection annotée (13/12/2026 : « qu'on puisse décider de
 * choisir les diapos et feuilles ajoutées lorsqu'on partage la projection »). NON importé par l'application. Usage :
 *   NODE_ENV=development VITE_SUPABASE_URL=https://faux.supabase.co VITE_SUPABASE_ANON_KEY=sb_publishable_faux_cle_de_test_1234 \
 *     npx vite build --mode test --outDir <build>
 *   PORT_VERIF=5493 node scripts/verif-projection/verif-choix-pages.mjs <build> <dossier des captures>
 * Séance semée dans le navigateur (IndexedDB, classe 4e C, faux Supabase) : 2 points du cours, 2 diapos annotées, 2 feuilles
 * ajoutées écrites après une diapo, un générateur projeté avec 2 écrans annotés (écrans figés). Parcours :
 * - par défaut tout est partagé : PDF de la palette = toutes les pages ; publication (boîte « Télécharger vos annotations ? »,
 *   hors heure de cours) SANS clé `pages`, `choix` identique à avant, PDF publié complet ; ancienne publication → tout ;
 * - palette « Télécharger » : bouton « Choisir les pages… · n pages sur m », panneau (dialog, focus piégé, Échap rend le focus,
 *   flèches sans effet sur la projection), vignettes avec les annotations, choix gardé au rechargement (séance) ;
 * - boîte de fin « Matière vue » (heure de cours de la 4e C) : lien dans la boîte ; « Seulement ce que j'ai annoté », « Tout
 *   cocher », « Tout le point » ; une diapo, une feuille ajoutée et un écran du générateur décochés → absents du PDF et du
 *   PowerPoint téléchargés, de la copie publiée (`choix.pages`, `donnees`), du PDF publié, de la lecture seule de l'élève et de
 *   son PDF ; annotations gardées intactes (IndexedDB) ; taille de `choix` < 8 000 octets ;
 * - 1 280 et 1 024 px, clair et sombre, cibles ≥ 44 px, aucun défilement horizontal ; vue du professeur (deux écrans) ;
 *   0 erreur console. Captures en deviceScaleFactor 2.
 */
import { mkdir, readFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { gunzipSync } from 'node:zlib'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import * as C from './commun.mjs'
import { donnees as donneesBase, UID, C4C } from '../verif-espace/donnees.mjs'

const ICI = dirname(fileURLToPath(import.meta.url))
const [, , BUILD, CAPTURES = 'captures-choix-pages'] = process.argv
if (!BUILD) {
  console.error('Usage : node scripts/verif-projection/verif-choix-pages.mjs <build> <captures>')
  process.exit(1)
}
await mkdir(CAPTURES, { recursive: true })
const { verifier, bilan } = C.compteur()
const FAUX = await readFile(join(ICI, '..', 'verif-espace', 'faux-supabase.js'), 'utf8')
const CODE = 'H7P2QR'
/** Mercredi 9/12/2026 8 h 40 : cours de la 4e C (boîte « Matière vue ») ; 18 h : aucune heure de cours (boîte « Télécharger… »). */
const EN_COURS = new Date('2026-12-09T08:40:00+01:00')
const APRES = new Date('2026-12-09T18:00:00+01:00')
const URL_P = `/4e/fonction-second-degre/projeter?etapes=lire-coefficients,modeliser&inclure=essentiel,entrainement&classe=${C4C}`
const CLE = `4e/fonction-second-degre@${C4C}`
const attendre = (p, ms = 400) => p.waitForTimeout(ms)
const toutesErreurs = []

function donnees() {
  const d = donneesBase()
  d.tables.pages_classe.push({ classe_id: C4C, proprietaire: UID, code: CODE, code_cree_le: '2026-09-01T08:00:00+02:00', publier_interros: true, publier_devoirs: true, publier_matiere: true, publier_heure: true, publier_nom: false, contenu: {}, publie_le: null })
  return d
}

const srv = await C.serveur(BUILD)
const browser = await C.navigateur()

async function contexte({ anonyme = false, tables = null, code = null, largeur = 1280, hauteur = 720, dsf = 2, sombre = false, maintenant = EN_COURS } = {}) {
  const ctx = await browser.newContext({ viewport: { width: largeur, height: hauteur }, deviceScaleFactor: dsf, colorScheme: sombre ? 'dark' : 'light', locale: 'fr-BE', timezoneId: 'Europe/Brussels', acceptDownloads: true })
  const d = donnees()
  if (tables) d.tables = tables
  await ctx.addInitScript(`window.__MB_DONNEES__ = ${JSON.stringify(d)}; window.__MB_OPTIONS__ = ${JSON.stringify(anonyme ? { anonyme: true } : {})};${code ? ` try { localStorage.setItem('classe:code', ${JSON.stringify(code)}) } catch {}` : ''} try { localStorage.setItem('projection:visite', '1') } catch {}`)
  await ctx.addInitScript(FAUX)
  const erreurs = []
  const suivre = (page) => {
    page.on('console', (m) => {
      if (m.type() === 'error' && !/favicon|ERR_INVALID_URL|Failed to load resource|fonts\.g|stockage\.faux/.test(m.text())) erreurs.push(m.text())
    })
    page.on('pageerror', (e) => erreurs.push(String(e)))
  }
  ctx.on('page', suivre)
  const page = await ctx.newPage()
  await page.clock.setFixedTime(maintenant)
  return { ctx, page, erreurs }
}

function decoder(pub) {
  const texte = pub.format === 'gzip-base64' ? gunzipSync(Buffer.from(pub.donnees, 'base64')).toString('utf8') : pub.donnees
  return JSON.parse(texte)
}

const pagesPdf = (f) => Number(execFileSync('pdfinfo', [f]).toString().match(/Pages:\s+(\d+)/)[1])
const textePdf = (f) => execFileSync('pdftotext', [f, '-']).toString()
const diaposPptx = (f) => Number(execFileSync('sh', ['-c', `unzip -l "${f}" | grep -cE 'ppt/slides/slide[0-9]+\\.xml'`]).toString().trim())

// ---------- séance semée ----------

const trait = (id, y = 300) => ({ id, couleur: '#1f5fbf', gomme: false, epaisseur: 6, points: Array.from({ length: 30 }, (_, i) => [200 + i * 25, y + Math.round(Math.sin(i / 3) * 30)]) })
const blanche = (id) => ({ id, fond: 'quadrille', ex: 1, ey: 1, angle: 'rad', marques: { zeros: false, extremums: false, intersections: false } })
const ecran = (n, texte) => ({ cadre: { x: 40, y: 60, w: 1200, h: 560 }, inst: { html: `<div style="padding:24px;font-size:30px;color:#182430;background:#ffffff">${texte}</div>`, w: 1200, h: 560, gen: 'gen7', fond: '#ffffff', texte }, t: 1765000000000 + n })

/** Clés et genres des diapos de la projection (vue d'ensemble). */
async function lireDiapos(page) {
  await page.goto(`${C.BASE}${URL_P}`, { waitUntil: 'domcontentloaded' })
  await page.waitForSelector('.projection-scene--principale .diapo', { timeout: 60000 })
  await attendre(page, 800)
  await page.keyboard.press('g')
  await page.waitForSelector('.projection-ensemble .diapo[data-cle]', { timeout: 20000 })
  const d = await page.$$eval('.projection-ensemble .diapo[data-cle]', (l) => l.map((x) => ({ cle: x.getAttribute('data-cle'), type: [...x.classList].find((c) => c.startsWith('diapo--'))?.slice(7) })))
  await page.keyboard.press('Escape')
  return d
}

function seance(diapos) {
  const p1 = diapos.filter((d) => d.cle.startsWith('lire-coefficients:'))
  const p2 = diapos.filter((d) => d.cle.startsWith('modeliser:'))
  const A1 = p1[1].cle
  const A2 = p2[1].cle
  const E = p1.find((d) => d.type === 'entrainement').cle
  return {
    A1,
    A2,
    E,
    donnees: {
      v: 1,
      pages: [
        [`d:${A1}`, [trait('t1')]],
        [`d:${A2}`, [trait('t2', 420)]],
        ['b:pseedun', [trait('t3')]],
        ['b:pseeddeux', [trait('t4', 500)]],
        ['x:xseed1', [trait('t5')]],
        ['x:xseed1:e0-2', [trait('t6', 450)]],
      ],
      blanches: { [A1]: [blanche('pseedun'), blanche('pseeddeux')] },
      vues: { [A1]: 'pseeddeux' },
      fond: 'quadrille',
      exercices: { [E]: [{ id: 'xseed1', gen: 'gen7', n: 1, essai: 0, etape: 2, total: 3, taille: 130 }] },
      ecrans: { 'x:xseed1': ecran(1, 'Ecran fige un du generateur'), 'x:xseed1:e0-2': ecran(2, 'Ecran fige deux du generateur') },
      maj: 1765000000000,
    },
  }
}

async function semer(page, s) {
  await page.goto(`${C.BASE}/`, { waitUntil: 'domcontentloaded' })
  await page.evaluate(
    ({ cle, d }) =>
      new Promise((ok, ko) => {
        const r = indexedDB.open('math-belgium-projection', 1)
        r.onupgradeneeded = () => {
          if (!r.result.objectStoreNames.contains('annotations')) r.result.createObjectStore('annotations')
        }
        r.onsuccess = () => {
          const t = r.result.transaction('annotations', 'readwrite')
          t.objectStore('annotations').put(d, cle)
          t.oncomplete = () => ok(true)
          t.onerror = () => ko(t.error)
        }
        r.onerror = () => ko(r.error)
      }),
    { cle: CLE, d: s.donnees },
  )
  await page.goto(`${C.BASE}${URL_P}`, { waitUntil: 'domcontentloaded' })
  await page.waitForSelector('.projection-scene--principale .diapo', { timeout: 60000 })
  await attendre(page, 1500)
}

async function ouvrirPalette(page) {
  await page.mouse.move(400, 400)
  await attendre(page, 200)
  const p = page.locator('.projection-palette--export')
  if (!(await p.count())) await page.getByRole('button', { name: 'Télécharger le PowerPoint ou le PDF annoté' }).click()
  await page.waitForSelector('.projection-palette--export .choix-pages-bouton', { timeout: 10000 })
}

async function telecharger(page, bouton, fichier) {
  const att = page.waitForEvent('download', { timeout: 240000 })
  await bouton.click()
  const t = await att
  await t.saveAs(fichier)
  await attendre(page, 600)
}

const lien = (page) => page.locator('.choix-pages-lien, .choix-pages-bouton').first()
const panneau = (page) => page.locator('.cp-panneau')
const compte = async (page) => (await page.locator('.cp-compte').textContent()).trim()
const coches = (page) => page.locator('.cp-page input[type="checkbox"]:checked').count()
const decocher = (page, cle) => page.locator(`.cp-page[data-cle="${cle}"] input`).uncheck()

async function mesuresPanneau(page, nom) {
  const m = await page.evaluate(() => {
    const p = document.querySelector('.cp-panneau')
    const liste = document.querySelector('.cp-liste')
    const r = p.getBoundingClientRect()
    const cibles = [...p.querySelectorAll('.cp-bouton, .cp-tout-point, .cp-page')].map((e) => e.getBoundingClientRect()).filter((b) => b.width > 0)
    return {
      dansFenetre: r.left >= 0 && r.top >= 0 && r.right <= innerWidth + 0.5 && r.bottom <= innerHeight + 0.5,
      sw: document.documentElement.scrollWidth,
      w: innerWidth,
      listeH: liste.scrollWidth <= liste.clientWidth + 1,
      min: Math.round(Math.min(...cibles.map((b) => Math.min(b.width, b.height)))),
      fond: getComputedStyle(p).backgroundColor,
      texte: getComputedStyle(p.querySelector('.cp-titre')).color,
    }
  })
  verifier(m.dansFenetre && m.sw <= m.w && m.listeH, `${nom} : panneau dans la fenêtre, aucun défilement horizontal (${m.sw}/${m.w})`)
  verifier(m.min >= 44, `${nom} : cibles du panneau ≥ 44 px (plus petite ${m.min} px)`)
  verifier(m.fond === 'rgb(255, 255, 255)' && m.texte === 'rgb(24, 36, 48)', `${nom} : boîte claire et lisible (${m.fond} / ${m.texte})`)
}

// ------------------------------------------------------------------------------------------ 1. par défaut : tout
async function parDefaut() {
  console.log('\n== Par défaut (rien touché) : tout est partagé, publication identique à avant')
  const { ctx, page, erreurs } = await contexte({ maintenant: APRES, dsf: 1 })
  let res = null
  try {
    const diapos = await lireDiapos(page)
    const s = seance(diapos)
    await semer(page, s)
    const N = diapos.length + 4
    await ouvrirPalette(page)
    verifier((await lien(page).textContent()).includes(`${N} pages sur ${N}`), `palette : « Choisir les pages… · ${N} pages sur ${N} » (${(await lien(page).textContent()).trim()})`)
    await telecharger(page, page.locator('.projection-palette--export button', { hasText: 'PDF annoté' }), join(CAPTURES, 'defaut.pdf'))
    verifier(pagesPdf(join(CAPTURES, 'defaut.pdf')) === N, `PDF annoté par défaut : ${N} pages (${pagesPdf(join(CAPTURES, 'defaut.pdf'))})`)
    await page.keyboard.press('Escape')
    await page.mouse.move(640, 690)
    await page.getByRole('button', { name: /Quitter/ }).first().click()
    await page.waitForSelector('.projection-dialogue .projection-publier', { timeout: 20000 })
    const l = page.locator('.projection-dialogue .choix-pages-lien')
    verifier((await l.count()) === 1 && (await l.textContent()).includes(`${N} pages sur ${N}`), `boîte « Télécharger vos annotations ? » : lien « Choisir les pages… · ${N} pages sur ${N} »`)
    await page.screenshot({ path: join(CAPTURES, 'boite-quitter-lien.png') })
    await page.getByRole('button', { name: 'Oui, publier' }).click()
    await page.waitForSelector('.projection-publier-etat:has-text("Publié")', { timeout: 180000 })
    const tables = await page.evaluate(() => window.__MB_FAUX_DB__())
    const pub = tables.projection_publications.at(-1)
    eg(Object.keys(pub.choix).sort(), ['etapes', 'inclure'], 'publication par défaut : `choix` sans clé `pages` (comme avant)')
    eg(pub.choix.etapes, ['lire-coefficients', 'modeliser'], 'publication par défaut : les deux points')
    const d = decoder(pub)
    verifier(d.pages.length === 6 && Object.keys(d.ecrans ?? {}).length === 2 && (d.blanches[s.A1] ?? []).length === 2, 'publication par défaut : copie complète (6 pages annotées, 2 feuilles, 2 écrans)')
    const pdf = await pdfPublie(page, 'publie-defaut.pdf')
    verifier(pdf === N, `PDF publié par défaut : ${N} pages (${pdf})`)
    res = { tables, s, N, diapos }
  } catch (e) {
    console.error(e)
    verifier(false, `par défaut : exception ${e.message}`)
    await page.screenshot({ path: join(CAPTURES, 'erreur-defaut.png') }).catch(() => {})
  }
  verifier(erreurs.length === 0, `par défaut : 0 erreur console (${erreurs.slice(0, 3).join(' | ')})`)
  toutesErreurs.push(...erreurs)
  await ctx.close()
  return res
}

function eg(a, b, m) {
  verifier(JSON.stringify(a) === JSON.stringify(b), `${m} — ${JSON.stringify(a)}`)
}

async function pdfPublie(page, nom) {
  const b64 = await page.evaluate(async () => {
    const f = Object.entries(window.__MB_FAUX_STOCKAGE__ ?? {}).at(-1)?.[1]
    if (!f) return null
    const u = new Uint8Array(await f.arrayBuffer())
    let s = ''
    for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode(...u.subarray(i, i + 0x8000))
    return btoa(s)
  })
  if (!b64) return -1
  const { writeFile } = await import('node:fs/promises')
  await writeFile(join(CAPTURES, nom), Buffer.from(b64, 'base64'))
  return pagesPdf(join(CAPTURES, nom))
}

// ------------------------------------------------------------------------------------------ 2. élève
async function eleve(tables, nom, { capture = null, sombre = false } = {}) {
  const pub = tables.projection_publications.at(-1)
  const E = await contexte({ anonyme: true, tables, code: CODE, sombre, dsf: 2 })
  const el = E.page
  const res = { n: 0, cles: [], textes: [], pdf: 0 }
  try {
    await el.goto(`${C.BASE}/classe/cours/${pub.id}`, { waitUntil: 'domcontentloaded' })
    await el.waitForSelector('.rc-scene .lecture-page', { timeout: 60000 })
    await attendre(el, 1500)
    res.n = Number((await el.locator('.rc-compteur').textContent()).match(/\/\s*(\d+)/)[1])
    for (let i = 0; i < res.n; i++) {
      const info = await el.evaluate(() => ({ cle: document.querySelector('.rc-scene .lecture-page .diapo')?.getAttribute('data-cle') ?? null, texte: document.querySelector('.rc-scene .lecture-page')?.textContent ?? '' }))
      res.cles.push(info.cle)
      res.textes.push(info.texte)
      if (capture && i === capture.rang) {
        await el.locator('.rc-scene').first().scrollIntoViewIfNeeded()
        await attendre(el, 500)
        await el.screenshot({ path: join(CAPTURES, capture.fichier) })
      }
      if (i < res.n - 1) {
        await el.getByRole('button', { name: 'Diapo suivante' }).click()
        await attendre(el, 300)
      }
    }
    await telecharger(el, el.getByRole('button', { name: 'Télécharger en PDF' }), join(CAPTURES, `${nom}.pdf`))
    res.pdf = pagesPdf(join(CAPTURES, `${nom}.pdf`))
    res.textePdf = textePdf(join(CAPTURES, `${nom}.pdf`))
  } catch (e) {
    console.error(e)
    verifier(false, `${nom} : exception ${e.message}`)
  }
  verifier(E.erreurs.length === 0, `${nom} : 0 erreur console (${E.erreurs.slice(0, 3).join(' | ')})`)
  toutesErreurs.push(...E.erreurs)
  await E.ctx.close()
  return res
}

// ------------------------------------------------------------------------------------------ 3. choix pendant la projection et à la fin
async function avecChoix(base) {
  console.log('\n== Palette, panneau, boîte de fin « Matière vue » : pages décochées absentes partout')
  const { ctx, page, erreurs } = await contexte({ maintenant: EN_COURS, dsf: 2 })
  let tables = null
  const { s, N } = base
  const U = [`d:${s.A2}`, 'b:pseeddeux', 'x:xseed1:e0-2']
  try {
    await semer(page, s)
    // Palette : bouton, panneau, focus, flèches sans effet sur la projection.
    await ouvrirPalette(page)
    const bouton = page.locator('.projection-palette--export .choix-pages-bouton')
    await bouton.click()
    await page.waitForSelector('.cp-panneau[role="dialog"][aria-modal="true"]', { timeout: 20000 })
    await page.waitForSelector('.cp-vignette-page .lecture-page', { timeout: 20000 })
    await attendre(page, 1500)
    verifier((await coches(page)) === N && (await compte(page)) === `${N} pages sur ${N}`, `panneau : ${N} cases, toutes cochées par défaut (${await compte(page)})`)
    const nom = await page.locator(`.cp-page[data-cle="d:${s.A1}"] input`).evaluate((x) => x.labels?.[0]?.textContent?.trim() ?? '')
    verifier(/^Diapo 2 — /.test(nom), `case étiquetée « Diapo 2 — … » (${nom.slice(0, 50)})`)
    const nomF = await page.locator('.cp-page[data-cle="b:pseedun"] input').evaluate((x) => x.labels?.[0]?.textContent?.trim() ?? '')
    verifier(/^Feuille ajoutée 1 après la diapo 2/.test(nomF), `case « Feuille ajoutée 1 après la diapo 2 » (${nomF})`)
    const nomX = await page.locator('.cp-page[data-cle="x:xseed1:e0-2"] input').evaluate((x) => x.labels?.[0]?.textContent?.trim() ?? '')
    verifier(/^Écran du générateur gen7 n° 1 \(étape 2\) après la diapo \d+/.test(nomX), `case « Écran du générateur … » (${nomX})`)
    const ordre = await page.$$eval('.cp-page', (l) => l.map((x) => x.getAttribute('data-cle')))
    verifier(ordre.indexOf('b:pseedun') === ordre.indexOf(`d:${s.A1}`) + 1 && ordre.indexOf('x:xseed1') === ordre.indexOf(`d:${s.E}`) + 1, 'feuilles et écrans juste après leur diapo (ordre de l’export)')
    const groupes = await page.locator('.cp-point').count()
    verifier(groupes === 2, `rangées par point du cours (${groupes} points)`)
    const encre = await page.evaluate((cles) => {
      const r = {}
      for (const c of cles) {
        let n = 0
        for (const cv of document.querySelectorAll(`.cp-page[data-cle="${c}"] canvas`)) {
          const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data
          for (let j = 3; j < d.length; j += 4) if (d[j] > 0) n++
        }
        r[c] = n
      }
      return r
    }, [`d:${s.A1}`, 'b:pseedun', 'x:xseed1'])
    verifier(Object.values(encre).every((n) => n > 50), `vignettes avec les annotations (encre : ${JSON.stringify(encre)})`)
    const fige = await page.locator('.cp-page[data-cle="x:xseed1"] .cp-vignette').textContent()
    verifier(/Ecran fige un/.test(fige), 'vignette de l’écran du générateur : l’écran figé sous les traits')
    const toiles = await page.evaluate(() => Math.max(...[...document.querySelectorAll('.cp-vignette canvas')].map((c) => c.width)))
    verifier(toiles <= 500, `vignettes légères : toiles réduites (${toiles} px de large au plus)`)
    const focus = await page.evaluate(() => document.activeElement?.closest('.cp-panneau') !== null && document.activeElement?.textContent)
    verifier(!!focus, `focus dans le panneau à l’ouverture (${focus})`)
    await page.keyboard.press('Shift+Tab')
    const dernier = await page.evaluate(() => document.activeElement?.textContent ?? '')
    await page.keyboard.press('Tab')
    const premier = await page.evaluate(() => document.activeElement?.textContent ?? '')
    verifier(/Valider/.test(dernier) && /Tout cocher/.test(premier), `focus piégé : Maj+Tab → « ${dernier} », Tab → « ${premier} »`)
    let dedans = true
    for (let i = 0; i < N + 8; i++) {
      await page.keyboard.press('Tab')
      dedans &&= await page.evaluate(() => !!document.activeElement?.closest('.cp-panneau'))
    }
    verifier(dedans, `focus piégé : ${N + 8} tabulations restent dans le panneau`)
    const avant = await page.locator('.projection-compteur').first().textContent().catch(() => '')
    await page.locator('.cp-bouton', { hasText: 'Tout cocher' }).focus()
    await page.keyboard.press('ArrowRight')
    await page.keyboard.press('g')
    await attendre(page, 300)
    const apres = await page.locator('.projection-compteur').first().textContent().catch(() => '')
    verifier(avant === apres && (await page.locator('.projection-ensemble').count()) === 0, `touches dans le panneau sans effet sur la projection (${avant} → ${apres})`)
    await page.screenshot({ path: join(CAPTURES, 'panneau-tout-coche.png') })
    await mesuresPanneau(page, '1 280 × 720')
    // Échap : ferme le panneau, la palette reste, le focus revient au bouton.
    await page.keyboard.press('Escape')
    await attendre(page, 300)
    const rendu = await page.evaluate(() => document.activeElement?.classList.contains('choix-pages-bouton'))
    verifier((await panneau(page).count()) === 0 && (await page.locator('.projection-palette--export').count()) === 1 && rendu, 'Échap : panneau fermé, palette ouverte, focus rendu au bouton')
    // Choix gardé pour la séance (rechargement).
    await bouton.click()
    await page.waitForSelector('.cp-panneau')
    await decocher(page, `d:${s.A1}`)
    await page.locator('.cp-bouton-plein').click()
    await attendre(page, 300)
    verifier((await bouton.textContent()).includes(`${N - 1} pages sur ${N}`), `Valider : « ${N - 1} pages sur ${N} » dans la palette`)
    await page.reload({ waitUntil: 'domcontentloaded' })
    await page.waitForSelector('.projection-scene--principale .diapo', { timeout: 60000 })
    await attendre(page, 1500)
    await ouvrirPalette(page)
    verifier((await bouton.textContent()).includes(`${N - 1} pages sur ${N}`), `choix gardé pour la séance (rechargement : ${(await bouton.textContent()).trim()})`)
    await bouton.click()
    await page.waitForSelector('.cp-panneau')
    verifier(!(await page.locator(`.cp-page[data-cle="d:${s.A1}"] input`).isChecked()), 'en rouvrant : la case décochée l’est toujours')
    await page.locator('.cp-bouton', { hasText: 'Tout cocher' }).click()
    // Annuler : rien ne change.
    await page.locator('.cp-bouton', { hasText: 'Annuler' }).click()
    verifier((await bouton.textContent()).includes(`${N - 1} pages sur ${N}`), 'Annuler : le choix d’avant reste')
    await bouton.click()
    await page.waitForSelector('.cp-panneau')
    await page.locator('.cp-bouton', { hasText: 'Tout cocher' }).click()
    await page.locator('.cp-bouton-plein').click()
    verifier((await bouton.textContent()).includes(`${N} pages sur ${N}`), '« Tout cocher » puis Valider : tout de nouveau')
    await page.keyboard.press('Escape')

    // Fin de projection (heure de cours) : boîte « Matière vue » avec le lien.
    await page.mouse.move(640, 690)
    await page.getByRole('button', { name: /Quitter/ }).first().click()
    await page.waitForSelector('.mv-dialogue .projection-publier', { timeout: 30000 })
    await attendre(page, 600)
    const lf = page.locator('.mv-dialogue .choix-pages-lien')
    verifier((await lf.count()) === 1 && (await lf.textContent()).includes(`${N} pages sur ${N}`), `boîte de fin « Matière vue » : lien « Choisir les pages… · ${N} pages sur ${N} »`)
    verifier((await page.locator('.mv-voile, .cp-voile').count()) === 1, 'aucune boîte de plus : le choix s’ouvre depuis la boîte existante')
    await page.locator('.mv-dialogue .projection-publier').scrollIntoViewIfNeeded()
    await page.screenshot({ path: join(CAPTURES, 'boite-fin-avec-lien.png') })
    await lf.click()
    await page.waitForSelector('.cp-panneau')
    await page.waitForSelector('.cp-vignette-page .lecture-page', { timeout: 20000 })
    await page.locator('.cp-bouton', { hasText: 'Seulement ce que j’ai annoté' }).click()
    verifier((await compte(page)) === `6 pages sur ${N}`, `« Seulement ce que j’ai annoté » : 2 diapos + 2 feuilles + 2 écrans (${await compte(page)})`)
    await page.locator('.cp-bouton', { hasText: 'Tout cocher' }).click()
    verifier((await compte(page)) === `${N} pages sur ${N}`, '« Tout cocher »')
    const point2 = page.locator('.cp-point').nth(1)
    const n2 = await point2.locator('.cp-page').count()
    await point2.locator('.cp-tout-point input').uncheck()
    verifier((await compte(page)) === `${N - n2} pages sur ${N}` && (await point2.locator('.cp-page input:checked').count()) === 0, `« Tout le point » décoché : ${n2} pages du point 2 en moins (${await compte(page)})`)
    await point2.locator('.cp-page input').first().check()
    const indet = await point2.locator('.cp-tout-point input').evaluate((x) => x.indeterminate)
    verifier(indet, '« Tout le point » à moitié coché : case indéterminée')
    await point2.locator('.cp-tout-point input').check()
    verifier((await compte(page)) === `${N} pages sur ${N}`, '« Tout le point » recoché')
    for (const c of U) await decocher(page, c)
    verifier((await compte(page)) === `${N - 3} pages sur ${N}`, `une diapo, une feuille ajoutée et un écran décochés (${await compte(page)})`)
    await page.locator(`.cp-page[data-cle="d:${s.A2}"]`).scrollIntoViewIfNeeded()
    await attendre(page, 800)
    await page.screenshot({ path: join(CAPTURES, 'panneau-pages-decochees.png') })
    await page.locator('.cp-bouton-plein').click()
    await attendre(page, 300)
    verifier((await lf.textContent()).includes(`${N - 3} pages sur ${N}`), `boîte de fin : « ${N - 3} pages sur ${N} »`)
    verifier((await page.locator('.mv-dialogue').count()) === 1, 'Valider : la boîte de fin reste ouverte')
    // Échap dans le panneau rouvert : seul le panneau se ferme.
    await lf.click()
    await page.waitForSelector('.cp-panneau')
    verifier((await coches(page)) === N - 3, 'en rouvrant depuis la boîte de fin : le choix est retrouvé')
    await page.keyboard.press('Escape')
    await attendre(page, 300)
    const focusLien = await page.evaluate(() => document.activeElement?.classList.contains('choix-pages-lien'))
    verifier((await panneau(page).count()) === 0 && (await page.locator('.mv-dialogue').count()) === 1 && focusLien, 'Échap : panneau fermé, boîte de fin toujours là, focus rendu au lien')
    // Téléchargements depuis la boîte de fin.
    await telecharger(page, page.locator('.mv-dialogue button', { hasText: 'Télécharger le PowerPoint annoté' }), join(CAPTURES, 'choix.pptx'))
    await telecharger(page, page.locator('.mv-dialogue button', { hasText: 'PDF annoté' }), join(CAPTURES, 'choix.pdf'))
    const nPdf = pagesPdf(join(CAPTURES, 'choix.pdf'))
    const nPptx = diaposPptx(join(CAPTURES, 'choix.pptx'))
    verifier(nPdf === N - 3 && nPptx === N - 3, `PDF et PowerPoint téléchargés : ${N - 3} pages (PDF ${nPdf}, PowerPoint ${nPptx})`)
    const t = textePdf(join(CAPTURES, 'choix.pdf'))
    verifier(/Ecran fige un/.test(t) && !/Ecran fige deux/.test(t), 'PDF téléchargé : écran du générateur décoché absent, l’autre présent')
    const notes = execFileSync('sh', ['-c', `unzip -p "${join(CAPTURES, 'choix.pptx')}" 'ppt/notesSlides/*.xml' | sed 's/<[^>]*>/ /g'`]).toString()
    verifier(/Ecran fige un/.test(notes) && !/Ecran fige deux/.test(notes) && /Page blanche 1/.test(notes) && !/Page blanche 2/.test(notes), 'PowerPoint : feuille 2 et écran 2 absents (notes)')
    execFileSync('pdftoppm', ['-png', '-r', '96', '-f', '2', '-l', '3', join(CAPTURES, 'choix.pdf'), join(CAPTURES, 'pdf-page')])
    // Publication.
    await page.getByRole('button', { name: 'Oui, publier' }).click()
    await page.waitForSelector('.projection-publier-etat:has-text("Publié")', { timeout: 180000 })
    tables = await page.evaluate(() => window.__MB_FAUX_DB__())
    const pub = tables.projection_publications.at(-1)
    const taille = Buffer.byteLength(JSON.stringify(pub.choix))
    eg(pub.choix.pages, { sauf: [`d:${s.A2}`, 'b:pseeddeux', 'x:xseed1:e0-2'].sort((a, b) => ordreExport(a, s) - ordreExport(b, s)) }, 'publication : `choix.pages` = les 3 pages décochées (clés stables)')
    verifier(taille < 8000, `taille de \`choix\` publiée : ${taille} octets (< 8 000)`)
    eg(pub.choix.etapes, ['lire-coefficients', 'modeliser'], 'publication : les deux points restent')
    const d = decoder(pub)
    const cles = d.pages.map(([k]) => k)
    verifier(!cles.includes(`d:${s.A2}`) && !cles.includes('b:pseeddeux') && !cles.includes('x:xseed1:e0-2') && cles.includes(`d:${s.A1}`) && cles.includes('x:xseed1'), `copie publiée sans les annotations décochées (${cles.join(', ')})`)
    verifier((d.blanches[s.A1] ?? []).map((p) => p.id).join() === 'pseedun' && Object.keys(d.ecrans ?? {}).join() === 'x:xseed1', 'copie publiée : feuille 2 et écran figé 2 retirés')
    const nPub = await pdfPublie(page, 'publie-choix.pdf')
    const tPub = textePdf(join(CAPTURES, 'publie-choix.pdf'))
    verifier(nPub === N - 3 && /Ecran fige un/.test(tPub) && !/Ecran fige deux/.test(tPub), `PDF publié : ${N - 3} pages, sans l’écran décoché (${nPub})`)
    execFileSync('pdftoppm', ['-png', '-r', '96', '-f', '1', '-l', '1', join(CAPTURES, 'publie-choix.pdf'), join(CAPTURES, 'pdf-publie-page')])
    // Annotations gardées : jamais modifiées par le choix.
    const garde = await C.lireConserve(page, CLE)
    const gk = (garde?.pages ?? []).map(([k]) => k)
    verifier(gk.includes(`d:${s.A2}`) && gk.includes('b:pseeddeux') && gk.includes('x:xseed1:e0-2') && Object.keys(garde?.ecrans ?? {}).length === 2, 'annotations gardées dans le navigateur : intactes (6 pages, 2 écrans)')
  } catch (e) {
    console.error(e)
    verifier(false, `avec choix : exception ${e.message}`)
    await page.screenshot({ path: join(CAPTURES, 'erreur-choix.png') }).catch(() => {})
  }
  verifier(erreurs.length === 0, `projection : 0 erreur console (${erreurs.slice(0, 3).join(' | ')})`)
  toutesErreurs.push(...erreurs)
  await ctx.close()
  return tables
}

function ordreExport(cle, s) {
  const o = [`d:${s.A1}`, 'b:pseedun', 'b:pseeddeux', `d:${s.E}`, 'x:xseed1', 'x:xseed1:e0-2', `d:${s.A2}`]
  return o.indexOf(cle)
}

// ------------------------------------------------------------------------------------------ 4. tailles d'écran, sombre, deux écrans
async function ecrans(base) {
  console.log('\n== 1 024 × 768, thème sombre ; vue du professeur (deux écrans)')
  for (const [largeur, hauteur, sombre] of [
    [1024, 768, false],
    [1024, 768, true],
    [1280, 720, true],
  ]) {
    const nom = `${largeur} × ${hauteur}${sombre ? ' sombre' : ''}`
    const { ctx, page, erreurs } = await contexte({ largeur, hauteur, sombre, maintenant: APRES })
    try {
      await semer(page, base.s)
      await ouvrirPalette(page)
      await page.locator('.projection-palette--export .choix-pages-bouton').click()
      await page.waitForSelector('.cp-vignette-page .lecture-page', { timeout: 20000 })
      await attendre(page, 1200)
      await mesuresPanneau(page, nom)
      await page.screenshot({ path: join(CAPTURES, `panneau-${largeur}${sombre ? '-sombre' : ''}.png`) })
    } catch (e) {
      console.error(e)
      verifier(false, `${nom} : exception ${e.message}`)
    }
    verifier(erreurs.length === 0, `${nom} : 0 erreur console (${erreurs.slice(0, 3).join(' | ')})`)
    toutesErreurs.push(...erreurs)
    await ctx.close()
  }
  // Vue du professeur (deux écrans) : le choix se fait là.
  const { ctx, page: prof, erreurs } = await contexte({ largeur: 1280, hauteur: 800, maintenant: APRES })
  try {
    await semer(prof, base.s)
    await prof.goto(`${C.BASE}${URL_P}&role=prof`, { waitUntil: 'domcontentloaded' })
    await prof.waitForSelector('.prof-scene .diapo', { timeout: 60000 })
    await attendre(prof, 1500)
    await prof.getByRole('button', { name: /^Télécharger/ }).first().click()
    await prof.waitForSelector('.projection-palette--export .choix-pages-bouton', { timeout: 10000 })
    verifier((await prof.locator('.projection-palette--export .choix-pages-bouton').textContent()).includes(`${base.N} pages sur ${base.N}`), 'vue du professeur : « Choisir les pages… » dans le menu Télécharger')
    await prof.locator('.projection-palette--export .choix-pages-bouton').click()
    await prof.waitForSelector('.cp-panneau', { timeout: 20000 })
    await attendre(prof, 1500)
    verifier((await coches(prof)) === base.N, 'vue du professeur : panneau ouvert, toutes les cases')
    await prof.screenshot({ path: join(CAPTURES, 'vue-professeur-panneau.png') })
  } catch (e) {
    console.error(e)
    verifier(false, `vue du professeur : exception ${e.message}`)
  }
  verifier(erreurs.length === 0, `vue du professeur : 0 erreur console (${erreurs.slice(0, 3).join(' | ')})`)
  toutesErreurs.push(...erreurs)
  await ctx.close()
}

try {
  const base = await parDefaut()
  if (base) {
    console.log('\n== Élève : publication par défaut (sans clé `pages`) → tout')
    const e0 = await eleve(base.tables, 'eleve-defaut')
    verifier(e0.n === base.N && e0.pdf === base.N, `élève, publication sans clé : ${base.N} pages à l’écran et dans son PDF (${e0.n} / ${e0.pdf})`)
    const tables = await avecChoix(base)
    if (tables) {
      console.log('\n== Élève : publication avec des pages décochées')
      const rangA1 = base.diapos.findIndex((d) => d.cle === base.s.A1)
      const e1 = await eleve(tables, 'eleve-choix', { capture: { rang: rangA1, fichier: 'eleve-lecture-seule.png' } })
      verifier(e1.n === base.N - 3, `élève : ${base.N - 3} pages (${e1.n})`)
      verifier(!e1.cles.includes(base.s.A2) && e1.cles.includes(base.s.A1), 'élève : la diapo décochée n’est pas montrée')
      verifier(e1.textes.some((t) => /Ecran fige un/.test(t)) && !e1.textes.some((t) => /Ecran fige deux/.test(t)), 'élève : l’écran du générateur décoché n’est pas montré')
      verifier(e1.pdf === base.N - 3 && /Ecran fige un/.test(e1.textePdf) && !/Ecran fige deux/.test(e1.textePdf), `PDF fabriqué par l’élève : ${base.N - 3} pages, sans les pages décochées (${e1.pdf})`)
      // Ancienne publication (même ligne, `choix` sans `pages`) : tout ce que contient la copie.
      const ancienne = structuredClone(tables)
      const p = ancienne.projection_publications.at(-1)
      p.choix = { etapes: p.choix.etapes, inclure: p.choix.inclure }
      const e2 = await eleve(ancienne, 'eleve-ancienne')
      verifier(e2.n === base.N - 2, `ancienne publication sans clé : tout ce qu’elle contient (${e2.n} = ${base.N} − feuille et écran absents de la copie)`)
      const abime = structuredClone(tables)
      abime.projection_publications.at(-1).choix.pages = { sauf: 'abîmé' }
      const e3 = await eleve(abime, 'eleve-abime')
      verifier(e3.n === base.N - 2, `clé \`pages\` abîmée : lecture tolérante, rien ne casse (${e3.n})`)
    }
    await ecrans(base)
  }
} finally {
  await browser.close()
  srv.close?.()
}
verifier(toutesErreurs.length === 0, `0 erreur console au total (${toutesErreurs.length})`)
process.exit(bilan() ? 1 : 0)
