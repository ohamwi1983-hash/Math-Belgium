/*
 * Annotations de projection PAR CLASSE, gardées dans le compte, cours projetés publiés sur la page de classe et séances
 * de l'année (09/12/2026, migration 0020). NON importé par l'application.
 * Usage : node scripts/verif-projection/verif-annotations-classe.mjs <build de test> <dossier des captures>
 * (build : NODE_ENV=development npx vite build --config vite.config.verif.ts --mode test --outDir <build>)
 * Heure figée : mercredi 9/12/2026, 8 h 40 (Bruxelles) — la 4e C a cours (mercredi H1) : c'est la classe proposée.
 */
import { mkdir, readFile } from 'node:fs/promises'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { BASE, compteur, ecran, navigateur, serveur } from './commun.mjs'
import { donnees as donneesBase, UID, ECOLE, C4C } from '../verif-espace/donnees.mjs'

const ICI = dirname(fileURLToPath(import.meta.url))
const [, , BUILD, CAPTURES = 'captures-annotations-classe'] = process.argv
await mkdir(CAPTURES, { recursive: true })
const { verifier, bilan } = compteur()
const srv = await serveur(BUILD)
const browser = await navigateur()
const FAUX = await readFile(join(ICI, '..', 'verif-espace', 'faux-supabase.js'), 'utf8')

const C4D = 'c0000000-0000-4000-8000-0000000004d0'
const CODE_4C = 'H7P2QR'
const MAINTENANT = new Date('2026-12-09T08:40:00+01:00')
const CHAP = '4e/fonction-second-degre'
const URL_PROJ = '/4e/fonction-second-degre/projeter?etapes=etudier'

function donnees() {
  const d = donneesBase()
  d.tables.classes.push({ id: C4D, proprietaire: UID, ecole_id: ECOLE, nom: '4e D', niveau: '4e', cree_le: '2026-09-01T08:00:00+02:00' })
  d.tables.pages_classe.push({ classe_id: C4C, proprietaire: UID, code: CODE_4C, code_cree_le: '2026-09-01T08:00:00+02:00', publier_interros: true, publier_devoirs: true, publier_matiere: true, publier_heure: true, publier_nom: false, contenu: {}, publie_le: null })
  // Une année de séances pour la 4e C (≈ 40), sur trois chapitres, jusqu'à aujourd'hui (le dernier jour : ce chapitre).
  const plan = [
    ['caracteristiques-fonctions-reference', ['lire', 'algebrique', 'transformer']],
    ['equations-inequations-second-degre', ['sans-discriminant', 'formule-discriminant', 'somme-produit', 'factoriser-ecrire', 'parametre-bicarree', 'etudier-signe', 'inequation-second-degre', 'signe-produit', 'simplifier']],
    ['fonction-second-degre', ['etudier', 'transformer', 'utiliser']],
  ]
  const jours = []
  for (let t = Date.UTC(2026, 8, 7); t <= Date.UTC(2026, 11, 9); t += 86400000) {
    const j = new Date(t).getUTCDay()
    if (j === 1 || j === 3 || j === 4) jours.push(new Date(t).toISOString().slice(0, 10))
  }
  const choisis = jours.filter((_, i) => i % 1 === 0).slice(-40)
  choisis.forEach((date, i) => {
    const bloc = plan[Math.min(2, Math.floor((i * 3) / choisis.length))]
    d.tables.seances.push({
      id: `b0000000-0000-4000-8000-4c${String(i).padStart(10, '0')}`,
      proprietaire: UID,
      classe_id: C4C,
      date_seance: date,
      heure_debut: '08:25',
      heure_fin: '09:15',
      numero_heure: 1,
      numero_heure_fin: null,
      niveau: '4e',
      chapitre: bloc[0],
      parties: [bloc[1][i % bloc[1].length]],
      generateurs: [],
      devoir: '',
      remarque: 'note privée',
      devoir_pour: null,
      devoir_generateurs: [],
      objectif: '',
      competences: [],
      evaluation_type: null,
      evaluation_parties: [],
      evaluation_evenement: null,
      evaluation_generateurs: [],
      evaluation_competences: [],
      cree_le: `${date}T12:00:00+01:00`,
      modifie_le: `${date}T12:00:00+01:00`,
    })
  })
  return d
}

/** Contexte : professeur connecté (faux client) ou élève sans compte, heure figée, base reprise d'un autre contexte au besoin. */
async function contexte({ largeur = 1280, hauteur = 720, sombre = false, dsf = 1, anonyme = false, tables = null, code = null, toucher = false } = {}) {
  const ctx = await browser.newContext({ viewport: { width: largeur, height: hauteur }, colorScheme: sombre ? 'dark' : 'light', locale: 'fr-BE', timezoneId: 'Europe/Brussels', acceptDownloads: true, deviceScaleFactor: dsf, hasTouch: toucher })
  const d = donnees()
  if (tables) d.tables = tables
  await ctx.addInitScript(`window.__MB_DONNEES__ = ${JSON.stringify(d)}; window.__MB_OPTIONS__ = ${JSON.stringify(anonyme ? { anonyme: true } : {})};${code ? ` try { localStorage.setItem('classe:code', ${JSON.stringify(code)}) } catch {}` : ''}`)
  // Visite de la projection (12/12/2026, après cette suite) : déjà vue, comme `commun.mjs` — sinon ses bulles couvrent la barre.
  await ctx.addInitScript(`try { localStorage.setItem('projection:visite', '1') } catch {}`)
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
const lignes = async (page, table) => (await base(page))[table] ?? []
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
const traits = (d) => (d?.pages ?? []).reduce((n, [, l]) => n + l.length, 0)
/** Pixels encrés des calques d'annotation de la scène (stylo + fluo). */
function encre(page, sel = '.projection-scene--principale .projection-tableau canvas') {
  return page.evaluate((sel) => {
    let n = 0
    for (const c of document.querySelectorAll(sel)) {
      if (!c.width || !c.height) continue
      const x = c.getContext('2d')
      const d = x.getImageData(0, 0, c.width, c.height).data
      for (let i = 3; i < d.length; i += 16) if (d[i] > 0) n++
    }
    return n
  }, sel)
}
async function tracer(page, de, a, scene) {
  const [x0, y0] = await ecran(page, de, scene)
  const [x1, y1] = await ecran(page, a, scene)
  await page.mouse.move(x0, y0)
  await page.mouse.down()
  for (let i = 1; i <= 14; i++) await page.mouse.move(x0 + ((x1 - x0) * i) / 14, y0 + ((y1 - y0) * i) / 14 + Math.sin(i) * 12)
  await page.mouse.up()
  await page.waitForTimeout(250)
}
async function projeter(page, chemin, sel = '.projection-scene-diapo .diapo') {
  await page.goto(`${BASE}${chemin}`, { waitUntil: 'domcontentloaded' })
  await page.waitForSelector(sel, { timeout: 60000 })
  await page.waitForTimeout(900)
}
async function ouvrirPalette(page) {
  await page.mouse.move(640, 690)
  await page.waitForTimeout(150)
  if (!(await page.locator('.projection-palette--export').count())) await page.getByRole('button', { name: /Télécharger/ }).first().click()
  await page.waitForSelector('.projection-palette--export')
}
async function capture(page, nom, el) {
  await page.waitForTimeout(400)
  if (el) await page.locator(el).first().screenshot({ path: join(CAPTURES, `${nom}.png`) })
  else await page.screenshot({ path: join(CAPTURES, `${nom}.png`) })
}
const cle = (classe) => (classe ? `${CHAP}@${classe}` : CHAP)
/** Séances de la 4e C publiées : celles de l'année (depuis la rentrée) avec de la matière, jusqu'à aujourd'hui. */
const N_SEANCES = donnees().tables.seances.filter((s) => s.classe_id === C4C && (s.parties.length || s.generateurs.length) && s.date_seance >= '2026-08-24' && s.date_seance <= '2026-12-09').length

let publication = null
let tablesApres = null
try {
  // ====================================================== A. lanceur : la classe de l'heure proposée
  const A = await contexte({ dsf: 2 })
  const prof = A.page
  // Annotations « Sans classe » d'avant (ancienne conservation) : relues à l'identique, jamais mélangées aux classes.
  await prof.goto(`${BASE}/`, { waitUntil: 'domcontentloaded' })
  const ancienne = { v: 1, pages: [['d:etudier:titre', [{ id: 'old', couleur: '#b23a3a', gomme: false, points: [[100, 100], [300, 140], [500, 120]] }]]], blanches: {}, vues: {}, fond: 'uni', maj: 1 }
  await prof.evaluate((v) => localStorage.setItem('projection-annotations:4e/fonction-second-degre', JSON.stringify(v)), ancienne)
  await prof.goto(`${BASE}/4e/fonction-second-degre#projeter`, { waitUntil: 'domcontentloaded' })
  await prof.waitForSelector('.lanceur-classe select', { timeout: 40000 })
  await prof.waitForTimeout(900)
  verifier((await prof.locator('.lanceur-classe select').inputValue()) === C4C, 'Lanceur : 4e C (classe de l’heure en cours) proposée d’office')
  const options = await prof.locator('.lanceur-classe option').allTextContents()
  verifier(JSON.stringify(options) === JSON.stringify(['Sans classe', '4e C', '4e D']), `Lanceur : « Sans classe » + classes de l’année seulement (${options.join(', ')})`)
  await prof.getByRole('checkbox', { name: /Étudier|étudier/i }).first().check().catch(() => undefined)
  await capture(prof, '1-lanceur-classe', '.lanceur')
  await prof.locator('.lanceur-classe select').selectOption('')
  await prof.waitForTimeout(500)
  verifier(/1 diapo annotée/.test(await prof.locator('.lanceur-annotations').textContent().catch(() => '')), 'Lanceur, « Sans classe » : l’ancienne conservation est reconnue')
  await prof.locator('.lanceur-classe select').selectOption(C4C)
  await prof.waitForTimeout(500)
  verifier((await prof.locator('.lanceur-annotations').count()) === 0, 'Lanceur, 4e C : rien de gardé (pas mélangé avec « Sans classe »)')

  // ====================================================== B. projection 4e C : écrire, gardé localement ET dans le compte
  await projeter(prof, `${URL_PROJ}&classe=${C4C}`)
  await prof.keyboard.press('s')
  await tracer(prof, [200, 400], [700, 430])
  await prof.waitForTimeout(6500)
  const l4c = await lireConserve(prof, cle(C4C))
  verifier(traits(l4c) === 1, `4e C : 1 trait gardé dans le navigateur sous ${cle(C4C)}`)
  let rows = await lignes(prof, 'projection_annotations')
  const row4c = rows.find((r) => r.chapitre === CHAP && r.classe_cle === C4C)
  verifier(!!row4c && row4c.format === 'gzip-base64' && row4c.taille > 0, 'Compte : ligne 4e C envoyée (compressée) ≈ 5 s après le dernier trait')
  const sans = JSON.parse((await prof.evaluate(() => localStorage.getItem('projection-annotations:4e/fonction-second-degre'))) ?? 'null')
  verifier(JSON.stringify(sans) === JSON.stringify(ancienne), 'Ancienne conservation « Sans classe » inchangée, à l’identique')
  const encre4c = await encre(prof)
  verifier(encre4c > 50, '4e C : le trait est à l’écran')
  await ouvrirPalette(prof)
  verifier(/gardées dans votre compte ✓/.test(await prof.locator('.projection-compte').textContent()), 'Indicateur : « Annotations gardées dans votre compte ✓ »')
  verifier((await prof.locator('.projection-classe select').inputValue()) === C4C, 'Palette : classe 4e C affichée')
  await capture(prof, '2-indicateur-palette', '.projection-palette--export')
  await capture(prof, '3-projection-4C')

  // ====================================================== C. changer de classe : 4e D, annotations distinctes
  await prof.locator('.projection-classe select').selectOption(C4D)
  await prof.waitForTimeout(900)
  verifier((await encre(prof)) === 0, '4e D : diapo vierge (les annotations de la 4e C ne la suivent pas)')
  verifier(new URL(prof.url()).searchParams.get('classe') === C4D, 'Adresse : classe=4e D (rechargement, fenêtre des diapos)')
  await prof.keyboard.press('Escape')
  await prof.keyboard.press('s').catch(() => undefined)
  await tracer(prof, [300, 250], [900, 260])
  await tracer(prof, [300, 320], [900, 330])
  await prof.waitForTimeout(6500)
  verifier(traits(await lireConserve(prof, cle(C4D))) === 2, '4e D : 2 traits gardés sous sa clé')
  verifier(traits(await lireConserve(prof, cle(C4C))) === 1, '4e C : toujours 1 trait')
  rows = await lignes(prof, 'projection_annotations')
  verifier(rows.filter((r) => r.chapitre === CHAP && [C4C, C4D].includes(r.classe_cle)).length === 2, 'Compte : une ligne par classe (4e C, 4e D)')
  verifier(rows.some((r) => r.chapitre === CHAP && r.classe_cle === ''), 'Compte : les annotations « Sans classe » d’avant y sont aussi (envoyées au premier lancement)')
  await capture(prof, '4-projection-4D')
  // Rechargement : la 4e D revient (classe gardée dans l'adresse).
  await prof.reload({ waitUntil: 'domcontentloaded' })
  await prof.waitForSelector('.projection-scene-diapo .diapo', { timeout: 60000 })
  await prof.waitForTimeout(1500)
  const encre4d = await encre(prof)
  verifier(encre4d > encre4c, 'Rechargement : les annotations de la 4e D reviennent')
  // Nouvelle séance : seulement la 4e D.
  await ouvrirPalette(prof)
  await prof.getByRole('button', { name: 'Nouvelle séance' }).click()
  verifier(/pour la 4e D/.test(await prof.locator('.export-confirmer').textContent()), '« Nouvelle séance ? » dit « pour la 4e D (les autres classes ne changent pas) »')
  await prof.getByRole('button', { name: 'Tout effacer' }).click()
  await prof.waitForTimeout(6500)
  verifier((await lireConserve(prof, cle(C4D))) === null, 'Nouvelle séance : 4e D effacée')
  verifier(traits(await lireConserve(prof, cle(C4C))) === 1, 'Nouvelle séance : 4e C intacte')
  // Retour en 4e C et export PDF annoté de la classe choisie.
  await ouvrirPalette(prof)
  await prof.locator('.projection-classe select').selectOption(C4C)
  await prof.waitForTimeout(1200)
  verifier((await encre(prof)) > 50, 'Retour en 4e C : son trait revient')
  await ouvrirPalette(prof)
  const [telech] = await Promise.all([prof.waitForEvent('download', { timeout: 90000 }), prof.getByRole('button', { name: 'PDF annoté', exact: true }).click()])
  const chemin = await telech.path()
  const pdf = await readFile(chemin)
  verifier(pdf.subarray(0, 4).toString() === '%PDF' && pdf.length > 20000, `Export PDF annoté de la 4e C (${Math.round(pdf.length / 1024)} Ko)`)

  // ====================================================== D. « autre navigateur » : contexte vierge connecté
  const tables1 = await base(prof)
  const B = await contexte({ tables: tables1 })
  await B.page.goto(`${BASE}/4e/fonction-second-degre#projeter`, { waitUntil: 'domcontentloaded' })
  await B.page.waitForSelector('.lanceur-classe select', { timeout: 40000 })
  await B.page.waitForTimeout(1500)
  verifier(/1 diapo annotée/.test(await B.page.locator('.lanceur-annotations').textContent().catch(() => '')), 'Autre navigateur, lanceur : les annotations de la 4e C sont retrouvées (compte)')
  await projeter(B.page, `${URL_PROJ}&classe=${C4C}`)
  await B.page.waitForTimeout(1500)
  verifier((await encre(B.page)) > 50, 'Autre navigateur : le trait de la 4e C est à l’écran')
  verifier(traits(await lireConserve(B.page, cle(C4C))) === 1, 'Autre navigateur : copie gardée dans ce navigateur aussi')

  // ====================================================== E. hors ligne puis retour ; conflit entre deux navigateurs
  await B.page.evaluate(() => localStorage.setItem('faux-supabase:panne-annotations', 'hors-ligne'))
  await B.page.keyboard.press('s')
  await tracer(B.page, [200, 560], [800, 580])
  await B.page.waitForTimeout(6500)
  await ouvrirPalette(B.page)
  verifier(/En attente de connexion/.test(await B.page.locator('.projection-compte').textContent()), 'Hors ligne : « En attente de connexion : gardées dans ce navigateur »')
  verifier(traits(await lireConserve(B.page, cle(C4C))) === 2, 'Hors ligne : rien perdu dans le navigateur (2 traits)')
  await capture(B.page, '5-hors-ligne', '.projection-palette--export')
  // Pendant ce temps, l'autre navigateur (A) écrit aussi pour la 4e C et l'envoie.
  await prof.keyboard.press('Escape')
  await prof.keyboard.press('s').catch(() => undefined)
  await tracer(prof, [150, 150], [600, 180])
  await tracer(prof, [150, 200], [600, 230])
  await prof.waitForTimeout(6500)
  const versionA = (await lignes(prof, 'projection_annotations')).find((r) => r.chapitre === CHAP && r.classe_cle === C4C)?.version
  verifier(versionA >= 2, `Navigateur A : version ${versionA} envoyée`)
  // B revient en ligne avec la base du « serveur » à jour (celle de A) : rechargement → conflit proposé. (L'envoi de sortie
  // de B part avec la version qu'il connaît : refusé par le vrai serveur ; le faux, propre à l'onglet, est remplacé ensuite.)
  const tablesA = await base(prof)
  await B.page.evaluate((t) => {
    localStorage.removeItem('faux-supabase:panne-annotations')
    localStorage.setItem('faux-supabase:db-suivante', JSON.stringify(t))
  }, tablesA)
  await B.page.reload({ waitUntil: 'domcontentloaded' })
  await B.page.waitForSelector('.projection-conflit', { timeout: 30000 })
  const texteConflit = await B.page.locator('.projection-conflit').textContent()
  verifier(/Une autre version de vos annotations existe/.test(texteConflit), 'Conflit : « Une autre version de vos annotations existe (modifiée le … ) »')
  verifier((await B.page.locator('.projection-conflit button').allTextContents()).join('|') === 'Garder celle-ci|Reprendre l’autre', 'Conflit : « Garder celle-ci » / « Reprendre l’autre »')
  await capture(B.page, '6-conflit')
  const avant = await encre(B.page)
  await B.page.getByRole('button', { name: 'Reprendre l’autre' }).click()
  await B.page.waitForTimeout(1200)
  verifier((await B.page.locator('.projection-conflit').count()) === 0, 'Conflit : boîte fermée après le choix')
  verifier((await encre(B.page)) !== avant, 'Reprendre l’autre : l’autre version est affichée')
  await B.page.waitForTimeout(6500)
  const finale = (await lignes(B.page, 'projection_annotations')).find((r) => r.chapitre === CHAP && r.classe_cle === C4C)
  verifier(finale && finale.version > versionA, 'Reprendre l’autre : la version choisie repart vers le compte')
  verifier(B.erreurs.length === 0, `Navigateur B : 0 erreur console (${B.erreurs.slice(0, 2).join(' | ')})`)
  await B.ctx.close()

  // ====================================================== F. deux écrans : la fenêtre de la classe suit la classe choisie
  const D2 = await contexte({})
  const vueProf = D2.page
  await projeter(vueProf, `${URL_PROJ}&classe=${C4C}&role=prof`, '.prof-scene .diapo')
  const fen = await D2.ctx.newPage()
  await fen.clock.setFixedTime(MAINTENANT)
  await fen.goto(`${BASE}${URL_PROJ}&classe=${C4C}&role=diapos`, { waitUntil: 'domcontentloaded' })
  await fen.waitForSelector('.projection-scene-diapo .diapo', { timeout: 60000 })
  await fen.getByRole('button', { name: 'Continuer sans' }).click()
  await fen.waitForTimeout(1500)
  verifier(/4e C/.test(await vueProf.locator('.prof-surtitre').textContent()), 'Deux écrans : « · 4e C » dans la vue du professeur')
  verifier((await fen.locator('.projection-classe, .projection-compte').count()) === 0, 'Deux écrans : ni classe ni indicateur sur l’écran de la classe')
  await vueProf.locator('.prof-stylo').getByRole('button', { name: /Stylo/ }).click()
  await tracer(vueProf, [200, 300], [800, 320], '.prof-scene')
  await fen.waitForTimeout(800)
  const encreFen4c = await encre(fen)
  verifier(encreFen4c > 50, 'Deux écrans : le trait de la 4e C arrive au tableau')
  // Hors ligne puis retour du réseau (événement `online`) : envoyé sans rien faire.
  await vueProf.evaluate(() => localStorage.setItem('faux-supabase:panne-annotations', 'hors-ligne'))
  await tracer(vueProf, [200, 380], [800, 400], '.prof-scene')
  await vueProf.waitForTimeout(6500)
  verifier(/En attente de connexion/.test(await vueProf.locator('.prof-compte').textContent()), 'Hors ligne (vue du professeur) : « En attente de connexion »')
  verifier(!(await lignes(vueProf, 'projection_annotations')).some((r) => r.classe_cle === C4C), 'Hors ligne : rien n’est parti')
  await vueProf.evaluate(() => {
    localStorage.removeItem('faux-supabase:panne-annotations')
    window.dispatchEvent(new Event('online'))
  })
  await vueProf.waitForTimeout(2500)
  verifier((await lignes(vueProf, 'projection_annotations')).some((r) => r.classe_cle === C4C), 'Retour du réseau : les annotations partent au compte')
  verifier(/gardées dans votre compte ✓/.test(await vueProf.locator('.prof-compte').textContent()), 'Retour du réseau : « Annotations gardées dans votre compte ✓ »')
  verifier(!(await fen.evaluate(() => window.__MB_JOURNAL__)).some((j) => j.table === 'projection_annotations'), 'Fenêtre de la classe : aucune requête vers le compte')
  await vueProf.getByRole('button', { name: /^Télécharger/ }).click()
  await vueProf.locator('.prof-export .projection-classe select').selectOption(C4D)
  await fen.waitForTimeout(1500)
  verifier((await encre(fen)) < encreFen4c, 'Deux écrans : la fenêtre de la classe passe aux annotations de la 4e D')
  verifier(new URL(fen.url()).searchParams.get('classe') === C4D, 'Deux écrans : adresse de la fenêtre de la classe = 4e D')
  await vueProf.waitForTimeout(800)
  verifier(D2.erreurs.length === 0, `Deux écrans : 0 erreur console (${D2.erreurs.slice(0, 2).join(' | ')})`)
  await D2.ctx.close()

  // ====================================================== G. publier en quittant (4e C), boîte de fin unique
  await prof.keyboard.press('Escape')
  await prof.waitForTimeout(300)
  await prof.mouse.move(640, 690)
  await prof.getByRole('button', { name: /Quitter/ }).first().click()
  await prof.waitForSelector('.projection-publier', { timeout: 15000 })
  verifier(/Publier ces annotations sur la page de la 4e C/.test(await prof.locator('.projection-publier').textContent()), 'Fin de projection : « Publier ces annotations sur la page de la 4e C ? »')
  verifier((await prof.locator('[role="dialog"], [role="alertdialog"]').count()) === 1, 'Une seule boîte de fin (pas de boîte en plus)')
  await prof.locator('.projection-publier').scrollIntoViewIfNeeded()
  await capture(prof, '7-publier')
  await prof.getByRole('button', { name: 'Oui, publier' }).click()
  await prof.waitForSelector('.projection-publier-etat:has-text("Publié")', { timeout: 120000 })
  const pubs = await lignes(prof, 'projection_publications')
  publication = pubs.find((p) => p.classe_id === C4C && p.chapitre === CHAP)
  const fichier = (await lignes(prof, 'storage')).find((f) => publication && f.chemin === `${UID}/${C4C}/${publication.id}.pdf`)
  verifier(!!publication && publication.taille > 0, 'Publication : copie figée enregistrée (chapitre, classe, jour)')
  verifier(!!fichier && fichier.taille > 0 && publication.pdf_url?.startsWith('https://'), `PDF stocké : ${fichier ? Math.round(fichier.taille / 1024) : '?'} Ko dans <prof>/<classe>/<publication>.pdf, URL signée`)
  console.log(`  PDF publié (allégé, 1 280 × 720) : ${fichier ? (fichier.taille / 1024).toFixed(0) : '?'} Ko ; PDF annoté plein (export) : ${Math.round(pdf.length / 1024)} Ko`)
  await capture(prof, '8-publie')
  // Le carnet publie la page de classe (séances de l'année) automatiquement à l'ouverture.
  await prof.goto(`${BASE}/carnet`, { waitUntil: 'domcontentloaded' })
  await prof.waitForFunction(() => (window.__MB_FAUX_DB__().pages_classe || []).some((p) => p.code === 'H7P2QR' && Array.isArray(p.contenu?.seances) && p.contenu.seances.length > 3), null, { timeout: 60000 })
  const page4c = (await lignes(prof, 'pages_classe')).find((p) => p.code === CODE_4C)
  const taille = JSON.stringify(page4c.contenu).length
  verifier(page4c.contenu.seances.length === N_SEANCES, `Page de classe : les ${N_SEANCES} séances de l’année publiées (${page4c.contenu.seances.length})`)
  verifier(!/note privée/.test(JSON.stringify(page4c.contenu)), 'Page de classe : la remarque n’est jamais publiée')
  console.log(`  Copie publiée de la 4e C (${N_SEANCES} séances, heure publiée) : ${(taille / 1024).toFixed(1)} Ko`)
  tablesApres = await base(prof)
  verifier(A.erreurs.length === 0, `Professeur : 0 erreur console (${A.erreurs.slice(0, 3).join(' | ')})`)

  // ====================================================== H. visiteur sans compte : comportement inchangé
  const V = await contexte({ anonyme: true })
  await V.page.goto(`${BASE}/4e/fonction-second-degre#projeter`, { waitUntil: 'domcontentloaded' })
  await V.page.waitForTimeout(2500)
  verifier((await V.page.locator('.lanceur-classe').count()) === 0, 'Visiteur : aucun choix de classe')
  verifier((await V.page.getByText(/Connecte|connecter/).count()) > 0, 'Visiteur : la garde du professeur, comme avant')
  await V.ctx.close()

  // ====================================================== I. élève : page de classe, séances précédentes, cours projeté
  for (const [theme, sombre] of [
    ['clair', false],
    ['sombre', true],
  ]) {
    const E = await contexte({ anonyme: true, tables: tablesApres, code: CODE_4C, largeur: 390, hauteur: 844, dsf: 2, sombre, toucher: true })
    const el = E.page
    await el.goto(`${BASE}/classe`, { waitUntil: 'domcontentloaded' })
    await el.waitForSelector('.cl-classe-nom', { timeout: 40000 })
    await el.waitForTimeout(1500)
    verifier((await el.locator('.cl-zone-seances .cl-carte').first().locator('.cl-seance').count()) === 3, `Élève (${theme}) : 3 dernières séances`)
    const bouton = el.getByRole('button', { name: new RegExp(`Voir les séances précédentes \\(${N_SEANCES - 3}\\)`) })
    verifier((await bouton.count()) === 1, `Élève (${theme}) : « Voir les séances précédentes (${N_SEANCES - 3}) »`)
    const lien = el.locator('.cl-revoir-cours', { hasText: 'Revoir le cours de ce jour' })
    verifier((await lien.count()) === 1, `Élève (${theme}) : « Revoir le cours de ce jour » sous la séance du 9/12 seulement`)
    verifier((await el.locator('.cl-cours-projetes').count()) === 1, `Élève (${theme}) : carte « Cours projetés »`)
    if (!sombre) await capture(el, '10-seance-avec-lien-telephone', '.cl-zone-seances')
    await bouton.click()
    await el.waitForTimeout(300)
    verifier((await el.locator('.cl-precedentes-liste .cl-seance').count()) === 15, `Élève (${theme}) : première tranche de 15`)
    verifier((await el.locator('.cl-precedentes-liste .cl-groupe-titre').count()) >= 2, `Élève (${theme}) : regroupées par chapitre`)
    await capture(el, `11-classe-depliee-telephone-${theme}`)
    await el.getByRole('button', { name: /Voir plus/ }).click()
    await el.waitForTimeout(200)
    verifier((await el.locator('.cl-precedentes-liste .cl-seance').count()) === 30, `Élève (${theme}) : « Voir plus » → 30`)
    await el.getByRole('button', { name: /Voir plus/ }).click()
    verifier((await el.locator('.cl-precedentes-liste .cl-seance').count()) === N_SEANCES - 3, `Élève (${theme}) : toutes (${N_SEANCES - 3})`)
    verifier((await el.getByRole('button', { name: /Voir plus/ }).count()) === 0, `Élève (${theme}) : plus de « Voir plus » à la fin`)
    await el.getByRole('button', { name: 'Masquer les séances précédentes' }).click()
    verifier((await el.locator('.cl-precedentes-liste').count()) === 0, `Élève (${theme}) : « Masquer » replie`)
    verifier((await el.evaluate(() => document.documentElement.scrollWidth)) <= 390, `Élève (${theme}) : pas de défilement horizontal`)
    // Lecture seule.
    await lien.click()
    await el.waitForSelector('.rc-scene .lecture-page', { timeout: 60000 })
    await el.waitForTimeout(1500)
    verifier((await el.locator('.projection-barre, .projection-outil, .projection-tableau').count()) === 0, `Lecture seule (${theme}) : aucun outil d’écriture`)
    verifier((await encre(el, '.rc-scene .lecture-page canvas')) > 30, `Lecture seule (${theme}) : les annotations du professeur sont sur la diapo`)
    const compteur1 = await el.locator('.rc-compteur').textContent()
    verifier(/^1 \/ \d+/.test(compteur1.trim()), `Lecture seule (${theme}) : diapo 1 / n`)
    if (!sombre) await capture(el, '12-lecture-seule-telephone')
    await el.getByRole('button', { name: 'Diapo suivante' }).click()
    await el.waitForTimeout(500)
    verifier(/^2 \//.test((await el.locator('.rc-compteur').textContent()).trim()), `Lecture seule (${theme}) : diapo suivante`)
    verifier((await el.locator('a', { hasText: 'PDF du professeur' }).getAttribute('href'))?.startsWith('https://stockage.faux.test/'), `Lecture seule (${theme}) : lien du PDF stocké (URL signée)`)
    if (!sombre) {
      const [dl] = await Promise.all([el.waitForEvent('download', { timeout: 120000 }), el.getByRole('button', { name: 'Télécharger en PDF' }).click()])
      const b = await readFile(await dl.path())
      verifier(b.subarray(0, 4).toString() === '%PDF', `Lecture seule : PDF fabriqué sur l’appareil de l’élève (${Math.round(b.length / 1024)} Ko)`)
    }
    verifier((await el.evaluate(() => document.documentElement.scrollWidth)) <= 390, `Lecture seule (${theme}) : pas de défilement horizontal`)
    const ecrit = (await el.evaluate(() => window.__MB_JOURNAL__)).filter((j) => !['select', 'rpc'].includes(j.op))
    verifier(ecrit.length === 0, `Élève (${theme}) : rien n’est écrit côté serveur`)
    verifier(E.erreurs.length === 0, `Élève (${theme}) : 0 erreur console (${E.erreurs.slice(0, 2).join(' | ')})`)
    await E.ctx.close()
  }

  // Mauvais code : refusé.
  const M = await contexte({ anonyme: true, tables: tablesApres, code: 'ZZZZ22', largeur: 390, hauteur: 844 })
  await M.page.goto(`${BASE}/classe/cours/${publication.id}`, { waitUntil: 'domcontentloaded' })
  await M.page.waitForSelector('.rc-encadre', { timeout: 30000 })
  verifier(/code de ta classe ne marche plus/.test(await M.page.locator('.rc-encadre').textContent()), 'Mauvais code : refusé (« Le code de ta classe ne marche plus »)')
  verifier((await M.page.locator('.lecture-page').count()) === 0, 'Mauvais code : aucune diapo montrée')
  await M.ctx.close()

  // ====================================================== J. aperçu professeur et « Retirer »
  const R = await contexte({ tables: tablesApres })
  await R.page.goto(`${BASE}/classe?code=${CODE_4C}&apercu=1`, { waitUntil: 'domcontentloaded' })
  await R.page.waitForSelector('.cl-apercu', { timeout: 40000 })
  await R.page.waitForTimeout(1200)
  verifier((await R.page.getByRole('button', { name: /Voir les séances précédentes/ }).count()) === 1 && (await R.page.locator('.cl-revoir-cours').count()) >= 1, '« Voir comme un élève » : même affichage (séances précédentes, cours du jour)')
  await R.page.goto(`${BASE}/carnet/classe/${C4C}/eleves`, { waitUntil: 'domcontentloaded' })
  await R.page.waitForSelector('.pce-cours', { timeout: 40000 })
  verifier((await R.page.locator('.pce-cours-ligne').count()) === 1, 'Page des élèves du carnet : « Cours projetés publiés » (1)')
  verifier(/PDF \d+ Ko|PDF [\d,]+ Mo/.test(await R.page.locator('.pce-cours').textContent()), 'Page des élèves : taille du PDF et place utilisée')
  await capture(R.page, '13-carnet-cours-publies', '.pce-cours')
  await R.page.getByRole('button', { name: /Retirer le cours/ }).click()
  await R.page.locator('.pce-confirmer').getByRole('button', { name: 'Retirer' }).click()
  await R.page.waitForTimeout(800)
  verifier((await lignes(R.page, 'projection_publications')).length === 0, 'Retirer : publication supprimée')
  verifier((await lignes(R.page, 'storage')).length === 0, 'Retirer : PDF supprimé du seau')
  const tablesRetire = await base(R.page)
  verifier(R.erreurs.length === 0, `Carnet : 0 erreur console (${R.erreurs.slice(0, 2).join(' | ')})`)
  await R.ctx.close()
  const E2 = await contexte({ anonyme: true, tables: tablesRetire, code: CODE_4C, largeur: 390, hauteur: 844 })
  await E2.page.goto(`${BASE}/classe`, { waitUntil: 'domcontentloaded' })
  await E2.page.waitForSelector('.cl-classe-nom', { timeout: 40000 })
  await E2.page.waitForTimeout(1500)
  verifier((await E2.page.locator('.cl-revoir-cours').count()) === 0 && (await E2.page.locator('.cl-cours-projetes').count()) === 0, 'Après « Retirer » : plus de lien ni de carte « Cours projetés »')
  await E2.page.goto(`${BASE}/classe/cours/${publication.id}`, { waitUntil: 'domcontentloaded' })
  await E2.page.waitForSelector('.rc-encadre', { timeout: 30000 })
  verifier(/n’est plus publié/.test(await E2.page.locator('.rc-encadre').textContent()), 'Après « Retirer » : « Ce cours n’est plus publié »')
  await E2.ctx.close()
  await A.ctx.close()
} catch (e) {
  console.error(e)
  verifier(false, `exception : ${e.message}`)
} finally {
  await browser.close()
  srv.close()
}
process.exit(bilan() ? 1 : 0)
