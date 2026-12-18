/*
 * Vérification Playwright du nom des documents enregistrés (17/12/2026) : titre imprimé ≠ nom du fichier, nom
 * « numéro – classe – titre » (numéro automatique, deux classes du même niveau, sans classe), nom modifié à la main
 * gardé, numéro gardé au ré-enregistrement, « Enregistrer comme nouveau », noms des fichiers téléchargés (HTML, Word,
 * copie figée, titre de l'onglet = nom du PDF), Mes documents : tri par nom (naturel) / date, filtre par classe
 * (an passé, sans classe), dupliquer ; réglage du format dans « Mon profil » (0025, et sans 0025). NON importé par
 * l'application. Usage (LANG UTF-8 : sinon Chromium remplace tout nom non ASCII de téléchargement par « download ») :
 *   NODE_ENV=development VITE_SUPABASE_URL=https://faux.supabase.co VITE_SUPABASE_ANON_KEY=sb_publishable_faux \
 *     npx vite build --mode test --outDir <build>
 *   LANG=C.UTF-8 node scripts/verif-noms-documents/verif-noms.mjs <build> [dossier des captures]
 * Faux client et données : `scripts/verif-espace/faux-supabase.js` (option `sans0025`), `scripts/verif-espace/donnees.mjs`
 * + deux classes de 4e (4e A, 4e B) et une 4e A de l'an passé.
 */
import { createRequire } from 'node:module'
import { mkdir, readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { demarrerServeur } from '../verif-espace/serveur.mjs'
import { MAINTENANT, donnees, ECOLE, UID } from '../verif-espace/donnees.mjs'

// Playwright du conteneur (navigateurs installés), sinon celui du projet.
let pw
try {
  pw = createRequire('/opt/node22/lib/node_modules/')('playwright')
} catch {
  pw = createRequire(import.meta.url)('playwright')
}
const { chromium, devices } = pw
const ICI = dirname(fileURLToPath(import.meta.url))
const ESPACE = join(ICI, '..', 'verif-espace')
const BUILD = process.argv[2]
const CAPTURES = process.argv[3] || join(ICI, 'captures')
const PORT = 5420
const BASE = `http://localhost:${PORT}`
if (!BUILD) {
  console.error('Usage : LANG=C.UTF-8 node scripts/verif-noms-documents/verif-noms.mjs <build> [captures]')
  process.exit(1)
}
const C4A = 'c0000000-0000-4000-8000-0000000004a0'
const C4B = 'c0000000-0000-4000-8000-0000000004b0'
const C4A_ANCIENNE = 'c0000000-0000-4000-8000-0000000004a9'
const MATIERE = (cid, classe) => `/evaluation?matiere=4e~fonction-second-degre:etudier,transformer${cid ? `&classe=${encodeURIComponent(classe)}&cid=${cid}` : ''}`

let ok = 0
const echecs = []
function verifier(cond, quoi) {
  if (cond) ok++
  else {
    echecs.push(quoi)
    console.log(`  ✗ ${quoi}`)
  }
}
const norm = (t) => (t ?? '').replace(/\s+/g, ' ').trim()

function base4e() {
  const b = donnees()
  b.tables.classes.push(
    { id: C4A, proprietaire: UID, ecole_id: ECOLE, nom: '4e A', niveau: '4e', cree_le: '2026-09-01T08:00:00+02:00', archivee_le: null, annee_scolaire: null },
    { id: C4B, proprietaire: UID, ecole_id: ECOLE, nom: '4e B', niveau: '4e', cree_le: '2026-09-01T08:00:00+02:00', archivee_le: null, annee_scolaire: null },
    { id: C4A_ANCIENNE, proprietaire: UID, ecole_id: ECOLE, nom: '4e A', niveau: '4e', cree_le: '2025-09-01T08:00:00+02:00', archivee_le: '2026-07-01T08:00:00+02:00', annee_scolaire: '2025-2026' },
  )
  return b
}

async function contexte(browser, { mobile = false, sombre = false, options = {}, base = base4e() } = {}) {
  const ctx = await browser.newContext({
    ...(mobile ? { ...devices['iPhone 13'], defaultBrowserType: undefined } : { viewport: { width: 1280, height: 900 } }),
    colorScheme: sombre ? 'dark' : 'light',
    locale: 'fr-BE',
    timezoneId: 'Europe/Brussels',
    deviceScaleFactor: 2,
    acceptDownloads: true,
  })
  await ctx.addInitScript(`window.__MB_DONNEES__ = ${JSON.stringify(base)}; window.__MB_OPTIONS__ = ${JSON.stringify(options)};`)
  await ctx.addInitScript({ path: join(ESPACE, 'faux-supabase.js') })
  const page = await ctx.newPage()
  await page.clock.setFixedTime(new Date(MAINTENANT))
  const erreurs = []
  page.on('console', (m) => {
    if (m.type() === 'error' && !/favicon|ERR_INVALID_URL|Failed to load resource|fonts\.g/.test(m.text()) && !(m.location().url === 'about:srcdoc' && /^Blocked script execution/.test(m.text()))) erreurs.push(m.text())
  })
  page.on('pageerror', (e) => erreurs.push(String(e)))
  page.on('dialog', (d) => {
    erreurs.push(`fenêtre inattendue : ${d.message()}`)
    void d.dismiss()
  })
  return { ctx, page, erreurs }
}

async function aller(page, chemin, attendre, delai = 700) {
  await page.goto(`${BASE}${chemin}`, { waitUntil: 'domcontentloaded' })
  if (attendre) await page.waitForSelector(attendre, { timeout: 90000 })
  await page.waitForTimeout(delai)
}
const db = (page) => page.evaluate(() => JSON.parse(JSON.stringify(window.__MB_FAUX_DB__())))
async function capture(page, nom, el) {
  await page.waitForTimeout(400)
  if (el) return page.locator(el).first().screenshot({ path: join(CAPTURES, `${nom}.png`) })
  return page.screenshot({ path: join(CAPTURES, `${nom}.png`) })
}
async function largeurOk(page, quoi) {
  const r = await page.evaluate(() => ({ s: document.documentElement.scrollWidth, w: window.innerWidth }))
  verifier(r.s <= r.w, `${quoi} : scrollWidth ${r.s} ≤ largeur ${r.w}`)
}
async function cibles(page, selecteur, quoi) {
  const petites = await page.evaluate(
    (sel) =>
      [...document.querySelectorAll(sel)]
        .filter((e) => e.offsetParent !== null)
        .map((e) => ({ t: e.textContent.trim().slice(0, 30), h: Math.round(e.getBoundingClientRect().height) }))
        .filter((x) => x.h < 44),
    selecteur,
  )
  verifier(petites.length === 0, `${quoi} : cibles ≥ 44 px ${petites.length ? JSON.stringify(petites) : ''}`)
}
async function generer(page) {
  await page.locator('.conc-generer:visible, .conc-barre-mobile .conc-bouton-principal:visible').first().click()
  await page.waitForFunction(() => document.querySelectorAll('.admin-eval-documents li').length >= 3, null, { timeout: 180000 })
  await page.waitForTimeout(800)
}
async function enregistrer(page, nouveau = false) {
  const avant = norm(await page.locator('.conc-actions').innerText())
  await page.locator(nouveau ? 'button[data-action="enregistrer-nouveau"]' : 'button[data-action="enregistrer"]').click()
  await page.waitForFunction(
    (a) => {
      const t = (document.querySelector('.conc-actions')?.textContent ?? '').replace(/\s+/g, ' ')
      return /(enregistré|mis à jour) dans (vos documents|ce navigateur)/.test(t) && t !== a
    },
    avant,
    { timeout: 60000 },
  )
  await page.waitForTimeout(500)
}
const titre = (page) => page.locator('#eval-titre').inputValue()
const nom = (page) => page.locator('#eval-nom-fichier').inputValue()
const numero = (page) => page.locator('#eval-numero-document').inputValue()
async function telecharger(page, locator, timeout = 30000) {
  const [d] = await Promise.all([page.waitForEvent('download', { timeout }), locator.click()])
  const chemin = await d.path()
  return { nom: d.suggestedFilename(), contenu: chemin ? await readFile(chemin) : null }
}
async function nouveauDocument(page) {
  await page.locator('.conc-document-actions button', { hasText: 'Nouveau document' }).click()
  await page.locator('.conc-document .conc-confirmer button', { hasText: 'Nouveau document' }).click()
  await page.waitForTimeout(300)
}

/* ----------------------------------------------------------------------- panneau : trois documents */

async function phasePanneau(browser) {
  console.log('\n== Panneau : titre ≠ nom, « numéro – classe – titre », deux classes de 4e et sans classe (1 280 px, clair)')
  const { page, ctx, erreurs } = await contexte(browser)
  await aller(page, MATIERE(C4A, '4e A'), '.conc-generer', 1500)
  verifier(/^Évaluation 4e A — La fonction du second degré$/.test(await titre(page)), `titre proposé : « ${await titre(page)} »`)
  verifier((await numero(page)) === '01', `numéro automatique : 01 (${await numero(page)})`)
  verifier((await nom(page)) === '01 – 4e A – Évaluation — La fonction du second degré', `nom proposé (classe retirée du titre) : « ${await nom(page)} »`)
  // Le titre change : le nom suit tant qu'il n'est pas modifié.
  await page.locator('#eval-titre').fill('Interro second degré')
  verifier((await nom(page)) === '01 – 4e A – Interro second degré', `le nom suit le titre : « ${await nom(page)} »`)
  await page.locator('#eval-classe').selectOption(C4B)
  verifier((await nom(page)) === '01 – 4e B – Interro second degré', 'le nom suit la classe')
  await page.locator('#eval-classe').selectOption(C4A)
  await capture(page, '01-panneau-titre-et-nom-ordinateur', '.conc-document')
  await generer(page)

  // Fichiers téléchargés : même nom, suivi du type.
  const enonce = await telecharger(page, page.locator('.admin-eval-documents li', { hasText: 'Série A — copie' }).locator('button', { hasText: 'Télécharger' }).first())
  verifier(enonce.nom === '01 – 4e A – Interro second degré – série A – énoncé.html', `fichier HTML : « ${enonce.nom} »`)
  const html = enonce.contenu?.toString('utf8') ?? ''
  verifier(/<title>01 – 4e A – Interro second degré – série A – énoncé<\/title>/.test(html), 'titre de l’onglet = nom du fichier (nom du PDF)')
  verifier(html.includes('Interro second degré') && !/<body[\s\S]*01 – 4e A – Interro/.test(html), 'titre IMPRIMÉ inchangé (aucun nom dans le corps)')
  const corrige = await telecharger(page, page.locator('.admin-eval-documents li', { hasText: 'Série A — corrigé' }).locator('button', { hasText: 'Télécharger' }).first())
  verifier(corrige.nom === '01 – 4e A – Interro second degré – série A – corrigé.html', `corrigé : « ${corrige.nom} »`)
  const word = await telecharger(page, page.locator('.admin-eval-documents li', { hasText: 'Série A — corrigé' }).locator('button', { hasText: /Word/ }).first(), 180000)
  verifier(word.nom === '01 – 4e A – Interro second degré – série A – corrigé.docx', `Word : « ${word.nom} »`)
  const [popup] = await Promise.all([page.waitForEvent('popup'), page.locator('.admin-eval-documents li', { hasText: 'Série A — copie' }).locator('button', { hasText: 'Imprimer / PDF' }).first().click()])
  await popup.waitForLoadState('domcontentloaded').catch(() => undefined)
  verifier((await popup.title()) === '01 – 4e A – Interro second degré – série A – énoncé', `« Imprimer / PDF » : onglet « ${await popup.title()} »`)
  await popup.close()

  await enregistrer(page)
  let base = await db(page)
  let p1 = base.plans.find((p) => p.contenu.numeroDocument === 1)
  verifier(p1?.titre === '01 – 4e A – Interro second degré', `enregistré : « ${p1?.titre} »`)
  verifier(p1?.contenu.entete.titre === 'Interro second degré', `titre imprimé gardé : « ${p1?.contenu.entete.titre} »`)
  verifier(p1?.contenu.rattachement?.classeNom === '4e A', 'rattaché à la 4e A')
  verifier(/« 01 – 4e A – Interro second degré » enregistré dans vos documents/.test(norm(await page.locator('.conc-actions').innerText())), 'message : le nom enregistré')
  verifier((await titre(page)) === 'Interro second degré' && (await nom(page)) === '01 – 4e A – Interro second degré', 'après l’enregistrement : titre et nom en haut du panneau')

  // Deuxième document : 4e B, nom modifié à la main (gardé), ré-enregistré (même numéro).
  await nouveauDocument(page)
  await aller(page, MATIERE(C4B, '4e B'), '.conc-generer', 1500)
  verifier((await numero(page)) === '02' && /^02 – 4e B – /.test(await nom(page)), `deuxième document : « ${await nom(page)} »`)
  await page.locator('#eval-nom-fichier').fill('2 – 4e B – Contrôle fonctions (à corriger)')
  await page.locator('#eval-titre').fill('Contrôle — fonctions')
  verifier((await nom(page)) === '2 – 4e B – Contrôle fonctions (à corriger)', 'nom modifié à la main : le titre ne le réécrit plus')
  verifier(/Proposé : « 02 – 4e B – Contrôle — fonctions »/.test(norm(await page.locator('#eval-nom-fichier-aide').innerText())), 'aide : nom proposé + « Reprendre ce nom »')
  await generer(page)
  await enregistrer(page)
  await page.locator('#eval-titre').fill('Contrôle — fonctions (version 2)')
  await generer(page)
  await enregistrer(page)
  base = await db(page)
  const p2 = base.plans.filter((p) => p.contenu.numeroDocument === 2)
  verifier(p2.length === 1 && p2[0].titre === '2 – 4e B – Contrôle fonctions (à corriger)', `ré-enregistré : même document, même numéro, nom gardé (${p2.map((x) => x.titre).join(' | ')})`)
  verifier(p2[0]?.contenu.entete.titre === 'Contrôle — fonctions (version 2)', 'titre imprimé mis à jour, nom inchangé')
  verifier((base.plans_versions ?? []).filter((v) => v.plan_id === p2[0]?.id).length === 2, 'deux versions du deuxième document')

  // Troisième document : sans classe ; numéro changé à la main puis remis.
  await nouveauDocument(page)
  await aller(page, MATIERE(null), '.conc-generer', 1500)
  verifier((await page.locator('#eval-classe').inputValue()) === '' && (await nom(page)) === '03 – Évaluation — La fonction du second degré', `sans classe : « ${await nom(page)} »`)
  await page.locator('#eval-numero-document').fill('25')
  verifier((await nom(page)) === '25 – Évaluation — La fonction du second degré', 'numéro changé : le nom suit')
  await page.locator('#eval-nom-fichier').fill('25 – Révision')
  await page.locator('#eval-numero-document').fill('3')
  verifier((await nom(page)) === '03 – Révision', 'nom modifié : son numéro suit le champ « N° »')
  await page.locator('#eval-nom-fichier').fill('4 – Révision')
  verifier((await numero(page)) === '04', 'numéro changé dans le nom : le champ « N° » suit')
  await page.locator('#eval-nom-fichier').fill('')
  await page.locator('#eval-nom-fichier').blur()
  await page.locator('#eval-numero-document').fill('3')
  verifier((await nom(page)) === '03 – Évaluation — La fonction du second degré', 'nom vidé : il redevient le nom proposé')
  await generer(page)
  await enregistrer(page)
  base = await db(page)
  verifier(base.plans.some((p) => p.titre === '03 – Évaluation — La fonction du second degré' && p.contenu.numeroDocument === 3 && !p.contenu.rattachement), 'troisième : « 3 – … » sans classe')

  // Rouvrir le premier : titre imprimé, nom, numéro ; ré-enregistrer garde le numéro ; « comme nouveau » : numéro neuf.
  await aller(page, `/evaluation?plan=${p1.id}`, '.admin-eval-documents li', 1500)
  verifier((await titre(page)) === 'Interro second degré' && (await nom(page)) === '01 – 4e A – Interro second degré' && (await numero(page)) === '01', `rouvert : titre imprimé, nom et numéro du document`)
  await enregistrer(page)
  base = await db(page)
  p1 = base.plans.find((p) => p.id === p1.id)
  verifier(p1.contenu.numeroDocument === 1 && p1.titre === '01 – 4e A – Interro second degré' && base.plans.length === 3, `ré-enregistré : garde son numéro et son nom (3 documents)`)
  await enregistrer(page, true)
  base = await db(page)
  const p4 = base.plans.find((p) => p.contenu.numeroDocument === 4)
  verifier(p4?.titre === '04 – 4e A – Interro second degré' && base.plans.length === 4, `« Enregistrer comme nouveau » : « ${p4?.titre} »`)
  verifier(erreurs.length === 0, `0 erreur console (${erreurs.slice(0, 3).join(' | ')})`)
  await ctx.close()
  return base
}

/* --------------------------------------------------------------------- Mes documents : tri et filtre */

/** Documents du coffre à des dates distinctes (l'horloge des tests est figée) : ceux du panneau + d'autres. */
function baseCoffre(apres) {
  const b = base4e()
  const plans = apres.plans.map((p) => JSON.parse(JSON.stringify(p)))
  const modele = plans.find((p) => p.contenu.numeroDocument === 1)
  const autre = (id, titre, modifie, extra = {}) => ({ ...JSON.parse(JSON.stringify(modele)), id, titre, cree_le: modifie, modifie_le: modifie, ...extra })
  const dates = { 1: '2026-12-10T10:00:00+01:00', 2: '2026-12-12T10:00:00+01:00', 3: '2026-12-01T10:00:00+01:00', 4: '2026-12-14T10:00:00+01:00' }
  for (const p of plans) p.modifie_le = p.cree_le = dates[p.contenu.numeroDocument] ?? p.modifie_le
  const c10 = autre('aaaaaaaa-0000-4000-8000-000000000010', '10 – 4e B – Bilan', '2026-12-05T10:00:00+01:00')
  c10.contenu = { ...c10.contenu, numeroDocument: 10, rattachement: { classeId: C4B, classeNom: '4e B' } }
  const c5 = autre('aaaaaaaa-0000-4000-8000-000000000005', '5 – 4e A – Ancienne interro', '2026-06-01T10:00:00+02:00')
  c5.contenu = { ...c5.contenu, numeroDocument: 5, rattachement: { classeId: C4A_ANCIENNE, classeNom: '4e A' } }
  const ancien = autre('aaaaaaaa-0000-4000-8000-0000000000aa', 'Évaluation — Suites', '2026-11-20T10:00:00+01:00')
  delete ancien.contenu.numeroDocument
  delete ancien.contenu.rattachement
  b.tables.plans = [...plans, c10, c5, ancien]
  b.tables.plans_questions_figees = (apres.plans_questions_figees ?? []).map((x) => JSON.parse(JSON.stringify(x)))
  return b
}

const titresListe = (page) => page.locator('.coffre-liste .coffre-ligne-titre').allInnerTexts()

/** Ordinateur : la fiche montre l'aperçu de la copie figée (iframe `srcdoc`, décompressée à la demande) ; on attend que
 * son texte soit là, puis le rendu des polices, avant une capture (sinon le cadre est photographié vide). */
async function apercuCharge(page) {
  const iframe = page.locator('.coffre-fiche .coffre-figees-bloc .coffre-apercu iframe').first()
  if ((await page.locator('.coffre-fiche .coffre-figees-bloc').count()) === 0) return true
  await iframe.waitFor({ timeout: 30000 })
  const cadre = await (await iframe.elementHandle()).contentFrame()
  await cadre.waitForFunction(() => document.body && document.body.innerText.trim().length > 200, null, { timeout: 30000 })
  await cadre.evaluate(() => document.fonts?.ready)
  await page.waitForTimeout(800)
  return (await cadre.evaluate(() => document.body.innerText.trim().length)) > 200
}

/** Capture d'une zone plus haute que la fenêtre (ordinateur) : Chromium ne peint pas une iframe hors de la fenêtre (la
 * capture d'élément « recolle » des morceaux défilés, l'aperçu y restait blanc alors que son texte était chargé) — la
 * fenêtre est donc agrandie à la hauteur de la zone le temps de la capture, puis remise. */
async function captureEntiere(page, nom, sel) {
  const vue = page.viewportSize()
  const h = await page.locator(sel).first().evaluate((e) => Math.ceil(e.getBoundingClientRect().height))
  await page.setViewportSize({ width: vue.width, height: Math.min(h + 200, 7800) })
  await page.waitForTimeout(600)
  await apercuCharge(page)
  await capture(page, nom, sel)
  await page.setViewportSize(vue)
  await page.waitForTimeout(300)
}

async function phaseCoffre(browser, apres, { mobile = false, sombre = false } = {}) {
  const suffixe = `${mobile ? 'telephone' : 'ordinateur'}-${sombre ? 'sombre' : 'clair'}`
  console.log(`\n== Mes documents : tri par nom / date, filtre par classe (${suffixe})`)
  const { page, ctx, erreurs } = await contexte(browser, { mobile, sombre, base: baseCoffre(apres) })
  await aller(page, '/coffre', '.coffre-liste .coffre-ligne', 1500)
  const recents = ['04 – 4e A – Interro second degré', '2 – 4e B – Contrôle fonctions (à corriger)', '01 – 4e A – Interro second degré', '10 – 4e B – Bilan', '03 – Évaluation — La fonction du second degré', 'Évaluation — Suites', '5 – 4e A – Ancienne interro']
  verifier(JSON.stringify(await titresListe(page)) === JSON.stringify(recents), `défaut : récents d’abord (${(await titresListe(page)).join(' | ')})`)
  await page.locator('select[data-action="trier"]').selectOption('nom')
  const parNom = ['01 – 4e A – Interro second degré', '2 – 4e B – Contrôle fonctions (à corriger)', '03 – Évaluation — La fonction du second degré', '04 – 4e A – Interro second degré', '5 – 4e A – Ancienne interro', '10 – 4e B – Bilan', 'Évaluation — Suites']
  verifier(JSON.stringify(await titresListe(page)) === JSON.stringify(parNom), `nom : tri naturel (${(await titresListe(page)).join(' | ')})`)
  if (!mobile) verifier(await apercuCharge(page), 'aperçu de la copie figée chargé avant la capture (mes-documents-tri-nom)')
  if (mobile) await capture(page, `02-mes-documents-tri-nom-${suffixe}`)
  else await captureEntiere(page, `02-mes-documents-tri-nom-${suffixe}`, '.coffre-contenu')
  await page.locator('select[data-action="trier"]').selectOption('nom-inverse')
  verifier(JSON.stringify(await titresListe(page)) === JSON.stringify([...parNom].reverse()), 'nom : Z → A')
  await page.locator('select[data-action="trier"]').selectOption('anciens')
  verifier(JSON.stringify(await titresListe(page)) === JSON.stringify([...recents].reverse()), 'date : anciens d’abord')
  await page.locator('select[data-action="trier"]').selectOption('recents')
  if (!mobile) verifier(await apercuCharge(page), 'aperçu de la copie figée chargé avant la capture (mes-documents-tri-date)')
  if (mobile) await capture(page, `03-mes-documents-tri-date-${suffixe}`)
  else await captureEntiere(page, `03-mes-documents-tri-date-${suffixe}`, '.coffre-contenu')
  await page.locator('select[data-action="trier"]').selectOption('nom')
  await aller(page, '/coffre', '.coffre-liste .coffre-ligne', 1000)
  verifier((await page.locator('select[data-action="trier"]').inputValue()) === 'nom' && (await titresListe(page))[0] === parNom[0], 'tri mémorisé dans le navigateur')

  // Filtre « Classe ».
  const pastilles = norm(await page.locator('.coffre-classes').innerText())
  verifier(/Toutes/.test(pastilles) && /4e A 2/.test(pastilles) && /4e B 2/.test(pastilles) && /4e A 2025-2026 1/.test(pastilles) && /Sans classe 2/.test(pastilles), `pastilles : 4e A, 4e B, 4e A de l’an passé, sans classe (${pastilles})`)
  await page.locator('.coffre-classes button', { hasText: '4e B' }).click()
  verifier(JSON.stringify(await titresListe(page)) === JSON.stringify(['2 – 4e B – Contrôle fonctions (à corriger)', '10 – 4e B – Bilan']), `4e B : ses deux documents (${(await titresListe(page)).join(' | ')})`)
  verifier(/2 documents affichés sur 7/.test(norm(await page.locator('.coffre-compte').innerText())), 'compteur « 2 documents affichés sur 7 »')
  if (!mobile) verifier(await apercuCharge(page), 'aperçu de la copie figée chargé avant la capture (mes-documents-filtre-classe)')
  if (mobile) await capture(page, `04-mes-documents-filtre-classe-${suffixe}`)
  else await captureEntiere(page, `04-mes-documents-filtre-classe-${suffixe}`, '.coffre-contenu')
  await page.locator('.coffre-classes button', { hasText: '2025-2026' }).click()
  verifier(JSON.stringify(await titresListe(page)) === JSON.stringify(['5 – 4e A – Ancienne interro']), '4e A de l’an passé : distincte de la 4e A de cette année')
  await page.locator('.coffre-classes button', { hasText: 'Sans classe' }).click()
  verifier(JSON.stringify(await titresListe(page)) === JSON.stringify(['03 – Évaluation — La fonction du second degré', 'Évaluation — Suites']), 'sans classe : deux documents')
  await page.locator('.coffre-recherche').fill('suites')
  verifier(JSON.stringify(await titresListe(page)) === JSON.stringify(['Évaluation — Suites']), 'classe + recherche combinées')
  await page.locator('.coffre-compte button', { hasText: 'Effacer les filtres' }).click()
  verifier((await titresListe(page)).length === 7 && (await page.locator('.coffre-classes button[aria-pressed="true"]').innerText()) === 'Toutes', 'Effacer les filtres : tout revient')
  if (mobile) {
    await cibles(page, '.coffre-classes button, select[data-action="trier"]', 'pastilles de classe et tri (téléphone)')
    const passeALaLigne = await page.evaluate(() => {
      const g = document.querySelector('.coffre-classes')
      return g ? g.scrollWidth <= g.clientWidth + 1 : false
    })
    verifier(passeALaLigne, 'téléphone : les pastilles de classe passent à la ligne (aucun défilement caché)')
    await largeurOk(page, 'Mes documents (téléphone)')
  }

  if (!mobile) {
    // Copie figée téléchargée : même nom.
    const p1 = (await db(page)).plans.find((p) => p.contenu.numeroDocument === 1)
    await aller(page, `/coffre?id=${p1.id}`, '.coffre-fiche', 1500)
    await page.waitForSelector('.coffre-figees-bloc a[data-action="telecharger-fige"]', { timeout: 30000 })
    const fige = await telecharger(page, page.locator('.coffre-figees-bloc a[data-action="telecharger-fige"]'))
    verifier(/^01 – 4e A – Interro second degré – série A – (énoncé|corrigé|grille de correction)\.html$/.test(fige.nom), `copie figée téléchargée : « ${fige.nom} »`)
    verifier(/<title>01 – 4e A – Interro second degré – série A – /.test(fige.contenu?.toString('utf8') ?? ''), 'copie figée : titre de l’onglet = nom du fichier')
    // Dupliquer : numéro neuf (plus grand + 1 = 11).
    await page.locator('.coffre-fiche button', { hasText: 'Dupliquer' }).first().click()
    await page.waitForFunction(() => /Enregistrement dupliqué/.test(document.body.innerText), null, { timeout: 20000 })
    const copie = (await db(page)).plans.find((p) => p.contenu.numeroDocument === 11)
    verifier(copie?.titre === '11 – 4e A – Interro second degré (copie)', `dupliquer : « ${copie?.titre} »`)
  }
  verifier(erreurs.length === 0, `0 erreur console (${erreurs.slice(0, 3).join(' | ')})`)
  await ctx.close()
}

/* ------------------------------------------------------------------------- réglage du format (profil) */

async function phaseReglage(browser, { mobile = false, sombre = false, sans0025 = false } = {}) {
  const suffixe = `${mobile ? 'telephone' : 'ordinateur'}-${sombre ? 'sombre' : 'clair'}${sans0025 ? '-sans0025' : ''}`
  console.log(`\n== Mon profil : « Nom des documents enregistrés » (${suffixe})`)
  const { page, ctx, erreurs } = await contexte(browser, { mobile, sombre, options: sans0025 ? { sans0025: true } : {} })
  await aller(page, '/profil#nom-documents', '#nom-documents .nom-docs-liste', 1500)
  const carte = page.locator('#nom-documents')
  verifier((await carte.locator('[data-apercu="nom"]').innerText()) === '12 – 4e B – Interro trigonométrie', 'aperçu par défaut : « 12 – 4e B – Interro trigonométrie »')
  verifier(sans0025 === /appliquez la migration 0025/.test(norm(await carte.innerText())), sans0025 ? 'sans 0025 : message de migration' : 'avec 0025 : pas de message')
  // Classe en premier, séparateur « _ ».
  await carte.locator('.nom-docs-ligne[data-element="classe"] [data-sens="monter"]').click()
  verifier(JSON.stringify(await carte.locator('.nom-docs-ligne').evaluateAll((l) => l.map((x) => x.dataset.element))) === '["classe","numero","titre"]', 'ordre : classe, numéro, titre')
  verifier(await carte.locator('.nom-docs-ligne[data-element="classe"] [data-sens="descendre"]').evaluate((b) => b === document.activeElement), 'le focus suit l’élément déplacé')
  await carte.locator('input[type="radio"][value="_"]').check()
  verifier((await carte.locator('[data-apercu="nom"]').innerText()) === '4e B_12_Interro trigonométrie', 'aperçu en direct : « 4e B_12_Interro trigonométrie »')
  verifier(/non enregistré/.test(await carte.locator('.profil-carte-tete').innerText()), 'pastille « non enregistré »')
  verifier((await carte.locator('.nom-docs-ligne[data-element="titre"] [data-action="retirer"]').count()) === 0, 'le titre ne se retire pas')
  await carte.locator('button', { hasText: '+ Date du document' }).click()
  verifier((await carte.locator('[data-apercu="nom"]').innerText()) === '4e B_12_Interro trigonométrie_2026-12-17', 'date ajoutée à la fin')
  await carte.locator('.nom-docs-ligne[data-element="date"] [data-action="retirer"]').click()
  await capture(page, `05-reglage-nom-documents-${suffixe}`, '#nom-documents')
  if (mobile) {
    await cibles(page, '#nom-documents .carnet-bouton, #nom-documents .nom-docs-case', 'carte (téléphone)')
    await largeurOk(page, 'profil (téléphone)')
  }
  await carte.locator('button', { hasText: 'Enregistrer' }).click()
  await page.waitForTimeout(600)
  const base = await db(page)
  if (sans0025) {
    verifier(JSON.parse((await page.evaluate(() => localStorage.getItem('math-belgium-format-nom-documents'))) ?? 'null')?.separateur === '_', 'sans 0025 : gardé sur cet appareil')
    verifier(!('nom_documents' in (base.carnet_reglages?.[0] ?? {})), 'sans 0025 : rien d’écrit dans le compte')
  } else {
    const reglages = (base.carnet_reglages ?? [])[0]
    verifier(JSON.stringify(reglages?.nom_documents) === '{"elements":["classe","numero","titre"],"separateur":"_"}', `enregistré dans le compte : ${JSON.stringify(reglages?.nom_documents)}`)
  }
  verifier(/Enregistré|Gardé sur cet appareil/.test(norm(await carte.innerText())) && /ceux déjà enregistrés gardent le leur/.test(norm(await carte.innerText())), 'message : les documents enregistrés gardent leur nom')
  // Le panneau suit (même session) : nom proposé et fichier téléchargé.
  if (!mobile) {
    await aller(page, MATIERE(C4A, '4e A'), '.conc-generer', 1500)
    verifier((await nom(page)) === '4e A_01_Évaluation — La fonction du second degré', `panneau : nom au nouveau format « ${await nom(page)} »`)
    await generer(page)
    const f = await telecharger(page, page.locator('.admin-eval-documents li', { hasText: 'Série A — copie' }).locator('button', { hasText: 'Télécharger' }).first())
    verifier(f.nom === '4e A_01_Évaluation — La fonction du second degré_série A_énoncé.html', `fichier au nouveau format : « ${f.nom} »`)
    // Rechargement : le réglage est relu (compte, ou appareil sans 0025).
    await aller(page, MATIERE(C4B, '4e B'), '.conc-generer', 1500)
    verifier((await nom(page)).startsWith('4e B_01_'), `après rechargement : « ${await nom(page)} »`)
  }
  verifier(erreurs.length === 0, `0 erreur console (${erreurs.slice(0, 3).join(' | ')})`)
  await ctx.close()
}

/* ------------------------------------------------------------------------------- téléphone (captures) */

async function phaseTelephone(browser) {
  for (const sombre of [false, true]) {
    const suffixe = `telephone-${sombre ? 'sombre' : 'clair'}`
    console.log(`\n== Panneau : titre et nom sur téléphone (${suffixe})`)
    const { page, ctx, erreurs } = await contexte(browser, { mobile: true, sombre })
    await aller(page, MATIERE(C4B, '4e B'), '.conc-document', 2000)
    verifier((await nom(page)) === '01 – 4e B – Évaluation — La fonction du second degré', `téléphone : nom proposé (${await nom(page)})`)
    await capture(page, `06-panneau-titre-et-nom-${suffixe}`, '.conc-document')
    await cibles(page, '#eval-titre, #eval-numero-document, #eval-nom-fichier, #eval-classe, #eval-date', `champs du document (${suffixe})`)
    await largeurOk(page, `panneau (${suffixe})`)
    verifier((await page.locator('input[type="number"]').count()) === 0, 'aucun champ numérique')
    verifier(erreurs.length === 0, `0 erreur console (${erreurs.slice(0, 3).join(' | ')})`)
    await ctx.close()
  }
}

await mkdir(CAPTURES, { recursive: true })
const serveur = await demarrerServeur(BUILD, PORT)
const browser = await chromium.launch()
try {
  const apres = await phasePanneau(browser)
  await phaseCoffre(browser, apres)
  await phaseCoffre(browser, apres, { mobile: true })
  await phaseCoffre(browser, apres, { mobile: true, sombre: true })
  await phaseReglage(browser)
  await phaseReglage(browser, { sans0025: true })
  await phaseReglage(browser, { mobile: true, sombre: true })
  await phaseTelephone(browser)
} finally {
  await browser.close()
  serveur.close()
}
console.log(`\n${ok} vérifications réussies, ${echecs.length} échec(s)`)
if (echecs.length) process.exit(1)
