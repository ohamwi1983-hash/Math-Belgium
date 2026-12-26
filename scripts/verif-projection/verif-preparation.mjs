/*
 * « Ma préparation » (26/12/2026) : préparer une projection À L'AVANCE, pour toutes ses classes de l'année. NON importé par
 * l'application. Usage :
 *   node scripts/verif-projection/verif-preparation.mjs <build de test> <dossier des captures> [dossier des captures du professeur]
 * (build : NODE_ENV=development npx vite build --mode test --outDir <build>)
 * Faux client connecté (`verif-espace/faux-supabase.js`), classes de 4e « 4Gb » et « 4Ge » ; heure figée samedi 26/12/2026 10 h
 * (aucune classe proposée par l'horaire).
 * Couvre : lanceur (vide, prête, case, sombre), mode préparation (bandeau, pas de classe ni de « Nouvelle séance », clé
 * `--preparation` dans le navigateur ET le compte), la 4Gb et la 4Ge voient la préparation, annotation du jour de la 4Ge
 * invisible en 4Gb, écrire dans la préparation pendant le cours de la 4Ge → visible en 4Gb, « J'écris dans » (clavier,
 * radiogroup), annuler ⁄ rétablir par couche, gomme du jour qui n'efface pas la préparation, cacher ⁄ montrer, nouvelle séance
 * qui garde la préparation, boîte de fin (textes), publication = deux couches en une copie FIGÉE, deux fenêtres (légende et
 * « J'écris dans » jamais à l'écran de la classe, cacher suivi), « Faire de ces annotations ma préparation », anciennes
 * annotations « Sans classe » ⁄ classe intactes, visiteur inchangé, 0020 absente → navigateur, 1 280 × 720 sans débordement.
 */
import { mkdir, readFile } from 'node:fs/promises'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { BASE, compteur, ecran, navigateur, serveur } from './commun.mjs'
import { donnees as donneesBase, UID, ECOLE, C4C } from '../verif-espace/donnees.mjs'

const ICI = dirname(fileURLToPath(import.meta.url))
const [, , BUILD, CAPTURES = 'captures-preparation', PROF = null] = process.argv
await mkdir(CAPTURES, { recursive: true })
if (PROF) await mkdir(PROF, { recursive: true })
const { verifier, bilan } = compteur()
const srv = await serveur(BUILD)
const browser = await navigateur()
const FAUX = await readFile(join(ICI, '..', 'verif-espace', 'faux-supabase.js'), 'utf8')

const C4GB = C4C
const C4GE = 'c0000000-0000-4000-8000-0000000004e0'
const MAINTENANT = new Date('2026-12-26T10:00:00+01:00')
const CHAP = '4e/fonction-second-degre'
const CLE_PREP = `${CHAP}--preparation`
const ETAPES = 'sommet-axe'
const URL_PROJ = `/4e/fonction-second-degre/projeter?etapes=${ETAPES}`

function donnees() {
  const d = donneesBase()
  d.tables.classes.find((c) => c.id === C4GB).nom = '4Gb'
  d.tables.classes.push({ id: C4GE, proprietaire: UID, ecole_id: ECOLE, nom: '4Ge', niveau: '4e', cree_le: '2026-09-01T08:00:00+02:00' })
  return d
}

async function contexte({ largeur = 1280, hauteur = 720, sombre = false, dsf = 1, options = {}, tables = null } = {}) {
  const ctx = await browser.newContext({ viewport: { width: largeur, height: hauteur }, colorScheme: sombre ? 'dark' : 'light', locale: 'fr-BE', timezoneId: 'Europe/Brussels', acceptDownloads: true, deviceScaleFactor: dsf })
  const d = donnees()
  if (tables) d.tables = tables
  await ctx.addInitScript(`window.__MB_DONNEES__ = ${JSON.stringify(d)}; window.__MB_OPTIONS__ = ${JSON.stringify(options)};`)
  await ctx.addInitScript(`try { localStorage.setItem('projection:visite', '1'); localStorage.setItem('accueil:visite', '1') } catch {}`)
  await ctx.addInitScript(FAUX)
  const erreurs = []
  ctx.on('page', (page) => {
    page.on('console', (m) => {
      if (m.type() === 'error' && !/favicon|ERR_INVALID_URL|Failed to load resource|fonts\.g|stockage\.faux\.test/.test(m.text())) erreurs.push(m.text())
    })
    page.on('pageerror', (e) => erreurs.push(String(e)))
  })
  const page = await ctx.newPage()
  await page.clock.setFixedTime(MAINTENANT)
  return { ctx, page, erreurs }
}

const base = (page) => page.evaluate(() => window.__MB_FAUX_DB__())
const lignes = async (page) => (await base(page)).projection_annotations ?? []
function lireConserve(page, cle) {
  return page.evaluate(
    (cle) =>
      new Promise((ok) => {
        const r = indexedDB.open('math-belgium-projection', 1)
        r.onupgradeneeded = () => r.result.createObjectStore('annotations')
        r.onsuccess = () => {
          const t = r.result.transaction('annotations', 'readonly').objectStore('annotations').get(cle)
          t.onsuccess = () => ok(t.result ?? null)
          t.onerror = () => ok(null)
        }
        r.onerror = () => ok(null)
      }),
    cle,
  )
}
/** Ids des éléments d'une page gardée. */
const ids = (d, cle) => (new Map(d?.pages ?? []).get(cle) ?? []).map((e) => e.id)
const nbElements = (d) => (d?.pages ?? []).reduce((n, [, l]) => n + l.length, 0)
/** Alpha du calque stylo au point logique (x, y) de la diapo (zone 7 × 7 px réels). */
function encreEn(page, [x, y], sel = '.projection-scene--principale .projection-tableau canvas') {
  return page.evaluate(
    ([x, y, sel]) => {
      let max = 0
      for (const c of document.querySelectorAll(sel)) {
        if (!c.width) continue
        const k = c.width / 1280
        const d = c.getContext('2d').getImageData(Math.max(0, Math.round(x * k) - 3), Math.max(0, Math.round(y * k) - 3), 7, 7).data
        for (let i = 3; i < d.length; i += 4) max = Math.max(max, d[i])
      }
      return max
    },
    [x, y, sel],
  )
}
async function tracer(page, de, a, scene) {
  const [x0, y0] = await ecran(page, de, scene)
  const [x1, y1] = await ecran(page, a, scene)
  await page.mouse.move(x0, y0)
  await page.mouse.down()
  for (let i = 1; i <= 14; i++) await page.mouse.move(x0 + ((x1 - x0) * i) / 14, y0 + ((y1 - y0) * i) / 14)
  await page.mouse.up()
  await page.waitForTimeout(250)
}
async function projeter(page, chemin) {
  await page.goto(`${BASE}${chemin}`, { waitUntil: 'domcontentloaded' })
  await page.waitForSelector('.projection-scene-diapo .diapo', { timeout: 60000 })
  await page.waitForTimeout(1200)
}
async function lanceur(page) {
  await page.goto(`${BASE}/4e/fonction-second-degre#projeter`, { waitUntil: 'domcontentloaded' })
  await page.waitForSelector('button.lanceur-lancer', { timeout: 60000 })
  await page.waitForTimeout(1500)
}
/** Stylo en main, palette ouverte (« J'écris dans » visible). */
async function palette(page, prof = false) {
  if (!(await page.locator('.projection-pastille').count())) await page.keyboard.press('s')
  await page.waitForTimeout(150)
  if (!(await page.locator('.projection-couches').count())) await page.locator(prof ? '.prof-scene-zone .projection-pastille' : '.projection-pastille').first().click()
  await page.waitForSelector('.projection-couches')
}
async function fermerPalette(page) {
  if (await page.locator('.projection-couches').count()) await page.locator('.projection-pastille').first().click()
  await page.waitForTimeout(150)
}
async function ouvrirExport(page) {
  await page.mouse.move(640, 690)
  await page.waitForTimeout(150)
  if (!(await page.locator('.projection-palette--export').count())) await page.getByRole('button', { name: /Télécharger/ }).first().click()
  await page.waitForSelector('.projection-palette--export')
}
async function capture(page, nom, el, dossier = CAPTURES) {
  await page.waitForTimeout(400)
  if (el) await page.locator(el).first().screenshot({ path: join(dossier, `${nom}.png`) })
  else await page.screenshot({ path: join(dossier, `${nom}.png`) })
}
/** Décode une ligne gzip-base64 du faux compte (dans la page : DecompressionStream). */
function decoder(page, ligne) {
  return page.evaluate(async ({ format, donnees }) => {
    if (format === 'json') return JSON.parse(donnees)
    const octets = Uint8Array.from(atob(donnees), (c) => c.charCodeAt(0))
    const flux = new Blob([octets]).stream().pipeThrough(new DecompressionStream('gzip'))
    return JSON.parse(await new Response(flux).text())
  }, ligne)
}
const sansDebordement = (page) => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth && document.documentElement.scrollHeight <= window.innerHeight + 1)
const dansLaFenetre = (page, sel) =>
  page.evaluate((sel) => {
    const r = document.querySelector(sel)?.getBoundingClientRect()
    return !!r && r.left >= 0 && r.top >= 0 && r.right <= window.innerWidth + 0.5 && r.bottom <= window.innerHeight + 0.5
  }, sel)

// Points des traits (coordonnées de la diapo).
const PREP_A = [[200, 300], [700, 320]]
const JOUR_4GE = [[200, 470], [700, 490]]
const PREP_B = [[800, 560], [1150, 580]]
const DIAPO = 'd:sommet-axe:titre'

let tablesFin = null
try {
  // ====================================================== A. lanceur : bloc « Ma préparation » vide ; anciennes annotations semées
  const A = await contexte({ dsf: 2 })
  const p = A.page
  await p.goto(`${BASE}/`, { waitUntil: 'domcontentloaded' })
  const ancienneSans = { v: 1, pages: [['d:sommet-axe:titre', [{ id: 'old-sans', couleur: '#2e7d4f', gomme: false, points: [[100, 650], [300, 660]] }]]], blanches: {}, vues: {}, fond: 'uni', maj: 1 }
  const ancienne4gb = { v: 1, pages: [['d:sommet-axe:titre', [{ id: 'old-4gb', couleur: '#2e7d4f', gomme: false, points: [[900, 650], [1100, 660]] }]]], blanches: {}, vues: {}, fond: 'uni', maj: 1 }
  await p.evaluate(([a, b, cle4gb]) => {
    localStorage.setItem('projection-annotations:4e/fonction-second-degre', JSON.stringify(a))
    localStorage.setItem(`projection-annotations:${cle4gb}`, JSON.stringify(b))
  }, [ancienneSans, ancienne4gb, `${CHAP}@${C4GB}`])
  await lanceur(p)
  verifier((await p.locator('.lanceur-prep-groupe').count()) === 1, 'Lanceur : bloc « Ma préparation » sous « Classe »')
  verifier(/Pas encore de préparation/.test(await p.locator('.lanceur-prep').textContent()), 'Lanceur : état vide qui invite à préparer')
  verifier((await p.locator('.lanceur-prep-afficher').count()) === 0, 'Lanceur (vide) : pas de case « Afficher »')
  verifier((await p.getByRole('heading', { name: 'Ma préparation' }).count()) === 1, 'Lanceur : titre « Ma préparation » (titre de section)')
  await capture(p, 'A-lanceur-vide', '.lanceur-prep-groupe')
  await p.getByRole('checkbox', { name: /Sommet/i }).first().check().catch(() => undefined)

  // ====================================================== B. mode préparation
  // Seulement le point « Sommet » coché (comme les maquettes).
  await p.evaluate(() => {
    for (const k of Object.keys(localStorage)) if (k.startsWith('projection:4e/fonction-second-degre')) localStorage.removeItem(k)
  })
  await p.goto(`${BASE}/4e/fonction-second-degre?etape=${ETAPES}#projeter`, { waitUntil: 'domcontentloaded' })
  await p.waitForSelector('button.lanceur-lancer', { timeout: 60000 })
  await p.waitForTimeout(1200)
  await p.getByRole('button', { name: /Préparer ou modifier à l’avance/ }).click()
  await p.waitForSelector('.projection-scene-diapo .diapo', { timeout: 60000 })
  await p.waitForTimeout(1500)
  const urlPrep = new URL(p.url())
  verifier(urlPrep.searchParams.get('preparation') === '1' && !urlPrep.searchParams.get('classe'), 'Mode préparation : adresse dédiée (&preparation=1), sans classe')
  const bandeau = await p.locator('.projection-bandeau-prep').textContent()
  verifier(/Préparation à l’avance/.test(bandeau) && /4Gb, 4Ge/.test(bandeau), `Bandeau : « vaut pour toutes vos classes de 4e : 4Gb, 4Ge » (${bandeau})`)
  verifier((await p.getByRole('button', { name: 'Terminer la préparation' }).count()) === 1, 'Bandeau : « Terminer la préparation »')
  verifier(/^Préparation · point/.test((await p.locator('.projection-barre-fil, .projection-fil').first().textContent().catch(() => '')) ?? ''), 'Barre : « Préparation · point … »')
  await p.keyboard.press('s')
  await tracer(p, ...PREP_A)
  // Page ajoutée (écran blanc) avec un graphique : `B` puis on y écrit.
  await p.keyboard.press('Escape')
  await p.keyboard.press('b')
  await p.waitForTimeout(500)
  await p.keyboard.press('s')
  await tracer(p, [300, 200], [900, 260])
  await p.keyboard.press('b')
  await p.waitForTimeout(400)
  await p.waitForTimeout(6500)
  const prep1 = await lireConserve(p, CLE_PREP)
  verifier(nbElements(prep1) === 2 && Object.values(prep1?.blanches ?? {}).flat().length === 1, `Préparation gardée sous ${CLE_PREP} (navigateur) : 2 traits, 1 page ajoutée`)
  verifier(!JSON.stringify(prep1).includes('"prep"'), 'Gardée sans marque de couche')
  let rows = await lignes(p)
  const rowPrep = rows.find((r) => r.chapitre === CLE_PREP)
  verifier(!!rowPrep && rowPrep.classe_cle === '' && rowPrep.classe_id === null, 'Compte : ligne « --preparation », classe NULL (aucune migration)')
  const rowSans = rows.find((r) => r.chapitre === CHAP && r.classe_cle === '')
  const sansCompte = rowSans ? await decoder(p, rowSans) : null
  verifier(!rowSans || JSON.stringify(ids(sansCompte, DIAPO)) === '["old-sans"]', 'Mode préparation : rien écrit sous « Sans classe » (seulement l’ancienne annotation, envoyée au compte par le lanceur)')
  await ouvrirExport(p)
  verifier((await p.getByRole('button', { name: 'Nouvelle séance' }).count()) === 0, 'Mode préparation : pas de « Nouvelle séance »')
  verifier((await p.locator('.projection-classe select').count()) === 0, 'Mode préparation : pas de choix de classe')
  await p.keyboard.press('Escape')
  await p.mouse.move(640, 300)
  await p.waitForTimeout(3600)
  verifier(await sansDebordement(p), 'Mode préparation : rien ne déborde à 1 280 × 720')
  if (PROF) await capture(p, '2-mode-preparation', null, PROF)
  await capture(p, 'B-mode-preparation')
  // Terminer : pas de boîte de fin (rien à publier), retour au lanceur.
  await p.mouse.move(640, 30)
  await p.getByRole('button', { name: 'Terminer la préparation' }).click()
  await p.waitForSelector('button.lanceur-lancer', { timeout: 60000 })
  await p.waitForTimeout(1500)
  verifier(/#projeter$/.test(p.url()), 'Terminer la préparation : retour au lanceur du chapitre')
  const bloc = await p.locator('.lanceur-prep').textContent()
  verifier(/Préparation prête pour ce chapitre/.test(bloc) && /1 diapo annotée · 1 page ajoutée · modifiée le 26\/12\/2026/.test(bloc), `Lanceur : « Préparation prête » + résumé (${bloc})`)
  verifier(await p.locator('.lanceur-prep-afficher input').isChecked(), 'Case « Afficher ma préparation pendant le cours » cochée d’office')
  verifier(/toutes vos classes de 4e \(4Gb, 4Ge\)/.test(bloc), 'Lanceur : « Elle vaut pour toutes vos classes de 4e (4Gb, 4Ge) »')

  // ====================================================== C. 4Ge : préparation dessous, annotation du jour par-dessus
  await projeter(p, `${URL_PROJ}&classe=${C4GE}`)
  verifier((await encreEn(p, [450, 310])) > 100, '4Ge : la préparation est affichée')
  await p.keyboard.press('s')
  await tracer(p, ...JOUR_4GE)
  await p.waitForTimeout(6500)
  verifier(JSON.stringify(ids(await lireConserve(p, `${CHAP}@${C4GE}`), DIAPO)).length > 2 && nbElements(await lireConserve(p, `${CHAP}@${C4GE}`)) === 1, '4Ge : 1 trait du jour sous la clé de la 4Ge')
  verifier(nbElements(await lireConserve(p, CLE_PREP)) === 2, '4Ge : la préparation n’a pas changé')
  await palette(p)
  const choix = p.locator('.projection-couches')
  verifier((await choix.getByRole('radiogroup', { name: 'J’écris dans' }).count()) === 1, '« J’écris dans » : radiogroup nommé')
  verifier((await choix.getByRole('radio', { name: '4Ge · aujourd’hui' }).getAttribute('aria-checked')) === 'true', '« 4Ge · aujourd’hui » choisi d’office')
  verifier((await choix.getByRole('switch', { name: 'Afficher ma préparation' }).getAttribute('aria-checked')) === 'true', 'Interrupteur « Afficher ma préparation » : vrai (valeur du lanceur)')
  const legende = await p.locator('.projection-legende-couches').textContent()
  verifier(/Ma préparation/.test(legende) && /4Ge · aujourd’hui/.test(legende), `Légende en haut à droite (${legende})`)
  verifier(await dansLaFenetre(p, '.projection-couches'), '« J’écris dans » : entièrement dans l’écran (1 280 × 720)')
  verifier(await sansDebordement(p), '4Ge : rien ne déborde à 1 280 × 720')
  if (PROF) await capture(p, '3-en-classe-4Ge-palette', null, PROF)
  await capture(p, 'C-classe-4Ge')
  // Clavier : flèche dans le radiogroup → « Ma préparation ».
  await choix.getByRole('radio', { name: '4Ge · aujourd’hui' }).focus()
  await p.keyboard.press('ArrowRight')
  await p.waitForTimeout(200)
  verifier((await choix.getByRole('radio', { name: 'Ma préparation' }).getAttribute('aria-checked')) === 'true', 'Clavier : → choisit « Ma préparation »')
  verifier(await p.evaluate(() => document.activeElement?.getAttribute('data-couche') === 'prep'), 'Clavier : le focus suit le choix')
  await fermerPalette(p)

  // ====================================================== D. écrire dans la préparation pendant le cours de la 4Ge
  await p.keyboard.press('s').catch(() => undefined)
  if (!(await p.locator('.projection-pastille').count())) await p.keyboard.press('s')
  await tracer(p, ...PREP_B)
  await p.waitForTimeout(6500)
  verifier(nbElements(await lireConserve(p, CLE_PREP)) === 3, 'Écrit dans « Ma préparation » en classe : la préparation a 3 traits')
  verifier(nbElements(await lireConserve(p, `${CHAP}@${C4GE}`)) === 1, '… la 4Ge garde son seul trait du jour')
  // Annuler / rétablir par couche (Ctrl+Z en couche « préparation » : seulement la préparation).
  await p.keyboard.press('Control+z')
  await p.waitForTimeout(300)
  verifier((await encreEn(p, [975, 570])) === 0 && (await encreEn(p, [450, 480])) > 100, 'Annuler (préparation) : retire le trait de la préparation, pas celui du jour')
  await p.keyboard.press('Control+y')
  await p.waitForTimeout(300)
  verifier((await encreEn(p, [975, 570])) > 100, 'Rétablir (préparation) : le trait revient')
  await palette(p)
  await p.locator('.projection-couches').getByRole('radio', { name: '4Ge · aujourd’hui' }).click()
  await fermerPalette(p)
  await p.keyboard.press('Control+z')
  await p.waitForTimeout(300)
  verifier((await encreEn(p, [450, 480])) === 0 && (await encreEn(p, [975, 570])) > 100, 'Annuler (jour) : retire le trait du jour, pas celui de la préparation')
  await p.keyboard.press('Control+y')
  await p.waitForTimeout(300)
  verifier((await encreEn(p, [450, 480])) > 100, 'Rétablir (jour) : le trait revient')
  // Gomme du jour sur un trait de la préparation : la préparation reste.
  await palette(p)
  await p.locator('.projection-colonne').getByRole('button', { name: 'Gomme' }).click()
  await fermerPalette(p)
  await tracer(p, [430, 300], [470, 320])
  await tracer(p, [430, 470], [470, 490])
  verifier((await encreEn(p, [450, 310])) > 100, 'Gomme (jour) : le trait de la préparation n’est pas effacé')
  verifier((await encreEn(p, [450, 480])) === 0, 'Gomme (jour) : le trait du jour est effacé à cet endroit')
  await palette(p)
  await p.locator('.projection-colonne').getByRole('button', { name: 'Gomme' }).click()
  await fermerPalette(p)
  await p.waitForTimeout(6500)
  verifier(nbElements(await lireConserve(p, CLE_PREP)) === 3, 'Gomme du jour : la préparation gardée intacte (3 traits)')

  // ====================================================== E. cacher / montrer
  await palette(p)
  await p.locator('.projection-couches').getByRole('switch', { name: 'Afficher ma préparation' }).click()
  await p.waitForTimeout(500)
  verifier((await encreEn(p, [450, 310])) === 0 && (await encreEn(p, [600, 485])) > 100, 'Préparation cachée : seule la couche du jour reste')
  verifier((await p.locator('.projection-couches').getByRole('radio', { name: 'Ma préparation' }).getAttribute('aria-disabled')) === 'true', 'Préparation cachée : « Ma préparation » indisponible dans « J’écris dans »')
  await p.locator('.projection-couches').getByRole('switch', { name: 'Afficher ma préparation' }).click()
  await p.waitForTimeout(500)
  verifier((await encreEn(p, [450, 310])) > 100, 'Préparation montrée de nouveau')
  await fermerPalette(p)
  await p.waitForTimeout(6500)
  verifier(nbElements(await lireConserve(p, CLE_PREP)) === 3, 'Cacher / montrer : la préparation n’a rien perdu')

  // ====================================================== F. 4Gb : préparation (3 traits) sans les annotations de la 4Ge
  await projeter(p, `${URL_PROJ}&classe=${C4GB}`)
  verifier((await encreEn(p, [450, 310])) > 100, '4Gb : la préparation est affichée')
  verifier((await encreEn(p, [975, 570])) > 100, '4Gb : le trait écrit dans la préparation pendant le cours de la 4Ge est visible')
  verifier((await encreEn(p, [650, 485])) === 0, '4Gb : l’annotation du jour de la 4Ge est invisible')
  verifier((await encreEn(p, [1000, 655])) > 100, '4Gb : ses propres annotations d’avant sont là')
  await p.mouse.move(640, 300)
  await p.waitForTimeout(3600)
  if (PROF) await capture(p, '4-meme-diapo-4Gb', null, PROF)
  await capture(p, 'F-4Gb')

  // ====================================================== G. 4Ge : nouvelle séance (préparation gardée) puis fin du cours et publication
  await projeter(p, `${URL_PROJ}&classe=${C4GE}`)
  await ouvrirExport(p)
  await p.getByRole('button', { name: 'Nouvelle séance' }).click()
  verifier(/Votre préparation reste/.test(await p.locator('.export-confirmer').textContent()), '« Nouvelle séance ? » dit « Votre préparation reste »')
  await p.getByRole('button', { name: 'Tout effacer' }).click()
  await p.waitForTimeout(6500)
  verifier((await lireConserve(p, `${CHAP}@${C4GE}`)) === null, 'Nouvelle séance : 4Ge effacée')
  verifier(nbElements(await lireConserve(p, CLE_PREP)) === 3, 'Nouvelle séance : la préparation n’est jamais effacée')
  verifier((await encreEn(p, [450, 310])) > 100, 'Nouvelle séance : la préparation reste affichée')
  await p.keyboard.press('Escape')
  await p.keyboard.press('s').catch(() => undefined)
  if (!(await p.locator('.projection-pastille').count())) await p.keyboard.press('s')
  await tracer(p, ...JOUR_4GE)
  await p.waitForTimeout(800)
  await p.mouse.move(640, 690)
  await p.getByRole('button', { name: 'Quitter la projection' }).click()
  await p.waitForSelector('.projection-dialogue, .mv-dialogue')
  const fin = await p.locator('.projection-fin-prep').textContent()
  verifier(/gardées pour la 4Ge seulement/.test(fin), `Fin du cours : « Les annotations d’aujourd’hui sont gardées pour la 4Ge seulement » (${fin})`)
  verifier(/Votre préparation n’a pas changé : la 4Gb la retrouvera telle quelle\./.test(fin), 'Fin du cours : « Votre préparation n’a pas changé : la 4Gb la retrouvera telle quelle. » (maquette 4)')
  verifier(/votre préparation et les annotations du jour, en un seul PDF/.test(await p.locator('.projection-publier').textContent()), '« Publier sur la page de la 4Ge ? » : préparation + annotations du jour en un seul PDF')
  if (PROF) await capture(p, '5-boite-de-fin', null, PROF)
  await capture(p, 'G-fin')
  await p.getByRole('button', { name: 'Oui, publier' }).click()
  await p.waitForSelector('.projection-publier-etat', { timeout: 120000 })
  await p.waitForFunction(() => !/Préparation du PDF|PDF : diapo|Envoi/.test(document.querySelector('.projection-publier-etat')?.textContent ?? ''), null, { timeout: 120000 })
  const pubs = (await base(p)).projection_publications ?? []
  const pub = pubs.find((x) => x.classe_id === C4GE)
  verifier(!!pub && !!pub.pdf_chemin, 'Publication de la 4Ge, avec son PDF')
  const copie = pub ? await decoder(p, pub) : null
  const elementsCopie = (copie?.pages ?? []).flatMap(([, l]) => l)
  verifier(elementsCopie.some((e) => e.prep === true) && elementsCopie.some((e) => !e.prep), 'Publication : les DEUX couches (préparation dessous + jour) dans la copie')
  verifier(Object.values(copie?.blanches ?? {}).flat().length === 1, 'Publication : la page ajoutée de la préparation est publiée')
  const empreintePub = pub?.donnees
  await p.locator('.projection-dialogue, .mv-dialogue').getByRole('button', { name: /Quitter la projection|Quitter sans télécharger/ }).first().click()
  await p.waitForSelector('button.lanceur-lancer', { timeout: 60000 })

  // ====================================================== H. copie figée : une retouche de la préparation ne change pas la séance publiée
  await projeter(p, `${URL_PROJ}&preparation=1`)
  await p.keyboard.press('s')
  await tracer(p, [200, 640], [600, 650])
  await p.waitForTimeout(6500)
  verifier(nbElements(await lireConserve(p, CLE_PREP)) === 4, 'Mode préparation repris : la préparation a 4 traits')
  verifier(((await base(p)).projection_publications ?? []).find((x) => x.classe_id === C4GE)?.donnees === empreintePub, 'Copie publiée FIGÉE : inchangée après la retouche de la préparation')

  // ====================================================== I. deux fenêtres : vue du professeur + écran de la classe
  const prof = p
  await projeter(prof, `${URL_PROJ}&classe=${C4GB}&role=prof`)
  const classe = await A.ctx.newPage()
  await classe.clock.setFixedTime(MAINTENANT)
  await projeter(classe, `${URL_PROJ}&classe=${C4GB}&role=diapos`)
  await classe.keyboard.press('Escape')
  await classe.waitForTimeout(800)
  verifier((await encreEn(classe, [450, 310])) > 100, 'Écran de la classe : la préparation est affichée')
  verifier((await classe.locator('.projection-legende-couches, .projection-couches').count()) === 0, 'Écran de la classe : jamais la légende ni « J’écris dans »')
  verifier((await prof.locator('.prof-scene-zone .projection-legende-couches').count()) === 1, 'Vue du professeur : la légende')
  await palette(prof, true)
  verifier(await dansLaFenetre(prof, '.projection-couches'), 'Vue du professeur : « J’écris dans » dans l’écran')
  verifier(await sansDebordement(prof), 'Vue du professeur : rien ne déborde')
  await prof.locator('.projection-couches').getByRole('switch', { name: 'Afficher ma préparation' }).click()
  await classe.waitForTimeout(900)
  verifier((await encreEn(classe, [450, 310])) === 0, 'Deux fenêtres : cacher la préparation la cache aussi sur l’écran de la classe')
  await prof.locator('.projection-couches').getByRole('switch', { name: 'Afficher ma préparation' }).click()
  await classe.waitForTimeout(900)
  verifier((await encreEn(classe, [450, 310])) > 100, 'Deux fenêtres : la montrer la remontre')
  await classe.close()
  await prof.waitForTimeout(6500)
  verifier(nbElements(await lireConserve(prof, CLE_PREP)) === 4, 'Deux fenêtres : la préparation intacte')

  // ====================================================== J. « Faire de ces annotations ma préparation »
  await lanceur(p)
  await p.locator('.lanceur-classe select').selectOption(C4GE)
  await p.waitForTimeout(1200)
  const copier = p.getByRole('button', { name: 'Faire des annotations de la 4Ge ma préparation' })
  verifier((await copier.count()) === 1, 'Lanceur, 4Ge annotée : « Faire des annotations de la 4Ge ma préparation »')
  await copier.click()
  verifier(/Remplacer votre préparation actuelle \?/.test(await p.locator('.lanceur-prep-confirmer').textContent()), 'Confirmation DANS la page : « Remplacer votre préparation actuelle ? »')
  if (PROF) await capture(p, '6-copier-confirmer', '.lanceur-prep-groupe', PROF)
  await p.getByRole('button', { name: 'Remplacer' }).click()
  await p.waitForTimeout(800)
  const prepCopie = await lireConserve(p, CLE_PREP)
  const jour4ge = await lireConserve(p, `${CHAP}@${C4GE}`)
  verifier(JSON.stringify(prepCopie?.pages) === JSON.stringify(jour4ge?.pages), 'Copie : la préparation = les annotations de la 4Ge')
  verifier(nbElements(jour4ge) >= 1, 'Copie : la 4Ge garde les siennes')
  // La 4Ge ne voit pas tout deux fois (jumeaux) : un seul trait à l'endroit du trait du jour, encre non doublée.
  await projeter(p, `${URL_PROJ}&classe=${C4GE}`)
  verifier((await encreEn(p, [450, 480])) > 100, '4Ge après la copie : le trait est là (une seule fois)')
  verifier((await encreEn(p, [450, 310])) === 0, '4Ge après la copie : l’ancienne préparation est remplacée')

  // ====================================================== K. anciennes annotations intactes ; lanceur sombre
  const sans = JSON.parse((await p.evaluate(() => localStorage.getItem('projection-annotations:4e/fonction-second-degre'))) ?? 'null')
  verifier(JSON.stringify(sans) === JSON.stringify(ancienneSans), 'Annotations « Sans classe » d’avant : intactes, à l’identique')
  const l4gb = await lireConserve(p, `${CHAP}@${C4GB}`)
  verifier(ids(l4gb, DIAPO).includes('old-4gb'), 'Annotations de la 4Gb d’avant : intactes')
  verifier(A.erreurs.length === 0, `Aucune erreur dans la console (${A.erreurs.slice(0, 3).join(' | ')})`)
  tablesFin = await base(p)
  await A.ctx.close()

  for (const sombre of [false, true]) {
    const L = await contexte({ sombre, dsf: 2, tables: tablesFin })
    await lanceur(L.page)
    await L.page.waitForTimeout(1500)
    verifier(/Préparation prête/.test(await L.page.locator('.lanceur-prep').textContent()), `Autre navigateur (${sombre ? 'sombre' : 'clair'}) : la préparation est retrouvée depuis le compte`)
    if (PROF) await capture(L.page, sombre ? '1-lanceur-sombre' : '1-lanceur', '.lanceur-prep-groupe', PROF)
    await capture(L.page, sombre ? 'K-lanceur-sombre' : 'K-lanceur', '.lanceur-prep-groupe')
    // Téléphone : le bloc tient dans la largeur.
    await L.page.setViewportSize({ width: 390, height: 844 })
    await L.page.waitForTimeout(400)
    verifier(await L.page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `Lanceur à 390 px (${sombre ? 'sombre' : 'clair'}) : aucun défilement horizontal`)
    verifier(L.erreurs.length === 0, `Lanceur ${sombre ? 'sombre' : 'clair'} : aucune erreur (${L.erreurs.slice(0, 2).join(' | ')})`)
    await L.ctx.close()
  }

  // ====================================================== L. visiteur : rien ne change
  const V = await contexte({ options: { anonyme: true } })
  await V.page.goto(`${BASE}/4e/fonction-second-degre#projeter`, { waitUntil: 'domcontentloaded' })
  await V.page.waitForSelector('.projection-garde', { timeout: 60000 })
  verifier((await V.page.locator('.lanceur-prep-groupe').count()) === 0, 'Visiteur : pas de bloc « Ma préparation » (la garde d’avant)')
  await V.ctx.close()

  // ====================================================== M. 0020 absente : la préparation reste dans le navigateur
  const N = await contexte({ options: { sans0020: true } })
  await projeter(N.page, `${URL_PROJ}&preparation=1`)
  await N.page.keyboard.press('s')
  await tracer(N.page, ...PREP_A)
  await N.page.waitForTimeout(1500)
  verifier(nbElements(await lireConserve(N.page, CLE_PREP)) === 1, '0020 absente : la préparation est gardée dans le navigateur')
  await ouvrirExport(N.page)
  verifier(/Gardées dans ce navigateur/.test(await N.page.locator('.projection-compte').textContent()), '0020 absente : indicateur « Gardées dans ce navigateur »')
  await projeter(N.page, `${URL_PROJ}&classe=${C4GE}`)
  verifier((await encreEn(N.page, [450, 310])) > 100, '0020 absente : la préparation s’affiche en classe')
  verifier(N.erreurs.length === 0, `0020 absente : aucune erreur (${N.erreurs.slice(0, 2).join(' | ')})`)
  await N.ctx.close()
} catch (e) {
  console.error(e)
  verifier(false, `Exception : ${e?.message ?? e}`)
} finally {
  await browser.close()
  srv.close?.()
}
process.exit(bilan() ? 1 : 0)
