/*
 * Vérification Playwright de « Copie figée des questions » (coffre, 0019). NON importé par l'application. Usage :
 *   NODE_ENV=development npx vite build --mode test --outDir <build>
 *   node scripts/verif-espace/verif-questions-figees.mjs <build> [dossier des captures]
 * Faux client : `faux-supabase.js` (table `plans_questions_figees`, option `sans0019`) ; données : `donnees.mjs`.
 *
 * 1. Panneau : évaluation 2 séries + aménagée (6e, logarithmes, via `?matiere=`), « Enregistrer dans mes documents
 *    (questions comprises) » → plan + copie figée (gzip) ; le plan ne contient aucun document.
 * 2. Coffre : section « Questions », document par défaut = copie de la série A, chaque document (8) = texte du panneau,
 *    Imprimer (onglet blob `#imprimer`, jamais `window.open`), Télécharger (HTML, nom ASCII), aucun recalcul (aucun
 *    module du pipeline chargé).
 * 3. Ancien enregistrement (sans copie) : « Figer les questions » → mêmes textes que le panneau.
 * 4. Partager : la copie envoyée ne contient ni document figé ni école ; Dupliquer : la copie figée suit.
 * 5. 0019 absente : coffre (message), panneau (plan enregistré sans la copie, message).
 * 6. Rendus : 1 280 px et iPhone 13, clair et sombre — cibles ≥ 44 px (téléphone), `scrollWidth` = largeur, 0 erreur console.
 */
import { createRequire } from 'node:module'
import { mkdir, readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { demarrerServeur } from './serveur.mjs'
import { MAINTENANT, donnees } from './donnees.mjs'

const { chromium, devices } = createRequire('/opt/node22/lib/node_modules/')('playwright')
const ICI = dirname(fileURLToPath(import.meta.url))
const BUILD = process.argv[2]
const CAPTURES = process.argv[3] || join(ICI, 'captures-figees')
const PORT = 5433
const BASE = `http://localhost:${PORT}`
if (!BUILD) {
  console.error('Usage : node scripts/verif-espace/verif-questions-figees.mjs <build> [captures]')
  process.exit(1)
}
const MATIERE = '/evaluation?matiere=6e-6h~fonctions-logarithmes:proprietes,equations&classe=6e%20B'
const TITRE = 'Évaluation figée — logarithmes'
/** Nom de l'enregistrement (17/12/2026 : « numéro – classe – titre », distinct du titre imprimé ; ici sans classe). */
const NOM = `01 – ${TITRE}`

let ok = 0
const echecs = []
function verifier(cond, quoi) {
  if (cond) ok++
  else {
    echecs.push(quoi)
    console.log(`  ✗ ${quoi}`)
  }
}

async function contexte(browser, { mobile = false, sombre = false, options = {}, base = donnees() } = {}) {
  const ctx = await browser.newContext({
    ...(mobile ? { ...devices['iPhone 13'], defaultBrowserType: undefined } : { viewport: { width: 1280, height: 900 } }),
    colorScheme: sombre ? 'dark' : 'light',
    locale: 'fr-BE',
    timezoneId: 'Europe/Brussels',
    deviceScaleFactor: 2,
    acceptDownloads: true,
  })
  await ctx.addInitScript(`window.__MB_DONNEES__ = ${JSON.stringify(base)}; window.__MB_OPTIONS__ = ${JSON.stringify(options)};`)
  await ctx.addInitScript({ path: join(ICI, 'faux-supabase.js') })
  // Journal des ouvertures : blobs créés (documents du panneau), appels à window.open (interdits au coffre).
  await ctx.addInitScript(() => {
    window.__BLOBS__ = {}
    window.__OUVERTURES__ = []
    const creer = URL.createObjectURL.bind(URL)
    URL.createObjectURL = (b) => {
      const u = creer(b)
      window.__BLOBS__[u] = b
      return u
    }
    const ouvrir = window.open.bind(window)
    window.open = (...a) => {
      window.__OUVERTURES__.push(String(a[0]))
      return ouvrir(...a)
    }
  })
  const page = await ctx.newPage()
  await page.clock.setFixedTime(new Date(MAINTENANT))
  const erreurs = []
  // « Blocked script execution in 'about:srcdoc' » : ce sont les scripts d'initialisation de Playwright (faux client,
  // journal), injectés dans TOUTES les frames, que l'aperçu isolé (`sandbox`) refuse — pas le document : on vérifie à
  // part que l'aperçu ne contient ni <script> ni attribut on…= (`apercuSansScript`).
  page.on('console', (m) => {
    if (m.type() === 'error' && !/favicon|ERR_INVALID_URL|Failed to load resource|fonts\.g/.test(m.text()) && !(m.location().url === 'about:srcdoc' && /^Blocked script execution/.test(m.text())))
      erreurs.push(m.text())
  })
  const requetes = []
  page.on('request', (r) => requetes.push(r.url()))
  page.__requetes = requetes
  page.on('pageerror', (e) => erreurs.push(String(e)))
  page.on('dialog', (d) => d.accept(TITRE))
  return { ctx, page, erreurs }
}

async function aller(page, chemin, attendre, delai = 600) {
  await page.goto(`${BASE}${chemin}`, { waitUntil: 'domcontentloaded' })
  if (attendre) await page.waitForSelector(attendre, { timeout: 60000 })
  await page.waitForTimeout(delai)
}

async function largeurOk(page, quoi) {
  const r = await page.evaluate(() => ({ s: document.documentElement.scrollWidth, w: window.innerWidth }))
  verifier(r.s <= r.w, `${quoi} : scrollWidth ${r.s} = largeur ${r.w}`)
}

const db = (page) => page.evaluate(() => window.__MB_FAUX_DB__())
const journal = (page) => page.evaluate(() => window.__MB_JOURNAL__)
async function capture(page, nom, el, ecran = false) {
  await page.waitForTimeout(500)
  if (ecran) return page.screenshot({ path: join(CAPTURES, `${nom}.png`) })
  if (el) return page.locator(el).first().screenshot({ path: join(CAPTURES, `${nom}.png`) })
  await page.evaluate(() => window.scrollTo(0, 0))
  return page.screenshot({ path: join(CAPTURES, `${nom}.png`), fullPage: true })
}

/** Texte visible d'un document HTML (ouvert seul dans une page à 820 px, comme à l'impression). */
async function texteHtml(ctx, html) {
  const p = await ctx.newPage()
  await p.setViewportSize({ width: 820, height: 1000 })
  await p.setContent(html.replace(/<script>[\s\S]*?<\/script>/g, ''), { waitUntil: 'domcontentloaded' })
  const t = await p.evaluate(() => document.body.innerText.replace(/\s+/g, ' ').trim())
  await p.close()
  return t
}

/** Texte visible du document montré dans l'aperçu du coffre. */
async function texteApercu(page) {
  await page.waitForSelector('.coffre-figees-bloc .coffre-apercu iframe', { timeout: 30000 })
  await page.waitForTimeout(300)
  const el = await page.locator('.coffre-figees-bloc .coffre-apercu iframe').first().elementHandle()
  const frame = await el.contentFrame()
  await frame.waitForLoadState('domcontentloaded')
  return frame.evaluate(() => document.body.innerText.replace(/\s+/g, ' ').trim())
}

async function cibles(page, selecteur, quoi) {
  const petites = await page.evaluate((sel) => [...document.querySelectorAll(sel)].filter((e) => e.offsetParent !== null).map((e) => ({ t: e.textContent.trim().slice(0, 30), h: Math.round(e.getBoundingClientRect().height) })).filter((x) => x.h < 44), selecteur)
  verifier(petites.length === 0, `${quoi} : cibles ≥ 44 px ${petites.length ? JSON.stringify(petites) : ''}`)
}

/** Génère l'évaluation (2 séries + aménagée) dans le panneau ; renvoie les 8 documents (libellé → HTML). */
async function genererEvaluation(page) {
  await aller(page, MATIERE, '.conc-generer', 1500)
  // Nom du document en haut du panneau (09/12/2026 : plus de fenêtre de saisie à l'enregistrement).
  await page.locator('#eval-titre').fill(TITRE)
  await page.locator('button[aria-label="Augmenter — séries"]').first().click()
  await page.locator('button[aria-controls="conc-options"]').first().click()
  await page.locator('#eval-amenagee').check()
  await page.locator('.conc-generer').first().click()
  await page.waitForFunction(() => document.querySelectorAll('.admin-eval-documents li').length >= 8, null, { timeout: 120000 })
  await page.waitForTimeout(500)
  await page.locator('.admin-eval-documents-pied button', { hasText: 'Tout télécharger' }).click()
  await page.waitForTimeout(1500)
  return page.evaluate(async () => {
    const libelles = [...document.querySelectorAll('.admin-eval-documents-nom')].map((e) => e.textContent.trim())
    const blobs = Object.values(window.__BLOBS__).filter((b) => b.type.startsWith('text/html'))
    const textes = await Promise.all(blobs.slice(-libelles.length).map((b) => b.text()))
    return libelles.map((l, i) => ({ libelle: l, html: textes[i] }))
  })
}

/* ------------------------------------------------------------------------------------------ phase 1 */

async function phaseFonctionnelle(browser) {
  console.log('\n== Panneau → coffre (1 280 px, clair)')
  const { ctx, page, erreurs } = await contexte(browser)
  const docs = await genererEvaluation(page)
  verifier(docs.length === 8, `8 documents générés (${docs.length})`)
  const bouton = page.locator('.conc-actions-secondaires button', { hasText: 'Enregistrer dans mes documents' })
  verifier((await bouton.textContent()).replace(/\s+/g, ' ').trim() === 'Enregistrer dans mes documents (questions comprises)', 'bouton : « Enregistrer dans mes documents (questions comprises) »')
  verifier(/copie figée des documents/.test((await bouton.getAttribute('title')) ?? ''), 'infobulle : copie figée des documents')
  verifier((await page.locator('.admin-eval-documents-pied button', { hasText: '(questions comprises)' }).count()) === 1, 'bouton du bas des documents : même libellé')
  await capture(page, '01-panneau-documents-ordinateur', '.admin-eval-documents')
  await capture(page, '01b-panneau-bouton-ordinateur', '.conc-actions')
  const textesPanneau = {}
  for (const d of docs) textesPanneau[d.libelle] = await texteHtml(ctx, d.html)
  verifier(Object.values(textesPanneau).every((t) => t.length > 200), 'textes des documents du panneau lus')

  await bouton.click()
  await page.waitForFunction(() => /enregistré dans vos documents/.test(document.querySelector('.conc-actions')?.textContent ?? ''), null, { timeout: 30000 })
  const message = await page.locator('.conc-actions .admin-eval-lien').last().innerText()
  verifier(/« 01 – Évaluation figée — logarithmes » enregistré dans vos documents(?: \(version \d+\))?\. Questions comprises/.test(message), `message : ${message}`)
  let base = await db(page)
  const plan = base.plans.find((p) => p.titre === NOM)
  verifier(!!plan, 'plan enregistré')
  const fig = base.plans_questions_figees?.find((f) => f.plan_id === plan?.id)
  verifier(!!fig && fig.format === 'gzip-base64' && fig.documents.length === 8, `copie figée enregistrée (gzip, 8 libellés) — ${fig ? Math.round(fig.donnees.length / 1024) : 0} Ko`)
  verifier(fig && fig.donnees.length < 400000, 'copie figée < 400 Ko')
  const contenuTexte = JSON.stringify(plan?.contenu ?? {})
  verifier(!/<html|questionsFigees|donnees/.test(contenuTexte) && contenuTexte.length < 60000, `plans.contenu sans document (${contenuTexte.length} caractères)`)
  verifier(JSON.stringify(fig?.documents.map((d) => d.libelle)) === JSON.stringify(docs.map((d) => d.libelle)), 'libellés figés = libellés du panneau')

  // --- Coffre : section « Questions »
  const debutCoffre = page.__requetes.length
  await aller(page, `/coffre?id=${plan.id}`, '.coffre-fiche')
  const texteA = await texteApercu(page)
  const bloc = await page.locator('.coffre-figees-bloc').innerText()
  verifier(/Questions figées le mercredi 2 décembre 2026|Questions figées le vendredi 27 novembre 2026/.test(bloc), `mention « Questions figées le … » (${(bloc.match(/Questions figées le [^:]*/) ?? [''])[0]})`)
  verifier(/Série A — copie de l’élève/.test(bloc), 'document par défaut : copie de la série A')
  verifier(texteA === textesPanneau['Série A — copie de l’élève'], 'copie A du coffre = copie A du panneau (texte comparé)')
  verifier((await page.locator('.coffre-figees-bloc [aria-label="Série"] button').count()) === 2, 'onglets Série A / Série B')
  verifier(JSON.stringify(await page.locator('.coffre-figees-bloc [aria-label="Document"] button').allInnerTexts()) === JSON.stringify(['Copie', 'Corrigé', 'Grille', 'Aménagée']), 'onglets Copie / Corrigé / Grille / Aménagée')
  await capture(page, '02-coffre-questions-ordinateur-clair', '.coffre-fiche')
  await capture(page, '02b-coffre-ordinateur-clair', null, true)
  let identiques = 0
  for (const serie of ['A', 'B']) {
    await page.locator('.coffre-figees-bloc [aria-label="Série"] button', { hasText: `Série ${serie}` }).click()
    for (const [onglet, suffixe] of [
      ['Copie', 'copie de l’élève'],
      ['Corrigé', 'corrigé'],
      ['Grille', 'grille de correction'],
      ['Aménagée', 'version aménagée'],
    ]) {
      await page.locator('.coffre-figees-bloc [aria-label="Document"] button', { hasText: new RegExp(`^${onglet}$`) }).click()
      await page.waitForTimeout(400)
      const t = await texteApercu(page)
      const attendu = textesPanneau[`Série ${serie} — ${suffixe}`]
      if (t === attendu) identiques++
      else console.log(`    différence ${serie} ${onglet} : ${t.length} / ${attendu?.length}`)
    }
  }
  verifier(identiques === 8, `8 documents du coffre = documents du panneau (${identiques}/8)`)

  // Imprimer (série B, aménagée) : onglet blob « #imprimer », jamais window.open.
  const [onglet] = await Promise.all([ctx.waitForEvent('page'), page.locator('.coffre-figees-bloc a[data-action="imprimer-fige"]').click()])
  await onglet.waitForLoadState('domcontentloaded')
  verifier(/^blob:http:\/\/localhost:\d+\/.+#imprimer$/.test(onglet.url()), `Imprimer : onglet blob #imprimer (${onglet.url().slice(0, 40)}…)`)
  const texteOnglet = await onglet.evaluate(() => document.body.innerText.replace(/\s+/g, ' ').trim())
  verifier(texteOnglet === textesPanneau['Série B — version aménagée'], 'onglet imprimé = aménagée B du panneau')
  verifier(await onglet.evaluate(() => document.head.innerHTML.includes('@font-face') && document.head.innerHTML.includes('KaTeX_Main') && !document.head.innerHTML.includes('__MB_')), 'onglet imprimé : CSS KaTeX remis')
  await onglet.close()
  verifier((await page.evaluate(() => window.__OUVERTURES__.length)) === 0, 'coffre : aucun window.open')
  const lien = await page.locator('.coffre-figees-bloc a[data-action="imprimer-fige"]').evaluate((a) => ({ t: a.target, r: a.rel }))
  verifier(lien.t === '_blank' && /noopener/.test(lien.r), 'Imprimer : lien target=_blank rel=noopener')

  // Télécharger (HTML)
  const [tele] = await Promise.all([page.waitForEvent('download'), page.locator('.coffre-figees-bloc a[data-action="telecharger-fige"]').click()])
  const nom = tele.suggestedFilename()
  // Nom lisible depuis le 17/12/2026 (« <nom> – série B – version aménagée.html ») ; lancer avec LANG=C.UTF-8.
  verifier(/ – série B – version aménagée\.html$/.test(nom), `Télécharger : nom du document + « série B – version aménagée » (${nom})`)
  const fichier = await readFile(await tele.path(), 'utf8')
  verifier(!/__MB_/.test(fichier) && fichier.includes('KaTeX_Main') && fichier.startsWith('<!doctype html>'), 'fichier téléchargé : document autonome, marques remplacées')
  verifier((await texteHtml(ctx, fichier)) === textesPanneau['Série B — version aménagée'], 'fichier téléchargé = aménagée B du panneau')

  // Rien n'est recalculé : aucun module du pipeline de génération chargé par le coffre.
  const modules = page.__requetes.slice(debutCoffre).filter((u) => u.endsWith('.js'))
  const lourds = modules.filter((m) => /evaluationLocal|evaluationAdapterRegistry|evaluationPayload|assemblerEvaluationHtml/.test(m))
  verifier(modules.some((m) => /CoffrePage/.test(m)) && lourds.length === 0, `coffre : aucun module du pipeline chargé (${modules.length} modules, lourds : ${lourds.map((m) => m.split('/').pop()).join(', ') || 'aucun'})`)
  const srcdoc = (await page.locator('.coffre-figees-bloc iframe').getAttribute('srcdoc')) ?? ''
  verifier(srcdoc.length > 1000 && !/<script/i.test(srcdoc) && !/\son[a-z]+\s*=/i.test(srcdoc) && !/javascript:/i.test(srcdoc), 'apercuSansScript : aperçu sans <script>, ni on…=, ni javascript:')
  const lectures = (await journal(page)).filter((j) => j.table === 'plans_questions_figees' && j.op === 'select')
  verifier(lectures.some((j) => /donnees/.test(j.cols)) && lectures.some((j) => j.cols === 'plan_id, fige_le'), 'coffre : dates lues pour la liste, données pour la fiche seulement')
  await largeurOk(page, 'coffre (1 280 px)')

  // --- Ancien enregistrement (sans copie figée) : « Figer les questions »
  await page.evaluate((id) => {
    const d = JSON.parse(sessionStorage.getItem('faux-supabase:db'))
    const p = d.plans.find((x) => x.id === id)
    d.plans.push({ ...JSON.parse(JSON.stringify(p)), id: 'a1d00000-0000-4000-8000-000000000001', titre: 'Ancienne évaluation (avant la copie figée)', cree_le: '2026-11-01T10:00:00+01:00', modifie_le: '2026-11-01T10:00:00+01:00' })
    sessionStorage.setItem('faux-supabase:db', JSON.stringify(d))
  }, plan.id)
  await aller(page, '/coffre?id=a1d00000-0000-4000-8000-000000000001', '.coffre-figees-bloc')
  const blocAncien = await page.locator('.coffre-figees-bloc').innerText()
  verifier(/Questions pas encore figées/.test(blocAncien) && (await page.locator('.coffre-figees-bloc button[data-action="figer"]').count()) === 1, 'ancien enregistrement : « pas encore figées » + « Figer les questions »')
  verifier((await page.locator('.coffre-fiche a', { hasText: 'Ouvrir dans le panneau' }).count()) === 1, 'ancien enregistrement : « Ouvrir dans le panneau » toujours là')
  await capture(page, '03-coffre-ancien-ordinateur', '.coffre-figees-bloc')
  await page.locator('.coffre-figees-bloc button[data-action="figer"]').click()
  await page.waitForSelector('.coffre-figees-bloc .coffre-apercu iframe', { timeout: 120000 })
  const texteFige = await texteApercu(page)
  verifier(texteFige === textesPanneau['Série A — copie de l’élève'], 'figée depuis les graines : copie A = celle du panneau')
  verifier(/Questions figées : elles ne changeront plus/.test(await page.locator('.coffre-figees-bloc').innerText()), 'message « Questions figées »')
  base = await db(page)
  verifier(base.plans_questions_figees.some((f) => f.plan_id === 'a1d00000-0000-4000-8000-000000000001' && f.documents.length === 8), 'copie figée écrite pour l’ancien enregistrement')
  await capture(page, '03b-coffre-ancien-fige-ordinateur', '.coffre-figees-bloc')

  // --- Partager : rien de figé, ni école
  await aller(page, `/coffre?id=${plan.id}`, '.coffre-fiche')
  const avantPartage = (await journal(page)).length
  await page.locator('.coffre-fiche button[data-action="partager"]').click()
  await page.waitForSelector('.coffre-partage-lien input', { timeout: 15000 })
  const jp = (await journal(page)).slice(avantPartage)
  const envoi = jp.find((j) => j.table === 'partages_plans' && j.op === 'insert')
  const texteEnvoi = JSON.stringify(envoi?.valeurs ?? '')
  verifier(!!envoi, 'Partager : lien créé')
  verifier(!/<html|questionsFigees|donnees|H4sI|figees/i.test(texteEnvoi), 'Partager : aucun document figé envoyé')
  verifier(!/Athénée|M\. Essai|Rue des Essais/.test(texteEnvoi), 'Partager : ni école, ni nom, ni adresse envoyés')
  verifier(!jp.some((j) => j.table === 'plans_questions_figees' && j.op !== 'select'), 'Partager : aucune écriture de copie figée')
  const aide = await page.locator('.coffre-partage').innerText()
  verifier(/La copie figée des questions \(qui les porte\) reste chez vous/.test(aide), 'aide du partage : la copie figée reste chez vous')
  await capture(page, '04-coffre-partage-ordinateur', '.coffre-partage')

  // --- Dupliquer : la copie figée suit
  await page.locator('.coffre-fiche button', { hasText: /^Dupliquer$/ }).click()
  await page.waitForFunction(() => /dupliqué/.test(document.querySelector('.profil-message')?.textContent ?? ''), null, { timeout: 15000 })
  base = await db(page)
  // « Dupliquer » : numéro neuf (17/12/2026).
  const copie = base.plans.find((p) => p.titre === `02 – ${TITRE} (copie)`)
  const figCopie = base.plans_questions_figees.find((f) => f.plan_id === copie?.id)
  verifier(!!figCopie && figCopie.donnees === fig.donnees, 'Dupliquer : la copie figée suit (mêmes données)')
  await page.waitForSelector('.coffre-figees-bloc .coffre-apercu iframe', { timeout: 30000 })
  verifier((await texteApercu(page)) === textesPanneau['Série A — copie de l’élève'], 'copie dupliquée : mêmes questions')

  // --- Supprimer : la copie figée part avec l'enregistrement
  await page.locator('.coffre-fiche button[data-action="supprimer"]').click()
  await page.locator('.coffre-confirmation button', { hasText: 'Supprimer définitivement' }).click()
  await page.waitForTimeout(800)
  base = await db(page)
  verifier(!base.plans_questions_figees.some((f) => f.plan_id === copie?.id), 'Supprimer : la copie figée part avec l’enregistrement')

  // « Ouvrir dans le panneau » : le plan se recharge comme avant (mêmes graines → mêmes documents).
  await aller(page, `/coffre?id=${plan.id}`, '.coffre-fiche')
  await page.locator('.coffre-fiche a', { hasText: 'Ouvrir dans le panneau' }).click()
  await page.waitForFunction(() => document.querySelectorAll('.admin-eval-documents li').length >= 8, null, { timeout: 120000 })
  verifier((await page.locator('.admin-eval-documents li').count()) === 8, 'Ouvrir dans le panneau : les 8 documents reviennent')

  verifier(erreurs.length === 0, `0 erreur console (phase 1) ${erreurs.slice(0, 3).join(' | ')}`)
  const final = await db(page)
  await ctx.close()
  return { textesPanneau, base: final, planId: plan.id }
}

/* ------------------------------------------------------------------------------------------ phase 2 */

async function phaseRendus(browser, base, planId, textesPanneau, { mobile, sombre }) {
  const nom = `${mobile ? 'telephone' : 'ordinateur'}-${sombre ? 'sombre' : 'clair'}`
  console.log(`\n== Rendus (${nom})`)
  const d = donnees()
  d.tables.plans = base.plans
  d.tables.plans_questions_figees = base.plans_questions_figees
  const { ctx, page, erreurs } = await contexte(browser, { mobile, sombre, base: d })
  if (!mobile) {
    await aller(page, `/coffre?id=${planId}`, '.coffre-figees-bloc .coffre-apercu iframe', 1200)
    verifier((await texteApercu(page)) === textesPanneau['Série A — copie de l’élève'], `${nom} : copie A identique`)
    await capture(page, `05-coffre-${nom}`, '.coffre-fiche')
    await largeurOk(page, `coffre ${nom}`)
  } else {
    await aller(page, '/coffre', '.coffre-ligne', 1000)
    await page.locator(`.coffre-ligne[data-plan="${planId}"]`).click()
    await page.waitForSelector('.coffre-tiroir', { timeout: 15000 })
    await page.locator('.coffre-tiroir .carnet-menu-declencheur, .coffre-tiroir button[aria-haspopup="menu"]').first().click()
    const item = page.locator('[role="menuitem"]', { hasText: 'Voir les questions' })
    verifier((await item.count()) === 1, `${nom} : « … » → « Voir les questions »`)
    await item.click()
    await page.waitForSelector('.coffre-tiroir .coffre-figees-bloc .coffre-apercu iframe', { timeout: 30000 })
    await page.waitForTimeout(800)
    const visible = await page.locator('.coffre-tiroir .coffre-figees-bloc').evaluate((el) => {
      const r = el.getBoundingClientRect()
      return r.top < window.innerHeight && r.bottom > 0
    })
    verifier(visible, `${nom} : section « Questions » amenée à l’écran dans le tiroir`)
    verifier((await texteApercu(page)) === textesPanneau['Série A — copie de l’élève'], `${nom} : copie A identique`)
    await cibles(page, '.coffre-tiroir .coffre-figees-bloc button, .coffre-tiroir .coffre-figees-bloc a', `${nom} : section Questions`)
    const apercu = await page.locator('.coffre-tiroir .coffre-apercu').evaluate((e) => ({ w: e.getBoundingClientRect().width, h: e.getBoundingClientRect().height, sw: e.scrollWidth }))
    verifier(apercu.w <= 390 && apercu.sw <= apercu.w + 1, `${nom} : aperçu réduit à la largeur (${Math.round(apercu.w)} px)`)
    await capture(page, `05-coffre-${nom}`, null, true)
    await page.locator('.coffre-tiroir .coffre-figees-bloc [aria-label="Document"] button', { hasText: /^Corrigé$/ }).scrollIntoViewIfNeeded()
    await capture(page, `05b-coffre-${nom}-choix`, null, true)
    await page.locator('.coffre-tiroir .coffre-figees-bloc [aria-label="Document"] button', { hasText: /^Corrigé$/ }).click()
    await page.waitForTimeout(500)
    verifier((await texteApercu(page)) === textesPanneau['Série A — corrigé'], `${nom} : corrigé A identique`)
    const [onglet] = await Promise.all([ctx.waitForEvent('page'), page.locator('.coffre-tiroir a[data-action="imprimer-fige"]').click()])
    await onglet.waitForLoadState('domcontentloaded')
    verifier(/#imprimer$/.test(onglet.url()) && onglet.url().startsWith('blob:'), `${nom} : Imprimer → onglet blob #imprimer`)
    await onglet.close()
    await largeurOk(page, `coffre ${nom}`)
  }
  verifier(erreurs.length === 0, `${nom} : 0 erreur console ${erreurs.slice(0, 3).join(' | ')}`)
  await ctx.close()
}

/* ------------------------------------------------------------------------------------------ phase 3 : 0019 absente */

async function phaseSans0019(browser, base, planId) {
  console.log('\n== 0019 absente')
  const d = donnees()
  d.tables.plans = base.plans
  const { ctx, page, erreurs } = await contexte(browser, { options: { sans0019: true }, base: d })
  await aller(page, `/coffre?id=${planId}`, '.coffre-figees-bloc', 1000)
  const bloc = await page.locator('.coffre-figees-bloc').innerText()
  verifier(/appliquez la migration 0019/.test(bloc) && /0019_questions_figees\.sql/.test(bloc), 'coffre sans 0019 : message de migration')
  verifier((await page.locator('.coffre-ligne').count()) === base.plans.length, 'coffre sans 0019 : liste intacte')
  verifier((await page.locator('.coffre-fiche a', { hasText: 'Ouvrir dans le panneau' }).count()) === 1, 'coffre sans 0019 : « Ouvrir dans le panneau » intact')
  await capture(page, '06-coffre-sans-0019', '.coffre-figees-bloc')
  // Panneau : le plan s'enregistre sans la copie, et le dit.
  await genererEvaluation(page)
  const avant = (await db(page)).plans.length
  await page.locator('.conc-actions-secondaires button', { hasText: 'Enregistrer dans mes documents' }).click()
  await page.waitForFunction(() => /enregistré dans vos documents/.test(document.querySelector('.conc-actions')?.textContent ?? ''), null, { timeout: 30000 })
  const message = await page.locator('.conc-actions .admin-eval-lien').last().innerText()
  verifier(/enregistré dans vos documents(?: \(version \d+\))?\. Pour garder aussi les questions, appliquez la migration 0019/.test(message), 'panneau sans 0019 : plan enregistré, message de migration')
  const apres = await db(page)
  verifier(apres.plans.length === avant + 1 && !(apres.plans_questions_figees ?? []).length, 'panneau sans 0019 : plan enregistré sans copie figée')
  verifier(erreurs.length === 0, `sans 0019 : 0 erreur console ${erreurs.slice(0, 3).join(' | ')}`)
  await ctx.close()
}

/* ------------------------------------------------------------------------------------------ */

await mkdir(CAPTURES, { recursive: true })
const serveur = await demarrerServeur(BUILD, PORT)
const browser = await chromium.launch()
try {
  const { textesPanneau, base, planId } = await phaseFonctionnelle(browser)
  for (const combo of [
    { mobile: false, sombre: true },
    { mobile: true, sombre: false },
    { mobile: true, sombre: true },
  ])
    await phaseRendus(browser, base, planId, textesPanneau, combo)
  await phaseSans0019(browser, base, planId)
} finally {
  await browser.close()
  serveur.close()
}
console.log(`\n${ok} vérifications réussies, ${echecs.length} échec(s)`)
if (echecs.length) {
  for (const e of echecs) console.log(`  ✗ ${e}`)
  process.exit(1)
}
